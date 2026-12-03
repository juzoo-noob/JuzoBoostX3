import * as fs from 'fs';

interface PostsConfig {
  posts?: unknown;
}

const FILE_PATH = 'POSTS.json';
const MAX_POSTS = 4;
const POST_REGEX = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

function main(): void {
  console.log(`[INFO] Reading posts from ${FILE_PATH}...`);

  if (!fs.existsSync(FILE_PATH)) {
    console.error(`[ERROR] Configuration file '${FILE_PATH}' not found.`);
    process.exit(2);
  }

  let rawData: string;
  try {
    rawData = fs.readFileSync(FILE_PATH, 'utf-8');
  } catch (err) {
    console.error(`[ERROR] Failed to read '${FILE_PATH}': ${(err as Error).message}`);
    process.exit(2);
  }

  let parsed: PostsConfig;
  try {
    parsed = JSON.parse(rawData);
  } catch (err) {
    console.error(`[ERROR] Failed to parse JSON in '${FILE_PATH}': ${(err as Error).message}`);
    process.exit(2);
  }

  if (!parsed || !Array.isArray(parsed.posts)) {
    console.error(`[ERROR] Invalid JSON structure: Expected an object with a 'posts' array.`);
    process.exit(2);
  }

  const posts = parsed.posts;

  if (posts.length > MAX_POSTS) {
    console.error(`[ERROR] Validation failed: Found ${posts.length} posts, but the maximum allowed is ${MAX_POSTS}.`);
    process.exit(1);
  }

  const seenUrls = new Set<string>();
  const validUrls: string[] = [];

  for (let i = 0; i < posts.length; i++) {
    const post = posts[i];

    if (typeof post !== 'string') {
      console.error(`[ERROR] Validation failed at index ${i}: Post must be a string (got ${typeof post}).`);
      process.exit(1);
    }

    const trimmedUrl = post.trim();

    if (seenUrls.has(trimmedUrl)) {
      console.error(`[ERROR] Validation failed at index ${i}: Duplicate URL detected -> '${trimmedUrl}'`);
      process.exit(1);
    }
    seenUrls.add(trimmedUrl);

    if (!POST_REGEX.test(trimmedUrl)) {
      console.error(`[ERROR] Validation failed at index ${i}: URL '${trimmedUrl}' does not match required format (https://x.com/USERNAME/status/ID).`);
      process.exit(1);
    }

    validUrls.push(trimmedUrl);
  }

  console.log('\n[SUCCESS] Validated X status URLs:');
  for (const url of validUrls) {
    console.log(`  - ${url}`);
  }

  console.log(`\n${validUrls.length} posts validated successfully.`);
  process.exit(0);
}

main();
