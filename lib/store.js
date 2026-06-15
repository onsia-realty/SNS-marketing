/**
 * store.js — 대시보드/스킬 공용 파일 저장소 헬퍼 (CommonJS)
 * drafts / approved / output/published / logs 폴더를 읽고 쓴다.
 * 발행은 threads-client.js를 재사용한다.
 */
'use strict';
const fs = require('fs');
const path = require('path');
const threads = require('./threads-client');

const ROOT = process.cwd();
const DIRS = {
  drafts: path.join(ROOT, 'drafts'),
  approved: path.join(ROOT, 'approved'),
  published: path.join(ROOT, 'output', 'published'),
  logs: path.join(ROOT, 'logs'),
};

function ensure(dir) { if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true }); }

// frontmatter(---) + 본문 파싱
function parseFrontmatter(md) {
  const m = md.match(/^---\s*([\s\S]*?)\s*---\s*([\s\S]*)$/);
  if (!m) return { meta: {}, body: md };
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const kv = line.match(/^\s*([A-Za-z0-9_]+)\s*:\s*(.*)\s*$/);
    if (kv) meta[kv[1]] = kv[2].trim();
  }
  return { meta, body: m[2] };
}

function listDir(key) {
  const dir = DIRS[key];
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir)
    .filter((f) => f.endsWith('.md'))
    .map((name) => {
      const raw = fs.readFileSync(path.join(dir, name), 'utf8');
      const { meta, body } = parseFrontmatter(raw);
      return {
        name,
        meta,
        body: body.trim(),
        preview: body.trim().replace(/^#.*$/gm, '').replace(/\s+/g, ' ').slice(0, 120),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}

// 초안 승인: drafts/<name> → approved/<name>, status를 approved로
function approveDraft(name) {
  const src = path.join(DIRS.drafts, name);
  if (!fs.existsSync(src)) throw new Error('초안을 찾을 수 없음: ' + name);
  ensure(DIRS.approved);
  let raw = fs.readFileSync(src, 'utf8');
  raw = raw.replace(/^(---[\s\S]*?status:\s*)draft/m, '$1approved');
  fs.writeFileSync(path.join(DIRS.approved, name), raw);
  fs.unlinkSync(src);
  return { name, movedTo: 'approved' };
}

// 승인글 발행: approved/<name> → Threads 발행 → output/published/<name>
async function publishApproved(name) {
  const src = path.join(DIRS.approved, name);
  if (!fs.existsSync(src)) throw new Error('승인글을 찾을 수 없음: ' + name);
  const raw = fs.readFileSync(src, 'utf8');
  const env = threads.loadEnv();
  if (!env.THREADS_USER_ID || !env.THREADS_ACCESS_TOKEN) {
    throw new Error('.env에 THREADS_USER_ID / THREADS_ACCESS_TOKEN 이 없습니다. TOKEN_SETUP.md 참고.');
  }
  const { mainText, replies } = threads.parseDraft(raw);
  if (!mainText) throw new Error('본문을 찾지 못했습니다: ' + name);
  const ids = await threads.publishThread(env, mainText, replies);

  ensure(DIRS.published);
  let published = raw.replace(/^(---[\s\S]*?status:\s*)\w+/m, '$1published');
  fs.writeFileSync(path.join(DIRS.published, name), published);
  fs.unlinkSync(src);
  return { name, ids };
}

function readLogs(limit = 50) {
  const f = path.join(DIRS.logs, 'threads-publish.jsonl');
  if (!fs.existsSync(f)) return [];
  return fs.readFileSync(f, 'utf8')
    .split(/\r?\n/)
    .filter(Boolean)
    .slice(-limit)
    .reverse()
    .map((l) => { try { return JSON.parse(l); } catch { return { raw: l }; } });
}

function tokenStatus() {
  const env = threads.loadEnv();
  return {
    hasToken: Boolean(env.THREADS_ACCESS_TOKEN),
    hasUser: Boolean(env.THREADS_USER_ID),
    issuedAt: env.THREADS_TOKEN_ISSUED_AT || null,
  };
}

module.exports = { listDir, approveDraft, publishApproved, readLogs, tokenStatus, DIRS };
