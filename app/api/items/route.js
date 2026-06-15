import { NextResponse } from 'next/server';
const store = require('../../../lib/store');

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    return NextResponse.json({
      drafts: store.listDir('drafts'),
      approved: store.listDir('approved'),
      logs: store.readLogs(50),
      token: store.tokenStatus(),
    });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
