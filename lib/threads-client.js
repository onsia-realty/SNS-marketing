/**
 * Threads (Meta) API 클라이언트 — Phase 1
 *
 * 의존성 없음 (Node 18+ 내장 fetch 사용).
 * .env에서 토큰을 읽어 텍스트 게시 + 리플라이 체인(본문 밑 댓글 줄줄이)을 발행한다.
 *
 * CLI:
 *   node lib/threads-client.js exchange-token <short_lived_token>
 *       단기 토큰 → 장기(60일) 토큰 교환 (결과를 .env의 THREADS_ACCESS_TOKEN에 저장)
 *   node lib/threads-client.js text "테스트 글"
 *       단일 텍스트 게시 (연결 확인용)
 *   node lib/threads-client.js post <approved/파일.md>
 *       승인된 .md(본문 + 리플라이 체인)를 발행
 *
 * 공식 절차 참고: 메타 개발자센터 → 앱(Threads API access) → 테스트 사용자 추가
 *   → 스레드 계정에서 웹사이트 권한 수락 → 그래프 API 탐색기에서 토큰 발급 → 장기 토큰 변환
 */

'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const ENV_PATH = path.join(ROOT, '.env');
const LOG_DIR = path.join(ROOT, 'logs');
const GRAPH = 'https://graph.threads.net/v1.0';

// ---------- .env 로더 (의존성 없이) ----------
function loadEnv() {
  const env = {};
  if (fs.existsSync(ENV_PATH)) {
    for (const line of fs.readFileSync(ENV_PATH, 'utf8').split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
  }
  // process.env가 있으면 우선
  return { ...env, ...pickThreads(process.env) };
}
function pickThreads(o) {
  const out = {};
  for (const k of ['THREADS_APP_ID', 'THREADS_APP_SECRET', 'THREADS_USER_ID', 'THREADS_ACCESS_TOKEN'])
    if (o[k]) out[k] = o[k];
  return out;
}
function setEnvValue(key, value) {
  let lines = fs.existsSync(ENV_PATH) ? fs.readFileSync(ENV_PATH, 'utf8').split(/\r?\n/) : [];
  let found = false;
  lines = lines.map((l) => {
    if (l.match(new RegExp('^\\s*' + key + '\\s*='))) { found = true; return `${key}=${value}`; }
    return l;
  });
  if (!found) lines.push(`${key}=${value}`);
  fs.writeFileSync(ENV_PATH, lines.join('\n'));
}

function sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }

async function api(url, params, method = 'POST') {
  const u = new URL(url);
  if (method === 'GET') for (const [k, v] of Object.entries(params)) u.searchParams.set(k, v);
  const opts = { method };
  if (method === 'POST') {
    opts.body = new URLSearchParams(params);
  }
  const res = await fetch(u, opts);
  const text = await res.text();
  let json;
  try { json = JSON.parse(text); } catch { json = { raw: text }; }
  if (!res.ok) {
    throw new Error(`Threads API ${res.status}: ${JSON.stringify(json)}`);
  }
  return json;
}

// ---------- 장기 토큰 교환 ----------
async function exchangeForLongLivedToken(shortToken, appSecret) {
  const json = await api(
    'https://graph.threads.net/access_token',
    { grant_type: 'th_exchange_token', client_secret: appSecret, access_token: shortToken },
    'GET'
  );
  return json; // { access_token, token_type, expires_in }
}

// ---------- 단일 게시 (텍스트) ----------
// reply_to_id가 있으면 댓글(리플라이)로 작성된다.
async function publishText(env, text, replyToId = null) {
  const userId = env.THREADS_USER_ID;
  const token = env.THREADS_ACCESS_TOKEN;
  if (!userId || !token) throw new Error('.env에 THREADS_USER_ID / THREADS_ACCESS_TOKEN 필요');

  const createParams = { media_type: 'TEXT', text, access_token: token };
  if (replyToId) createParams.reply_to_id = replyToId;

  const created = await api(`${GRAPH}/${userId}/threads`, createParams);
  const creationId = created.id;

  // 컨테이너 처리 안정화를 위한 짧은 대기 (Meta 권장)
  await sleep(3000);

  const published = await api(`${GRAPH}/${userId}/threads_publish`, {
    creation_id: creationId,
    access_token: token,
  });
  return published.id; // media id
}

// ---------- 본문 + 리플라이 체인 발행 ----------
async function publishThread(env, mainText, replies = []) {
  const mainId = await publishText(env, mainText);
  const ids = [mainId];
  let prev = mainId;
  for (const reply of replies) {
    await sleep(2000);
    const id = await publishText(env, reply, prev);
    ids.push(id);
    prev = id; // 체인: 직전 댓글에 이어 답글 (필요시 mainId 고정으로 변경 가능)
  }
  return ids;
}

// ---------- approved/*.md 파서 ----------
// content-draft 형식: "## 본문" 블록 + "## 리플라이 체인" 번호 목록
function parseDraft(md) {
  const body = md.replace(/^---[\s\S]*?---\s*/, ''); // frontmatter 제거
  const bodyMatch = body.match(/##\s*본문\s*([\s\S]*?)(?=##\s*리플라이|$)/);
  const replyMatch = body.match(/##\s*리플라이[^\n]*\n([\s\S]*)$/);
  const mainText = (bodyMatch ? bodyMatch[1] : body).trim();
  const replies = [];
  if (replyMatch) {
    for (const line of replyMatch[1].split(/\r?\n/)) {
      const m = line.match(/^\s*\d+\.\s*(.+)$/);
      if (m) replies.push(m[1].trim());
    }
  }
  return { mainText, replies };
}

function logResult(entry) {
  if (!fs.existsSync(LOG_DIR)) fs.mkdirSync(LOG_DIR, { recursive: true });
  const f = path.join(LOG_DIR, 'threads-publish.jsonl');
  fs.appendFileSync(f, JSON.stringify(entry) + '\n');
}

// ---------- CLI ----------
async function main() {
  const [cmd, arg] = process.argv.slice(2);
  const env = loadEnv();

  if (cmd === 'exchange-token') {
    if (!arg) throw new Error('사용법: exchange-token <short_lived_token>');
    const secret = env.THREADS_APP_SECRET;
    if (!secret) throw new Error('.env에 THREADS_APP_SECRET 필요');
    const r = await exchangeForLongLivedToken(arg, secret);
    setEnvValue('THREADS_ACCESS_TOKEN', r.access_token);
    setEnvValue('THREADS_TOKEN_ISSUED_AT', new Date().toISOString());
    console.log(`장기 토큰 저장 완료. 만료(초): ${r.expires_in} (~${Math.round(r.expires_in / 86400)}일)`);
    return;
  }

  if (cmd === 'text') {
    if (!arg) throw new Error('사용법: text "내용"');
    const id = await publishText(env, arg);
    console.log('발행 성공, media id:', id);
    logResult({ at: new Date().toISOString(), type: 'text', id, text: arg.slice(0, 80) });
    return;
  }

  if (cmd === 'post') {
    if (!arg) throw new Error('사용법: post <approved/파일.md>');
    const md = fs.readFileSync(path.resolve(ROOT, arg), 'utf8');
    const { mainText, replies } = parseDraft(md);
    if (!mainText) throw new Error('본문을 찾지 못했습니다.');
    const ids = await publishThread(env, mainText, replies);
    console.log('발행 성공:', ids);
    logResult({ at: new Date().toISOString(), type: 'thread', file: arg, ids });
    return;
  }

  console.log(`Threads 클라이언트 사용법:
  node lib/threads-client.js exchange-token <short_token>
  node lib/threads-client.js text "테스트 글"
  node lib/threads-client.js post approved/파일.md`);
}

if (require.main === module) {
  main().catch((e) => { console.error('에러:', e.message); process.exit(1); });
}

module.exports = { loadEnv, exchangeForLongLivedToken, publishText, publishThread, parseDraft };
