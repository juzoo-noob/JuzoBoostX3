import { readFileSync } from 'node:fs';

try {
  const data = JSON.parse(readFileSync(new URL('./POSTS.json', import.meta.url), 'utf-8'));
  const posts: unknown = data.posts;

  if (!Array.isArray(posts)) {
    console.error('Error: "posts" field in POSTS.json must be an array');
    process.exit(1);
  }

  if (posts.length > 4) {
    console.error(`Error: Too many posts (${posts.length} provided, maximum 4 allowed)`);
    process.exit(1);
  }

  const seen = new Set<string>();
  const urlRegex = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

  let validCount = 0;
  for (let i = 0; i < posts.length; i++) {
    const post = posts[i];
    if (typeof post !== 'string') {
      console.error(`Error [index ${i}]: Post entry must be a string, received ${typeof post}`);
      process.exit(1);
    }
    if (seen.has(post)) {
      console.error(`Error [index ${i}]: Duplicate URL found: "${post}"`);
      process.exit(1);
    }
    if (!urlRegex.test(post)) {
      console.error(`Error [index ${i}]: Invalid URL format: "${post}"`);
      process.exit(1);
    }
    seen.add(post);
    console.log(post);
    validCount++;
  }

  console.log(`${validCount} posts validated`);
} catch (err: unknown) {
  const message = err instanceof Error ? err.message : String(err);
  console.error(`Error reading or parsing POSTS.json: ${message}`);
  process.exit(1);
}
