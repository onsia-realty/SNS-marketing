import { NextResponse } from 'next/server';
const store = require('../../../lib/store');

export const runtime = 'nodejs';

export async function POST(req) {
  try {
    const { name } = await req.json();
    if (!name) return NextResponse.json({ error: 'name 필요' }, { status: 400 });
    const result = await store.publishApproved(name);
    return NextResponse.json({ ok: true, ...result });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
