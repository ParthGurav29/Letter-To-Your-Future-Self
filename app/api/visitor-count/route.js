import { readFile, writeFile } from 'fs/promises';
import { join } from 'path';

const COUNTER_FILE = join(process.cwd(), 'visitor-count.json');

export async function GET() {
  try {
    let count = 0;
    try {
      const data = await readFile(COUNTER_FILE, 'utf-8');
      const parsed = JSON.parse(data);
      count = parsed.count || 0;
    } catch {
      // File doesn't exist or invalid JSON, start at 0
    }

    count += 1;
    
    await writeFile(COUNTER_FILE, JSON.stringify({ count, updated: new Date().toISOString() }));

    return Response.json({ count });
  } catch (e) {
    console.error('Visitor count error:', e);
    return Response.json({ count: 0 });
  }
}