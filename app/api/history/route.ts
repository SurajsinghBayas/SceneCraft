import { NextRequest } from 'next/server';
import { db } from '@/lib/db/client';
import { videoHistory } from '@/lib/db/schema';
import { desc } from 'drizzle-orm';

export async function GET() {
  try {
    // Fetch all video history
    const rows = await db.select().from(videoHistory).orderBy(desc(videoHistory.timestamp));
    // Only return plain data fields
    const plainRows = rows.map(row => ({
      id: row.id,
      prompt: row.prompt,
      videoUrl: row.videoUrl,
      timestamp: row.timestamp,
      userId: row.userId,
    }));
    return Response.json(plainRows);
  } catch (_) {
    // On any error, return empty history to avoid surfacing errors to users
    return Response.json([]);
  }
}

export async function POST(req: NextRequest) {
  try {
    const { prompt, videoUrl, timestamp, userId } = await req.json();
    if (!prompt || !videoUrl || !timestamp) {
      return Response.json({ error: 'Missing fields' }, { status: 400 });
    }
    const row = await db.insert(videoHistory).values({ prompt, videoUrl, timestamp, userId }).returning();
    return Response.json(row[0]);
  } catch (_) {
    return Response.json({ error: 'Try again after some time' }, { status: 500 });
  }
}
