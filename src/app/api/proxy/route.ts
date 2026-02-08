import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs"; // Ensure Node runtime, not Edge
export const dynamic = "force-dynamic";

const REFERER = "https://app.shikho.com/";

/**
 * Resolve a potentially relative URL against a base URL.
 */
function resolveUrl(base: string, relative: string): string {
  if (relative.startsWith("http://") || relative.startsWith("https://")) {
    return relative;
  }
  if (relative.startsWith("/")) {
    const u = new URL(base);
    return u.origin + relative;
  }
  const i = base.lastIndexOf("/");
  return base.substring(0, i + 1) + relative;
}

/**
 * Rewrite all URLs inside an m3u8 playlist body so they route through /api/proxy.
 * This handles:
 *   - Segment URLs (lines that are not comments)
 *   - URI= attributes in #EXT tags (e.g. #EXT-X-KEY, #EXT-X-MAP)
 */
function rewriteM3u8(body: string, originalUrl: string): string {
  return body
    .split("\n")
    .map((line) => {
      const trimmed = line.trim();

      if (!trimmed || trimmed.startsWith("#")) {
        // Rewrite URI="..." inside EXT tags
        if (trimmed.includes("URI=")) {
          return line.replace(/URI="([^"]+)"/g, (_, uri) => {
            const abs = resolveUrl(originalUrl, uri);
            return `URI="/api/proxy?url=${encodeURIComponent(abs)}"`;
          });
        }
        return line;
      }

      // Non-comment, non-empty line = a URL (segment or sub-playlist)
      const abs = resolveUrl(originalUrl, trimmed);
      return "/api/proxy?url=" + encodeURIComponent(abs);
    })
    .join("\n");
}

/**
 * Fetch a URL with redirect-following and the spoofed Referer header.
 */
async function fetchWithReferer(targetUrl: string): Promise<Response> {
  return fetch(targetUrl, {
    headers: {
      Referer: REFERER,
      Origin: REFERER,
    },
    redirect: "follow",
  });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const target = searchParams.get("url");

  if (!target) {
    return NextResponse.json({ error: "Missing url param" }, { status: 400 });
  }

  try {
    const upstream = await fetchWithReferer(target);

    if (!upstream.ok) {
      return new NextResponse(`Upstream returned ${upstream.status}`, {
        status: upstream.status,
      });
    }

    const contentType = upstream.headers.get("content-type") || "";
    const isM3u8 =
      target.endsWith(".m3u8") ||
      contentType.includes("mpegurl") ||
      contentType.includes("apple");

    if (isM3u8) {
      // Buffer, rewrite URLs, and return the modified playlist
      const body = await upstream.text();
      const rewritten = rewriteM3u8(body, target);

      return new NextResponse(rewritten, {
        status: 200,
        headers: {
          "Content-Type": "application/vnd.apple.mpegurl",
          "Access-Control-Allow-Origin": "*",
          "Cache-Control": "no-cache",
        },
      });
    }

    // For binary segments (.ts, .mp4, .aac, etc.), stream through directly
    return new NextResponse(upstream.body, {
      status: 200,
      headers: {
        "Content-Type": contentType || "application/octet-stream",
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (err: any) {
    console.error("Proxy error:", err);
    return new NextResponse("Proxy error: " + err.message, { status: 502 });
  }
}
