/**
 * Setup Avatars Bucket in Supabase Storage
 * Run: node scripts/setup-avatars-bucket.js
 */

require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase credentials in .env.local');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function setupAvatarsBucket() {
  console.log('Setting up avatars bucket...\n');

  try {
    // Check if bucket exists
    const { data: buckets, error: listError } = await supabase.storage.listBuckets();

    if (listError) {
      console.error('Error listing buckets:', listError.message);
      console.log('\n--- MANUAL SETUP REQUIRED ---\n');
      printManualInstructions();
      return;
    }

    const avatarsBucket = buckets?.find(b => b.name === 'avatars');

    if (avatarsBucket) {
      console.log('✅ Avatars bucket already exists!');
    } else {
      // Create the bucket
      const { data, error: createError } = await supabase.storage.createBucket('avatars', {
        public: true,
        fileSizeLimit: 5242880, // 5MB
        allowedMimeTypes: ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
      });

      if (createError) {
        if (createError.message.includes('row-level security') || createError.message.includes('permission')) {
          console.log('⚠️ Cannot create bucket with anon key (need service role key)');
          console.log('\n--- MANUAL SETUP REQUIRED ---\n');
          printManualInstructions();
          return;
        }
        throw createError;
      }

      console.log('✅ Avatars bucket created successfully!');
    }

    // Test upload
    console.log('\nTesting upload...');
    const testFile = Buffer.from('test');
    const { error: uploadError } = await supabase.storage
      .from('avatars')
      .upload('test-connection.txt', testFile, { upsert: true });

    if (uploadError) {
      console.log('⚠️ Upload test failed:', uploadError.message);
      console.log('\nYou may need to configure RLS policies. See instructions below.\n');
      printPolicyInstructions();
    } else {
      // Clean up test file
      await supabase.storage.from('avatars').remove(['test-connection.txt']);
      console.log('✅ Upload test passed!');
      console.log('\n🎉 Avatars bucket is ready to use!');
    }

  } catch (error) {
    console.error('Error:', error.message);
    printManualInstructions();
  }
}

function printManualInstructions() {
  console.log(`
╔══════════════════════════════════════════════════════════════╗
║              MANUAL SUPABASE SETUP INSTRUCTIONS              ║
╠══════════════════════════════════════════════════════════════╣
║                                                              ║
║  1. Go to: https://supabase.com/dashboard                    ║
║                                                              ║
║  2. Select your project: rkcpdwzogxbspsdazxqf                ║
║                                                              ║
║  3. Click "Storage" in the left sidebar                      ║
║                                                              ║
║  4. Click "New bucket"                                       ║
║     - Name: avatars                                          ║
║     - Toggle ON "Public bucket"                              ║
║     - Click "Create bucket"                                  ║
║                                                              ║
║  5. Click on the "avatars" bucket                            ║
║                                                              ║
║  6. Click "Policies" tab                                     ║
║                                                              ║
║  7. Click "New Policy" → "For full customization"            ║
║     - Policy name: Allow public uploads                      ║
║     - Allowed operation: INSERT                              ║
║     - Target roles: anon, authenticated                      ║
║     - USING expression: true                                 ║
║     - WITH CHECK expression: true                            ║
║     - Click "Review" then "Save policy"                      ║
║                                                              ║
║  8. Repeat step 7 for SELECT operation (for viewing)         ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
`);
}

function printPolicyInstructions() {
  console.log(`
To fix upload permissions, add these RLS policies in Supabase:

1. Go to Storage → avatars → Policies

2. Add INSERT policy:
   - Name: "Allow uploads"
   - Expression: true
   - Roles: anon, authenticated

3. Add SELECT policy:
   - Name: "Allow public read"
   - Expression: true
   - Roles: anon, authenticated
`);
}

setupAvatarsBucket();
