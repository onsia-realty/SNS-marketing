# 입지 변천사 카드뉴스 엔진 구현 계획

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 한 지역의 brief(수동 입력)를 받아 "데이터 임팩트" 톤 입지 변천사 카드뉴스 7장(PNG) + Threads 발행용 초안(본문+리플라이 체인)을 사람 승인까지 만들어내는 반자동 엔진을 구축한다.

**Architecture:** 결정적 코드(brief 검증·카드 HTML 빌드·Playwright PNG 렌더)는 `lib/`에 두고 `node:test`로 TDD한다. LLM 단계(출처 검증·카피·조립)는 기존 에이전트(researcher/copywriter/image-maker/assembler)를 새 `location-cardnews` 스킬이 순차 오케스트레이션한다. 카드 데이터는 `cards.json` 계약으로 코드와 LLM을 분리한다.

**Tech Stack:** Node.js(CommonJS, ≥18), `node:test`(내장), `js-yaml`(brief 파싱), `playwright`(chromium PNG 캡처), HTML/CSS(카드 디자인). 외부 이미지 생성 API 금지(HARD RULE #2).

**관련 문서:** 스펙 `docs/superpowers/specs/2026-06-22-location-cardnews-engine-design.md`. 작업 브랜치: `feat/location-cardnews-engine`(이미 체크아웃됨).

---

## File Structure

생성:
- `lib/brief.js` — brief 파싱(`parseBrief`) + 검증(`validateBrief`, 출처 게이트). 순수 로직.
- `lib/brief.test.js` — brief 단위 테스트.
- `lib/cardnews-template.js` — `buildCardHtml(card)` 카드 타입별 HTML 문자열 생성. 순수.
- `lib/cardnews-template.test.js` — 템플릿 단위 테스트.
- `lib/render-cards.js` — `renderCards(deck, outDir)` Playwright PNG 렌더 + `pngSize` + CLI.
- `lib/render-cards.test.js` — 렌더 통합 테스트(1080² 검증).
- `templates/cardnews/data-impact.css` — 디자인 토큰 + 카드 타입별 스타일.
- `inbox/_template/brief.md` — 빈 brief 템플릿(사람이 복사해 사용).
- `inbox/문정역/brief.md` — 워크드 예시 brief(출처 URL은 사람이 실제로 교체).
- `inbox/문정역/cards.sample.json` — 7장 카드 데크 예시(렌더 e2e용 픽스처).
- `.claude/skills/location-cardnews/SKILL.md` — 파이프라인 오케스트레이션 레시피 + cards.json 계약.

수정:
- `package.json` — `js-yaml` 의존성, `playwright` devDependency, `test`/`cards:render` 스크립트.
- `.claude/agents/image-maker.md` — "Phase 2 보류" 제거, `lib/render-cards.js`+`templates/cardnews`+cards.json 자체검수 루프로 갱신.
- `.claude/agents/copywriter.md` — location-cardnews 시 `cards.json`(스키마 준수) + flat threads 초안 동시 출력 명시.

**책임 경계:** brief 검증 / 카드 HTML 빌드 / PNG 렌더를 각각 다른 파일로 분리(독립 테스트 가능). LLM 산출물(`cards.json`)과 렌더 코드는 JSON 계약으로 디커플.

### cards.json 계약 (코드 ↔ LLM 경계)
```json
{
  "location": "문정역 (서울 송파)",
  "theme": "data-impact",
  "cards": [
    { "type": "cover",   "kicker": "SEOUL · 문정역", "headline": "10년 전 여기,\n뭐였는지 알아요?" },
    { "type": "then",    "year": "2015", "snapshot": "비닐하우스·물류창고 지대", "price": "전용 84㎡ 5.8억", "source": "국토부 실거래가" },
    { "type": "turn",    "year": "2017", "headline": "8호선·법조타운 이전", "detail": "업무지구로 전환 시작" },
    { "type": "now",     "year": "2024", "snapshot": "법조단지·업무지구", "price": "전용 84㎡ 14.2억", "source": "국토부 실거래가" },
    { "type": "data",    "then": "2015 5.8억", "now": "2024 14.2억", "delta_pct": "+145", "delta_abs": "▲ 8.4억" },
    { "type": "insight", "headline": "이걸 미리 본\n사람들이 있었다", "body": "입지를 읽는 안목은\n배울 수 있습니다" },
    { "type": "cta",     "headline": "부동산은\n미래를 읽는 일", "cta": "온시아에서 시작 →\n프로필 링크 확인" }
  ]
}
```
카드 타입 7종: `cover·then·turn·now·data·insight·cta`. 줄바꿈은 `\n`(템플릿이 `<br>`로 변환).

---

## Task 1: 프로젝트 셋업 (의존성 + 테스트 러너)

**Files:**
- Modify: `package.json`

- [ ] **Step 1: package.json에 의존성·스크립트 추가**

`package.json`을 아래로 수정(scripts·dependencies·devDependencies 블록):

```json
{
  "name": "sns-marketing",
  "version": "0.1.0",
  "private": true,
  "description": "부동산 구인구직 SNS 마케팅 자동화 (Claude Code 스킬 기반 + 운영 대시보드)",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "test": "node --test",
    "cards:render": "node lib/render-cards.js",
    "threads:token": "node lib/threads-client.js exchange-token",
    "threads:text": "node lib/threads-client.js text",
    "threads:post": "node lib/threads-client.js post"
  },
  "engines": { "node": ">=18" },
  "dependencies": {
    "js-yaml": "^4.1.0",
    "next": "^14.2.15",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "playwright": "^1.48.0"
  }
}
```

- [ ] **Step 2: 의존성 설치**

Run: `npm install`
Expected: `js-yaml`, `playwright`가 `node_modules`에 설치됨(에러 없이 종료).

- [ ] **Step 3: chromium 브라우저 설치**

Run: `npx playwright install chromium`
Expected: "chromium ... downloaded" 류 메시지, exit 0.

- [ ] **Step 4: 테스트 러너 동작 확인(빈 통과)**

Run: `node --test`
Expected: "tests 0" 또는 "no test files" 류 메시지로 exit 0(아직 테스트 파일 없음). 비정상 종료가 아니면 통과로 본다.

- [ ] **Step 5: 커밋**

```bash
git add package.json
git commit -m "build: js-yaml·playwright 의존성과 test/cards:render 스크립트 추가"
```

---

## Task 2: brief 파서 + 검증 (출처 게이트)

**Files:**
- Create: `lib/brief.js`
- Test: `lib/brief.test.js`

- [ ] **Step 1: 실패하는 테스트 작성**

`lib/brief.test.js`:

```js
'use strict';
const { test } = require('node:test');
const assert = require('node:assert');
const { parseBrief, validateBrief } = require('./brief');

const GOOD = `
location: 문정역 (서울 송파)
subject_area: 문정동 법조단지 일대
then: { year: 2015, snapshot: "창고지대", price: "전용 84㎡ 5.8억", source_url: "https://rt.molit.go.kr/a" }
now: { year: 2024, snapshot: "법조타운", price: "전용 84㎡ 14.2억", source_url: "https://rt.molit.go.kr/b" }
catalysts:
  - { item: "8호선 개통·법조타운 이전", year: 2017, source_url: "https://news.example/x" }
`;

test('parseBrief는 중첩 객체를 돌려준다', () => {
  const b = parseBrief(GOOD);
  assert.equal(b.location, '문정역 (서울 송파)');
  assert.equal(b.then.price, '전용 84㎡ 5.8억');
  assert.equal(b.catalysts[0].year, 2017);
});

test('정상 brief는 검증 통과', () => {
  const r = validateBrief(parseBrief(GOOD));
  assert.equal(r.ok, true, r.errors.join('; '));
});

test('then.source_url 없으면 차단', () => {
  const b = parseBrief(GOOD);
  delete b.then.source_url;
  const r = validateBrief(b);
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => e.includes('then.source_url')));
});

test('catalysts 출처 없으면 차단', () => {
  const b = parseBrief(GOOD);
  delete b.catalysts[0].source_url;
  const r = validateBrief(b);
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => e.includes('catalysts[0].source_url')));
});

test('필수 필드 누락 보고', () => {
  const r = validateBrief({ location: '문정역' });
  assert.equal(r.ok, false);
  assert.ok(r.errors.some((e) => e.includes('subject_area')));
});
```

- [ ] **Step 2: 테스트 실행해 실패 확인**

Run: `node --test lib/brief.test.js`
Expected: FAIL — `Cannot find module './brief'`.

- [ ] **Step 3: 최소 구현 작성**

`lib/brief.js`:

```js
'use strict';
const yaml = require('js-yaml');

function parseBrief(text) {
  const data = yaml.load(text);
  if (!data || typeof data !== 'object') throw new Error('brief가 비었거나 형식이 잘못됨');
  return data;
}

const REQUIRED = ['location', 'subject_area', 'then', 'now', 'catalysts'];

function validateBrief(b) {
  const errors = [];
  for (const k of REQUIRED) {
    const v = b ? b[k] : undefined;
    if (v === undefined || v === null || v === '') errors.push(`필수 필드 누락: ${k}`);
  }
  for (const side of ['then', 'now']) {
    const s = b ? b[side] : undefined;
    if (!s || typeof s !== 'object') continue; // 위에서 누락 보고됨
    if (!s.price) errors.push(`${side}.price 누락`);
    if (!s.source_url) errors.push(`${side}.source_url 누락 (출처 없는 수치 금지)`);
  }
  if (Array.isArray(b && b.catalysts)) {
    b.catalysts.forEach((c, i) => {
      if (!c || !c.item) errors.push(`catalysts[${i}].item 누락`);
      if (!c || !c.source_url) errors.push(`catalysts[${i}].source_url 누락 (출처 없는 호재 금지)`);
    });
  } else if (b && b.catalysts !== undefined) {
    errors.push('catalysts는 목록이어야 함');
  }
  return { ok: errors.length === 0, errors };
}

module.exports = { parseBrief, validateBrief };
```

- [ ] **Step 4: 테스트 실행해 통과 확인**

Run: `node --test lib/brief.test.js`
Expected: PASS — 5 tests passed.

- [ ] **Step 5: 커밋**

```bash
git add lib/brief.js lib/brief.test.js
git commit -m "feat: brief 파서·검증(출처 게이트) 추가"
```

---

## Task 3: 카드 HTML 빌더 + 디자인 CSS

**Files:**
- Create: `templates/cardnews/data-impact.css`
- Create: `lib/cardnews-template.js`
- Test: `lib/cardnews-template.test.js`

- [ ] **Step 1: 실패하는 테스트 작성**

`lib/cardnews-template.test.js`:

```js
'use strict';
const { test } = require('node:test');
const assert = require('node:assert');
const { buildCardHtml } = require('./cardnews-template');

test('data 카드는 상승률·델타를 포함하고 타입 클래스가 붙는다', () => {
  const html = buildCardHtml({ type: 'data', then: '2015 5.8억', now: '2024 14.2억', delta_pct: '+145', delta_abs: '▲ 8.4억' });
  assert.ok(html.includes('card--data'));
  assert.ok(html.includes('+145'));
  assert.ok(html.includes('▲ 8.4억'));
});

test('then 카드는 출처를 노출한다', () => {
  const html = buildCardHtml({ type: 'then', year: '2015', snapshot: '창고지대', price: '84㎡ 5.8억', source: '국토부 실거래가' });
  assert.ok(html.includes('출처'));
  assert.ok(html.includes('국토부 실거래가'));
});

test('headline의 \\n은 <br>로 변환된다', () => {
  const html = buildCardHtml({ type: 'cover', kicker: 'X', headline: '한 줄\n두 줄' });
  assert.ok(html.includes('한 줄<br>두 줄'));
});

test('HTML 특수문자는 이스케이프된다', () => {
  const html = buildCardHtml({ type: 'cover', kicker: 'X', headline: '<script>' });
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(!html.includes('<script>'));
});
```

- [ ] **Step 2: 테스트 실행해 실패 확인**

Run: `node --test lib/cardnews-template.test.js`
Expected: FAIL — `Cannot find module './cardnews-template'`.

- [ ] **Step 3: CSS 작성**

`templates/cardnews/data-impact.css`:

```css
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;500;700;900&display=swap');

* { margin: 0; padding: 0; box-sizing: border-box; }
html, body { width: 1080px; height: 1080px; }
.card {
  width: 1080px; height: 1080px;
  font-family: 'Noto Sans KR', sans-serif;
  color: #fff; background: #0b66ff;
  padding: 96px 84px; display: flex; flex-direction: column;
  position: relative; overflow: hidden;
}
.kicker { font-size: 30px; font-weight: 700; letter-spacing: 4px; opacity: .9; }
.badge {
  align-self: flex-start; font-size: 30px; font-weight: 700;
  background: rgba(255,255,255,.18); padding: 12px 28px; border-radius: 999px;
}
.headline { font-size: 86px; font-weight: 900; line-height: 1.18; margin-top: 36px; }
.snapshot { font-size: 46px; font-weight: 500; margin-top: 48px; line-height: 1.35; }
.price { font-size: 60px; font-weight: 900; margin-top: 28px; }
.detail { font-size: 40px; font-weight: 500; opacity: .92; margin-top: 32px; line-height: 1.4; }
.source { margin-top: auto; font-size: 26px; font-weight: 400; opacity: .8; }
.body { font-size: 46px; font-weight: 500; margin-top: 40px; line-height: 1.4; opacity: .95; }

/* data 카드: 숫자 임팩트 */
.card--data { justify-content: center; }
.card--data .cmp { font-size: 44px; font-weight: 700; opacity: .92; }
.card--data .big { font-size: 280px; font-weight: 900; line-height: 1; margin-top: 24px; }
.card--data .big small { font-size: 96px; }
.card--data .sub {
  align-self: flex-start; font-size: 44px; font-weight: 900;
  background: #fff; color: #0b66ff; padding: 14px 34px; border-radius: 999px; margin-top: 36px;
}

/* cta 카드: 강조 + 버튼 느낌 */
.card--cta { justify-content: center; }
.card--cta .cta {
  font-size: 46px; font-weight: 700; margin-top: 56px;
  background: #fff; color: #0b66ff; padding: 28px 40px; border-radius: 24px; align-self: flex-start;
}
```

- [ ] **Step 4: 빌더 구현 작성**

`lib/cardnews-template.js`:

```js
'use strict';
const fs = require('fs');
const path = require('path');

const CSS_PATH = path.join(__dirname, '..', 'templates', 'cardnews', 'data-impact.css');

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
function nl(s) { return esc(s).replace(/\n/g, '<br>'); }

function cardInner(card) {
  switch (card.type) {
    case 'cover':
      return `<div class="kicker">${esc(card.kicker)}</div>
              <div class="headline">${nl(card.headline)}</div>`;
    case 'then':
    case 'now':
      return `<div class="badge">${card.type === 'then' ? 'THEN' : 'NOW'} · ${esc(card.year)}</div>
              <div class="snapshot">${nl(card.snapshot)}</div>
              <div class="price">${esc(card.price)}</div>
              <div class="source">출처: ${esc(card.source)}</div>`;
    case 'turn':
      return `<div class="badge">전환점 · ${esc(card.year)}</div>
              <div class="headline">${nl(card.headline)}</div>
              <div class="detail">${nl(card.detail)}</div>`;
    case 'data':
      return `<div class="cmp">${esc(card.then)} → ${esc(card.now)}</div>
              <div class="big">${esc(card.delta_pct)}<small>%</small></div>
              <div class="sub">${esc(card.delta_abs)}</div>`;
    case 'insight':
      return `<div class="headline">${nl(card.headline)}</div>
              <div class="body">${nl(card.body)}</div>`;
    case 'cta':
      return `<div class="headline">${nl(card.headline)}</div>
              <div class="cta">${nl(card.cta)}</div>`;
    default:
      return `<div class="headline">${nl(card.headline || '')}</div>`;
  }
}

function buildCardHtml(card) {
  const css = fs.readFileSync(CSS_PATH, 'utf8');
  return `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><style>${css}</style></head>` +
         `<body><div class="card card--${esc(card.type)}">${cardInner(card)}</div></body></html>`;
}

module.exports = { buildCardHtml };
```

- [ ] **Step 5: 테스트 실행해 통과 확인**

Run: `node --test lib/cardnews-template.test.js`
Expected: PASS — 4 tests passed.

- [ ] **Step 6: 커밋**

```bash
git add templates/cardnews/data-impact.css lib/cardnews-template.js lib/cardnews-template.test.js
git commit -m "feat: 데이터 임팩트 카드 HTML 빌더·CSS 추가"
```

---

## Task 4: Playwright PNG 렌더러

**Files:**
- Create: `lib/render-cards.js`
- Test: `lib/render-cards.test.js`

- [ ] **Step 1: 실패하는 테스트 작성**

`lib/render-cards.test.js`:

```js
'use strict';
const { test } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { renderCards, pngSize } = require('./render-cards');

test('renderCards가 카드 수만큼 1080x1080 PNG를 만든다', { timeout: 90000 }, async () => {
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cards-'));
  const deck = { cards: [
    { type: 'cover', kicker: 'TEST', headline: '안녕\n테스트' },
    { type: 'data', then: '2015 5.8억', now: '2024 14.2억', delta_pct: '+145', delta_abs: '▲ 8.4억' },
  ] };
  const paths = await renderCards(deck, outDir);
  assert.equal(paths.length, 2);
  for (const p of paths) {
    assert.ok(fs.existsSync(p), `없음: ${p}`);
    const { width, height } = pngSize(p);
    assert.equal(width, 1080);
    assert.equal(height, 1080);
  }
});
```

- [ ] **Step 2: 테스트 실행해 실패 확인**

Run: `node --test lib/render-cards.test.js`
Expected: FAIL — `Cannot find module './render-cards'`.

- [ ] **Step 3: 렌더러 구현 작성**

`lib/render-cards.js`:

```js
'use strict';
const fs = require('fs');
const path = require('path');
const { buildCardHtml } = require('./cardnews-template');

async function renderCards(deck, outDir) {
  const { chromium } = require('playwright');
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 1 });
  const paths = [];
  try {
    for (let i = 0; i < deck.cards.length; i++) {
      await page.setContent(buildCardHtml(deck.cards[i]), { waitUntil: 'networkidle' });
      const out = path.join(outDir, `card-${String(i + 1).padStart(2, '0')}.png`);
      await page.screenshot({ path: out });
      paths.push(out);
    }
  } finally {
    await browser.close();
  }
  return paths;
}

// PNG 폭/높이 읽기(의존성 없이 IHDR 파싱)
function pngSize(file) {
  const buf = fs.readFileSync(file);
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

module.exports = { renderCards, pngSize };

if (require.main === module) {
  const [, , deckPath, outDir] = process.argv;
  if (!deckPath || !outDir) {
    console.error('usage: node lib/render-cards.js <deck.json> <outDir>');
    process.exit(1);
  }
  const deck = JSON.parse(fs.readFileSync(deckPath, 'utf8'));
  renderCards(deck, outDir)
    .then((p) => console.log(`rendered ${p.length} cards → ${outDir}`))
    .catch((e) => { console.error(e); process.exit(1); });
}
```

- [ ] **Step 4: 테스트 실행해 통과 확인**

Run: `node --test lib/render-cards.test.js`
Expected: PASS — 1 test passed(렌더에 수십 초 소요 가능).

- [ ] **Step 5: 전체 테스트 통과 확인**

Run: `node --test`
Expected: PASS — Task 2·3·4의 모든 테스트(10개) 통과.

- [ ] **Step 6: 커밋**

```bash
git add lib/render-cards.js lib/render-cards.test.js
git commit -m "feat: Playwright 카드 PNG 렌더러(1080²) 추가"
```

---

## Task 5: brief 템플릿 + 문정역 예시 + 카드 데크 픽스처

**Files:**
- Create: `inbox/_template/brief.md`
- Create: `inbox/문정역/brief.md`
- Create: `inbox/문정역/cards.sample.json`

- [ ] **Step 1: 빈 brief 템플릿 작성**

`inbox/_template/brief.md`:

```yaml
# 입지 변천사 brief — 이 파일을 inbox/<지역>/brief.md 로 복사해 채우세요.
# ★ 표시는 반드시 채우고, 모든 수치·호재에는 source_url(출처)이 있어야 합니다(없으면 카드에서 제외됨).
location: ★지역명 (예: 문정역 (서울 송파))
subject_area: ★구체 위치/단지/블록
then:
  year: ★과거연도
  snapshot: "★당시 모습 한 줄"
  price: "★당시 시세 (예: 전용 84㎡ 5.8억)"
  source_url: ★실거래가 출처 URL
now:
  year: ★현재연도
  snapshot: "★현재 모습 한 줄"
  price: "★현재 시세"
  source_url: ★실거래가 출처 URL
catalysts:            # 전환점/개발호재 — 항목마다 출처 필수
  - { item: "★호재(예: 8호선 개통)", year: ★연도, source_url: ★URL }
price_series:         # 선택(B 타임라인 템플릿용). 억 단위.
  - { y: ★연도, v: ★값 }
images:               # inbox/<지역>/ 에 직접 캡처해 동봉(네이버지도 등)
  then: then.png
  now: now.png
recruit_angle: "★구인 브릿지 메시지 (예: 미래가치를 읽는 안목 = 부동산 일의 본질)"
```

- [ ] **Step 2: 문정역 예시 brief 작성**

`inbox/문정역/brief.md`:

```yaml
# ⚠️ 아래 수치·출처 URL은 예시 자리표시자입니다. 발행 전 사람이 국토부 실거래가 등
#    실제 출처로 교체·검증해야 합니다(researcher 단계에서 검증).
location: 문정역 (서울 송파)
subject_area: 문정동 법조단지 일대
then:
  year: 2015
  snapshot: "비닐하우스·물류창고가 많던 외곽지"
  price: "전용 84㎡ 약 5.8억"
  source_url: "https://rt.molit.go.kr/  # ★실제 실거래가 링크로 교체"
now:
  year: 2024
  snapshot: "법조타운·업무지구로 탈바꿈"
  price: "전용 84㎡ 약 14.2억"
  source_url: "https://rt.molit.go.kr/  # ★실제 실거래가 링크로 교체"
catalysts:
  - { item: "지하철 8호선·법조타운 이전", year: 2017, source_url: "https://  # ★출처 교체" }
price_series:
  - { y: 2015, v: 5.8 }
  - { y: 2018, v: 8.1 }
  - { y: 2021, v: 12.0 }
  - { y: 2024, v: 14.2 }
images:
  then: then.png
  now: now.png
recruit_angle: "미래가치를 읽는 안목 = 부동산 일의 본질"
```

- [ ] **Step 3: 카드 데크 픽스처 작성**

`inbox/문정역/cards.sample.json`:

```json
{
  "location": "문정역 (서울 송파)",
  "theme": "data-impact",
  "cards": [
    { "type": "cover",   "kicker": "SEOUL · 문정역", "headline": "10년 전 여기,\n뭐였는지 알아요?" },
    { "type": "then",    "year": "2015", "snapshot": "비닐하우스·물류창고가\n많던 외곽지", "price": "전용 84㎡ 5.8억", "source": "국토부 실거래가" },
    { "type": "turn",    "year": "2017", "headline": "8호선·법조타운\n이전", "detail": "업무지구로 전환 시작" },
    { "type": "now",     "year": "2024", "snapshot": "법조단지·업무지구로\n탈바꿈", "price": "전용 84㎡ 14.2억", "source": "국토부 실거래가" },
    { "type": "data",    "then": "2015 5.8억", "now": "2024 14.2억", "delta_pct": "+145", "delta_abs": "▲ 8.4억" },
    { "type": "insight", "headline": "이걸 미리 본\n사람들이 있었다", "body": "입지를 읽는 안목은\n배울 수 있습니다" },
    { "type": "cta",     "headline": "부동산은\n미래를 읽는 일", "cta": "온시아에서 시작 →\n프로필 링크 확인" }
  ]
}
```

- [ ] **Step 4: brief 검증이 예시에 통과하는지 확인**

Run:
```bash
node -e "const{parseBrief,validateBrief}=require('./lib/brief');const fs=require('fs');console.log(validateBrief(parseBrief(fs.readFileSync('inbox/문정역/brief.md','utf8'))))"
```
Expected: `{ ok: true, errors: [] }` (출처 자리표시자가 채워져 있으므로 구조 검증은 통과; 출처 진위는 researcher가 검증).

- [ ] **Step 5: 커밋**

```bash
git add inbox/_template/brief.md "inbox/문정역/brief.md" "inbox/문정역/cards.sample.json"
git commit -m "feat: brief 템플릿·문정역 예시·카드 데크 픽스처 추가"
```

---

## Task 6: location-cardnews 오케스트레이션 스킬

**Files:**
- Create: `.claude/skills/location-cardnews/SKILL.md`

- [ ] **Step 1: 스킬 문서 작성**

`.claude/skills/location-cardnews/SKILL.md`:

````markdown
---
name: location-cardnews
description: 한 지역의 brief(inbox/<지역>/brief.md)를 받아 "입지 변천사" 데이터 임팩트 카드뉴스 7장 + Threads 발행용 초안(본문+리플라이 체인)을 사람 승인까지 만든다. 결과는 drafts/에만 저장하고 발행하지 않는다. 메인 세션이 researcher→copywriter→image-maker→assembler를 순차 호출한다.
---

# location-cardnews — 입지 변천사 카드뉴스 엔진 (오케스트레이션)

## 목적
지역 1곳을 "옛날→개발호재→실거래가 상승" 인사이트 카드뉴스 7장으로 만들고, 끝에 온시아 구인구직 CTA로 착지시킨다. 종착점은 Threads(@onsia.realty) 자동 발행(향후), 이번엔 사람 승인까지.

## 절대 규칙
- 승인 전 발행 금지(결과는 `drafts/`에만). 출처 없는 수치·호재 금지(HARD RULE #4). 외부 이미지 API 금지(HARD RULE #2). 토큰은 `.env`만.
- 메인 세션은 직접 글/이미지를 만들지 않는다 — 서브 에이전트를 호출·분배한다.

## 입력
- `inbox/<지역>/brief.md` (양식: `inbox/_template/brief.md`), `inbox/<지역>/then.png`·`now.png`

## 파이프라인 (메인이 순차 실행)

### 0단계 — 구조 검증 (코드)
```bash
node -e "const{parseBrief,validateBrief}=require('./lib/brief');const fs=require('fs');const r=validateBrief(parseBrief(fs.readFileSync(process.argv[1],'utf8')));console.log(JSON.stringify(r));process.exit(r.ok?0:1)" "inbox/<지역>/brief.md"
```
- 실패 시: 누락/미출처 항목을 사용자에게 보고하고 brief 보완 요청. **통과 전 다음 단계 금지.**

### 1단계 — 출처 검증 (researcher 에이전트)
- `Agent`로 `researcher` 호출: brief의 `then/now/catalysts` 각 `source_url`을 WebFetch로 열어 **수치가 출처에서 실제로 뒷받침되는지** 확인.
- 출처가 안 열리거나 수치를 뒷받침하지 못하면 해당 항목을 표시. 결과 → `output/research/<지역>.md`(검증 결과 + 확정 출처).
- 뒷받침 안 되는 수치/호재는 카드에서 제외(사용자에게 사유 보고).

### 2단계 — 카피 + 데크 (copywriter 에이전트)
- `Agent`로 `copywriter` 호출. 입력: 검증된 brief + `output/research/<지역>.md` + `context/{brand,audience,voice}.md`.
- content-draft 단계형으로 카드별 문구 작성. **두 가지 산출**:
  1. `inbox/<지역>/cards.json` — 아래 카드 계약(7장) 준수(렌더 입력).
  2. `drafts/<YYYYMMDD>-NN-<지역>.md` — Threads 발행용 flat 초안(content-draft 형식: frontmatter + `## 본문` + `## 리플라이 체인`). 본문=후킹+요약, 리플라이=카드별 설명·**출처 링크**·CTA.

### 3단계 — 카드 렌더 (image-maker 에이전트)
- `Agent`로 `image-maker` 호출: `inbox/<지역>/cards.json`을 렌더.
```bash
node lib/render-cards.js "inbox/<지역>/cards.json" "output/cards/<지역>"
```
- 생성된 PNG 7장을 **다시 읽어 자체검수**(텍스트 넘침/정렬/대비). 문제 시 `cards.json` 문구를 줄이거나 수정 후 재렌더(통과까지 반복).

### 4단계 — 조립 (assembler 에이전트)
- `Agent`로 `assembler` 호출: 카드 PNG(`output/cards/<지역>/`) + flat 초안을 묶어 검수용 `drafts/<지역>/final.md`(카드 순서 미리보기 + 캡션 + 리플라이 체인). 발행 안 함.

### 5단계 — 사람 승인 게이트
- 사용자에게 `drafts/`(초안)·`output/cards/<지역>/`(PNG) 검토 요청. 승인 시 사람이 `approved/`로 이동. **여기까지가 첫 슬라이스의 끝.**

## 카드 계약 (cards.json, 7장)
타입 순서: `cover → then → turn → now → data → insight → cta`. 필드는 `inbox/문정역/cards.sample.json` 참조. 줄바꿈은 `\n`.

## 향후 (이번 제외)
- 발행: 이미지 호스팅(공개 image_url) 해결 후 `threads-publish` 연결 → `/loop`.
- B 타임라인 템플릿(`price_series` 재사용), 데이터 자동수집, 영상.

## 하지 말 것
- 발행 금지, 출처 없는 수치 생성 금지, context/가이드 미열람 생성 금지, 외부 이미지 API 사용 금지.
````

- [ ] **Step 2: 스킬 frontmatter·경로 정합성 점검**

Run:
```bash
node -e "const fs=require('fs');const s=fs.readFileSync('.claude/skills/location-cardnews/SKILL.md','utf8');['render-cards.js','cards.json','drafts/','output/cards/','output/research/'].forEach(k=>{if(!s.includes(k))throw new Error('스킬에 누락: '+k)});console.log('skill refs OK')"
```
Expected: `skill refs OK`.

- [ ] **Step 3: 커밋**

```bash
git add .claude/skills/location-cardnews/SKILL.md
git commit -m "feat: location-cardnews 오케스트레이션 스킬 추가"
```

---

## Task 7: 에이전트 문서 갱신 (image-maker, copywriter)

**Files:**
- Modify: `.claude/agents/image-maker.md`
- Modify: `.claude/agents/copywriter.md`

- [ ] **Step 1: image-maker.md 갱신**

`.claude/agents/image-maker.md`의 "## 작동 방식"부터 "## 의존성 (Phase 2에서 설치)" 섹션 전체를 아래로 교체:

```markdown
## 작동 방식 (location-cardnews)
1. `context/image-guide.md`와 대상 `cards.json`(`inbox/<지역>/cards.json`)을 읽는다.
2. 렌더: `node lib/render-cards.js "inbox/<지역>/cards.json" "output/cards/<지역>"` → 1080² PNG 7장.
3. **자체 검수**: 생성한 PNG를 `Read`로 다시 보고 텍스트 넘침·정렬 깨짐·대비를 확인.
4. 문제가 있으면 `cards.json`의 해당 카드 문구를 줄이거나 다듬어 **재렌더**(문제 없을 때까지 반복).
5. 디자인 변경이 필요하면 `templates/cardnews/data-impact.css`를 수정(템플릿/색/폰트는 여기서 고정·일관).

## 일반 글(마커형) 작동 방식
- content-draft 류 글의 `[이미지: ...]` 마커는 종전대로 적절 템플릿으로 렌더 후 경로 치환.
```

- [ ] **Step 2: copywriter.md 갱신**

`.claude/agents/copywriter.md`의 "## 출력" 섹션을 아래로 교체:

```markdown
## 출력
- 일반 글: `drafts/YYYYMMDD-NN-<짧은제목>.md` (content-draft 형식: frontmatter + `## 본문` + `## 리플라이 체인`).
- **location-cardnews 작업 시 두 가지 동시 출력**:
  1. `inbox/<지역>/cards.json` — location-cardnews 스킬의 카드 계약(7장: cover/then/turn/now/data/insight/cta) 준수. 수치·호재는 검증된 brief·리서치에서만.
  2. `drafts/YYYYMMDD-NN-<지역>.md` — Threads 발행용 flat 초안. 본문=후킹+요약, 리플라이 체인=카드별 설명·**출처 링크**·CTA(link-in-bio→온시아 채용).
- `voice.md` 자가검증 체크리스트로 점검 후 저장.
```

- [ ] **Step 3: 갱신 정합성 점검**

Run:
```bash
node -e "const fs=require('fs');const im=fs.readFileSync('.claude/agents/image-maker.md','utf8');const cw=fs.readFileSync('.claude/agents/copywriter.md','utf8');if(im.includes('Phase 2에서 설치'))throw new Error('image-maker 옛 섹션 잔존');if(!im.includes('render-cards.js'))throw new Error('image-maker 렌더 경로 누락');if(!cw.includes('cards.json'))throw new Error('copywriter cards.json 누락');console.log('agent docs OK')"
```
Expected: `agent docs OK`.

- [ ] **Step 4: 커밋**

```bash
git add .claude/agents/image-maker.md .claude/agents/copywriter.md
git commit -m "docs: image-maker·copywriter를 location-cardnews 흐름에 맞춰 갱신"
```

---

## Task 8: 엔드투엔드 드라이런 검증 (문정역 픽스처)

**Files:** (코드 변경 없음 — 검증·증명 단계)

- [ ] **Step 1: 픽스처 데크로 7장 렌더**

Run: `npm run cards:render -- "inbox/문정역/cards.sample.json" "output/cards/문정역"`
Expected: `rendered 7 cards → output/cards/문정역`.

- [ ] **Step 2: 7장·1080² 검증**

Run:
```bash
node -e "const{pngSize}=require('./lib/render-cards');const fs=require('fs');const d='output/cards/문정역';const f=fs.readdirSync(d).filter(x=>x.endsWith('.png')).sort();if(f.length!==7)throw new Error('카드 7장 아님: '+f.length);f.forEach(x=>{const s=pngSize(d+'/'+x);if(s.width!==1080||s.height!==1080)throw new Error('규격 오류: '+x)});console.log('7 cards 1080x1080 OK:',f.join(', '))"
```
Expected: `7 cards 1080x1080 OK: card-01.png, ... card-07.png`.

- [ ] **Step 3: 카드 시각 자체검수(사람/에이전트)**

`output/cards/문정역/card-01.png` ~ `card-07.png`를 `Read`로 열어 확인:
- 텍스트 넘침/잘림 없음, 정렬 정상, 대비 충분, data 카드의 큰 숫자가 카드 안에 들어옴.
- 문제가 있으면 `templates/cardnews/data-impact.css` 또는 `inbox/문정역/cards.sample.json` 문구를 조정해 Step 1부터 재실행.

- [ ] **Step 4: 전체 테스트 최종 통과 확인**

Run: `node --test`
Expected: PASS — 모든 단위·통합 테스트 통과.

- [ ] **Step 5: 산출물 경로 .gitignore 확인(생성 PNG는 커밋 제외)**

Run:
```bash
node -e "const fs=require('fs');const gi=fs.existsSync('.gitignore')?fs.readFileSync('.gitignore','utf8'):'';console.log(/output\/cards/.test(gi)||/^output\//m.test(gi)?'ignored':'NOT ignored — 생성 PNG가 추적될 수 있음')"
```
Expected: `ignored`. `NOT ignored`이면 `.gitignore`에 `output/cards/` 추가 후 커밋:
```bash
# 필요 시에만
printf "\noutput/cards/\n" >> .gitignore
git add .gitignore && git commit -m "chore: 생성 카드 PNG를 git 추적에서 제외"
```

- [ ] **Step 6: 성공 기준 대조 보고**

스펙 §9 성공 기준과 대조해 사용자에게 보고:
1. 문정역 카드 7장 PNG 생성 ✓ (drafts 초안·리플라이 체인은 실제 brief로 copywriter 실행 시 생성)
2. 모든 수치·호재 출처 표기(then/now 카드의 "출처:" 라인) ✓
3. 자체검수 텍스트 넘침·정렬 0 ✓
4. 사람이 "양산 가능" 판단 → `approved/`로 이동 안내.

---

## Self-Review (작성자 점검 결과)

**1. 스펙 커버리지:** §3 데이터계약→Task2·5 / §4 파이프라인→Task6 / §5 카드7장→Task3·5 / §6 디자인→Task3 / §7 사실성·출처게이트→Task2·6 / §8 발행→(향후, 스킬에 명시) / §9 성공기준→Task8 / §11 폴더→Task5·6. 누락 없음.

**2. 플레이스홀더 스캔:** brief 예시의 `★`/`# ★교체`는 의도된 사용자 입력 자리(데이터 계약). 코드·테스트에는 placeholder 없음.

**3. 타입 정합성:** `parseBrief`/`validateBrief`(Task2 정의=Task5·6 사용), `buildCardHtml`(Task3=Task4 사용), `renderCards`/`pngSize`(Task4 정의=Task8 사용), `cards.json` 카드 7타입(Task6 계약=Task3 빌더 분기=Task5 픽스처) 일치. `render-cards.js` 경로가 image-maker.md(Task7)와 일치(옛 `render-image.js` 참조 제거).
