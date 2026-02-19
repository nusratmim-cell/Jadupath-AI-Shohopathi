/**
 * Script to generate SQL statements for updating video URLs
 *
 * This script:
 * 1. Reads the SSC video JSON file
 * 2. Generates SQL UPDATE statements that can be run in Supabase SQL Editor
 *
 * Usage:
 *   npx tsx scripts/generate-video-sql.ts > update-videos.sql
 *
 * Then run the generated SQL in Supabase SQL Editor
 */

import * as fs from 'fs';

// Path to SSC JSON file
const SSC_JSON_PATH = '/home/shikho/Downloads/subject_706633169_reformatted.json';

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

function escapeSQL(str: string): string {
  return str.replace(/'/g, "''");
}

function main() {
  // Read SSC JSON file
  const sscData: SSCData = JSON.parse(fs.readFileSync(SSC_JSON_PATH, 'utf-8'));

  console.log('-- =====================================================');
  console.log('-- SQL to update Class 4 Math topics with SSC video URLs');
  console.log('-- Generated from: ' + SSC_JSON_PATH);
  console.log('-- =====================================================');
  console.log('');
  console.log('-- INSTRUCTIONS:');
  console.log('-- 1. First, get the chapter IDs and topic IDs from Supabase');
  console.log('-- 2. Replace the placeholder IDs below with actual IDs');
  console.log('-- 3. Run this SQL in Supabase SQL Editor');
  console.log('');
  console.log('-- Alternatively, use the update-video-urls.ts script for automatic updates');
  console.log('');

  // Generate UPDATE statements for each chapter and topic
  sscData.chapters.forEach((chapter, chapterIndex) => {
    console.log(`-- =====================================================`);
    console.log(`-- Chapter ${chapterIndex + 1}: ${chapter.name}`);
    console.log(`-- =====================================================`);
    console.log('');

    chapter.topics.forEach((topic, topicIndex) => {
      const videoUrl = escapeSQL(topic.video.url);
      const videoTitle = escapeSQL(topic.video.title);
      const videoDuration = escapeSQL(topic.video.duration);

      console.log(`-- Topic ${topicIndex + 1}: ${topic.name}`);
      console.log(`UPDATE topics`);
      console.log(`SET`);
      console.log(`  video_url = '${videoUrl}',`);
      console.log(`  video_title = '${videoTitle}',`);
      console.log(`  video_duration = '${videoDuration}'`);
      console.log(`WHERE`);
      console.log(`  class_id = '4'`);
      console.log(`  AND subject_id = 'math'`);
      console.log(`  -- Replace 'ch-${String(chapterIndex + 1).padStart(2, '0')}' with actual chapter_id from your database`);
      console.log(`  AND chapter_id = 'ch-${String(chapterIndex + 1).padStart(2, '0')}'`);
      console.log(`  -- Replace with actual topic display_order or topic_id`);
      console.log(`  AND display_order = ${topicIndex + 1};`);
      console.log('');
    });
  });

  console.log('-- =====================================================');
  console.log('-- End of SQL statements');
  console.log('-- =====================================================');
}

main();
