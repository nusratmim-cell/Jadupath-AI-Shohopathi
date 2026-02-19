/**
 * Script to update Supabase topics with video URLs from SSC JSON
 *
 * This script:
 * 1. Reads the SSC video JSON file
 * 2. Fetches class 4 math chapters/topics from Supabase
 * 3. Maps SSC videos to class 4 topics by chapter/topic order
 * 4. Updates Supabase topics with the video URLs
 *
 * Usage:
 *   npx tsx scripts/update-video-urls.ts
 *
 * Prerequisites:
 *   - Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local
 *   - Place the SSC JSON file at the specified path
 */

import { createClient } from '@supabase/supabase-js';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../.env.local') });

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_SERVICE_KEY) {
  console.error('Missing Supabase credentials. Please check .env.local');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

// Path to SSC JSON file
const SSC_JSON_PATH = '/home/shikho/Downloads/subject_706633169_reformatted.json';

// Target class and subject
const TARGET_CLASS_ID = '4';
const TARGET_SUBJECT_ID = 'math';

interface SSCTopic {
  id: string;
  name: string;
  video: {
    url: string;
    title: string;
    duration: string;
  };
}

interface SSCChapter {
  id: string;
  name: string;
  displayOrder: number;
  topics: SSCTopic[];
}

interface SSCData {
  classId: string;
  subjectId: string;
  chapters: SSCChapter[];
}

interface SupabaseTopic {
  id: string;
  name: string;
  chapter_id: string;
  display_order: number;
}

interface SupabaseChapter {
  id: string;
  name: string;
  display_order: number;
}

async function main() {
  console.log('Starting video URL update...\n');

  // 1. Read SSC JSON file
  console.log('Reading SSC JSON file...');
  const sscData: SSCData = JSON.parse(fs.readFileSync(SSC_JSON_PATH, 'utf-8'));
  console.log(`Found ${sscData.chapters.length} chapters in SSC data\n`);

  // 2. Fetch class 4 math chapters from Supabase
  console.log('Fetching class 4 math chapters from Supabase...');
  const { data: chapters, error: chaptersError } = await supabase
    .from('chapters')
    .select('id, name, display_order')
    .eq('class_id', TARGET_CLASS_ID)
    .eq('subject_id', TARGET_SUBJECT_ID)
    .order('display_order', { ascending: true });

  if (chaptersError) {
    console.error('Error fetching chapters:', chaptersError);
    process.exit(1);
  }

  console.log(`Found ${chapters?.length || 0} chapters in Supabase\n`);

  if (!chapters || chapters.length === 0) {
    console.log('No chapters found. Exiting.');
    process.exit(0);
  }

  // 3. For each chapter, fetch topics and update with SSC video URLs
  let totalUpdated = 0;
  let totalSkipped = 0;

  for (let chapterIndex = 0; chapterIndex < chapters.length; chapterIndex++) {
    const chapter = chapters[chapterIndex];
    const sscChapter = sscData.chapters[chapterIndex];

    if (!sscChapter) {
      console.log(`No SSC chapter for index ${chapterIndex}. Skipping.`);
      continue;
    }

    console.log(`\nProcessing Chapter ${chapterIndex + 1}: ${chapter.name}`);
    console.log(`  SSC Chapter: ${sscChapter.name}`);

    // Fetch topics for this chapter
    const { data: topics, error: topicsError } = await supabase
      .from('topics')
      .select('id, name, display_order')
      .eq('chapter_id', chapter.id)
      .order('display_order', { ascending: true });

    if (topicsError) {
      console.error(`Error fetching topics for chapter ${chapter.id}:`, topicsError);
      continue;
    }

    if (!topics || topics.length === 0) {
      console.log(`  No topics found for this chapter.`);
      continue;
    }

    console.log(`  Found ${topics.length} topics, SSC has ${sscChapter.topics.length} topics`);

    // Update each topic with SSC video URL
    for (let topicIndex = 0; topicIndex < topics.length; topicIndex++) {
      const topic = topics[topicIndex];
      const sscTopic = sscChapter.topics[topicIndex];

      if (!sscTopic) {
        console.log(`    Topic ${topicIndex + 1}: No SSC video available. Skipped.`);
        totalSkipped++;
        continue;
      }

      // Update the topic with video URL
      const { error: updateError } = await supabase
        .from('topics')
        .update({
          video_url: sscTopic.video.url,
          video_title: sscTopic.video.title,
          video_duration: sscTopic.video.duration,
        })
        .eq('id', topic.id);

      if (updateError) {
        console.error(`    Topic ${topicIndex + 1}: Update failed:`, updateError);
        totalSkipped++;
      } else {
        console.log(`    Topic ${topicIndex + 1}: ${topic.name} -> Updated with "${sscTopic.video.title}"`);
        totalUpdated++;
      }
    }
  }

  console.log('\n========================================');
  console.log('Update Complete!');
  console.log(`  Total Updated: ${totalUpdated}`);
  console.log(`  Total Skipped: ${totalSkipped}`);
  console.log('========================================\n');
}

main().catch(console.error);
