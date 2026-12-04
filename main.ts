import * as fs from 'node:fs';

interface PostsData {
  posts?: unknown;
}

function main(): void {
  let raw: string;
  try {
    raw = fs.readFileSync(new URL('./POSTS.json', import.meta.url), 'utf-8');
  } catch (err: any) {
    console.error(`[System Error] Failed to read POSTS.json: ${err.message}`);
    process.exit(2);
  }

  let data: PostsData;
  try {
    data = JSON.parse(raw);
  } catch (err: any) {
    console.error(`[Parse Error] Failed to parse JSON in POSTS.json: ${err.message}`);
    process.exit(2);
  }

  if (!data || !Array.isArray(data.posts)) {
    console.error('[Validation Error] JSON root must contain a "posts" array.');
    process.exit(1);
  }

  const posts = data.posts;

  if (posts.length > 4) {
    console.error(`[Validation Error] Too many posts. Maximum allowed is 4, but found ${posts.length} posts.`);
    process.exit(1);
  }

  const seen = new Set<string>();
  const urlRegex = /^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/;

  for (let i = 0; i < posts.length; i++) {
    const item = posts[i];

    if (typeof item !== 'string') {
      console.error(`[Validation Error] Post at index ${i} (1-based: ${i + 1}) is not a string.`);
      process.exit(1);
    }

    if (seen.has(item)) {
      console.error(`[Validation Error] Duplicate URL found at index ${i} (1-based: ${i + 1}): "${item}"`);
      process.exit(1);
    }
    seen.add(item);

    if (!urlRegex.test(item)) {
      console.error(`[Validation Error] Invalid URL format at index ${i} (1-based: ${i + 1}): "${item}"`);
      process.exit(1);
    }

    console.log(item);
  }

  console.log(`${posts.length} posts validated`);
}

main();
