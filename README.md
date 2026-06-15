# SNS 마케팅 자동화 (부동산 구인구직)

20~30대 인재를 모으는 **Claude Code 기반 SNS 마케팅 에이전트**.
별도 웹앱 없이, **모듈형 스킬 + 공식 API + 사람 승인 게이트**로 운영한다.

## 핵심 흐름
```
주제/소스(inbox/) → [content-draft] → drafts/  (AI 초안, 승인 대기)
        → 사람 검토·수정 → approved/  (발행 큐)
        → [threads-publish] → 발행 → logs/
```
> 규칙: **승인(approved/)된 것만 발행. 공식 API만. 비밀정보는 .env만.** (자세히는 `CLAUDE.md`)

## 빠른 시작

### 1. 설정 (최초 1회)
```bash
copy .env.example .env        # PowerShell: Copy-Item .env.example .env
```
- `context/brand.md`, `audience.md`, `voice.md` 의 ★ 부분을 실제 사업 정보로 채운다(콘텐츠 품질의 핵심).
- Threads 토큰 발급: `.claude/skills/threads-publish/TOKEN_SETUP.md` 따라 `.env` 채우기.

### 2. 초안 생성 (Claude Code 안에서)
> "content-draft 스킬로 '월급의 답답함 → 능력제 전환' 주제 초안 3개 만들어줘"
- 결과는 `drafts/`에 저장됨. 발행되지 않음.

### 3. 검토 → 승인
- `drafts/*.md`를 읽고 수정한 뒤, 맘에 드는 것을 `approved/`로 이동.
- (frontmatter의 `status: draft` → `approved`로 바꾸면 추적 편함)

### 4. 발행
```bash
# 연결 테스트
node lib/threads-client.js text "Threads API 첫 자동 발행 테스트입니다"
# 승인 글 발행 (본문 + 댓글 체인)
node lib/threads-client.js post approved/<파일>.md
```

### 4-b. 운영 대시보드 (브라우저)
초안 검토·승인·발행을 브라우저에서:
```bash
pnpm install   # 최초 1회
pnpm dev       # → http://localhost:3000
```
- **초안(drafts)**: 내용 확인 → [✓ 승인] → approved로 이동
- **발행 큐(approved)**: [🚀 Threads 발행] (서버에서 공식 API 호출, .env 토큰 필요)
- **발행 로그**: 최근 이력 표시
- 우측 상단 배지로 Threads 토큰 연결 상태 확인.

### 5. 자동 발행 (/loop)
Claude Code에서:
> `/loop 1h` "approved/에 발행 안 된 글 중 가장 오래된 1개를 threads-publish 스킬로 발행해줘"
- PC·Claude Code 켜둔 상태 유지(절전모드 끄기).

## 로드맵
- ✅ Phase 0 스캐폴딩 / ✅ Phase 1 Threads(초안→승인→발행→/loop)
- ⬜ Phase 2 카드뉴스(Gemini 요약 → 6장 PNG)
- ⬜ Phase 3 Instagram 릴스 + TikTok (비즈니스 계정·앱 심사 선행)
- ⬜ Phase 4 link-in-bio 랜딩 + 구글애즈 GDN

전체 계획: `C:\Users\Dae\.claude\plans\rippling-tinkering-ritchie.md`

## 폴더
`context/`(가이드) · `inbox/`(소스) · `drafts/`(초안) · `approved/`(발행큐) · `output/`(생성물) · `logs/`(이력) · `templates/` · `lib/`(API 클라이언트) · `.claude/skills/`(스킬)
