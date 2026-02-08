-- Run this SQL in Supabase SQL Editor to enable uploads to avatars bucket

-- Allow anyone to upload to avatars bucket
CREATE POLICY "Allow public uploads to avatars"
ON storage.objects
FOR INSERT
TO anon, authenticated
WITH CHECK (bucket_id = 'avatars');

-- Allow anyone to read from avatars bucket
CREATE POLICY "Allow public read from avatars"
ON storage.objects
FOR SELECT
TO anon, authenticated
USING (bucket_id = 'avatars');

-- Allow anyone to update their uploads
CREATE POLICY "Allow public update in avatars"
ON storage.objects
FOR UPDATE
TO anon, authenticated
USING (bucket_id = 'avatars')
WITH CHECK (bucket_id = 'avatars');

-- Allow anyone to delete from avatars bucket
CREATE POLICY "Allow public delete from avatars"
ON storage.objects
FOR DELETE
TO anon, authenticated
USING (bucket_id = 'avatars');
