---
name: threads-publish
description: 승인된(approved/) 스레드 콘텐츠를 Threads 공식 API로 발행한다. 본문 + 리플라이 체인(댓글 줄줄이)을 게시하고 logs/에 기록한다. approved/에 있는 것만 발행하며, drafts/는 절대 발행하지 않는다.
---

# threads-publish — 스레드 발행 (공식 API)

## 전제 (최초 1회)
`.env`에 Threads 자격증명이 있어야 한다. 없으면 먼저 `TOKEN_SETUP.md`를 따라 발급한다:
`THREADS_USER_ID`, `THREADS_ACCESS_TOKEN`(장기), `THREADS_APP_SECRET`.

## 절대 규칙
- **`approved/`의 파일만** 발행한다. `drafts/`는 사람 승인 전이므로 발행 금지.
- 발행 결과는 항상 `logs/threads-publish.jsonl`에 기록된다(클라이언트가 자동 기록).

## 발행 절차
1. `approved/`에서 발행할 `.md` 파일을 고른다(또는 사용자가 지정).
2. 발행 실행:
   ```bash
   node lib/threads-client.js post approved/<파일명>.md
   ```
   - 클라이언트가 frontmatter를 제외한 "## 본문"을 메인 글로, "## 리플라이 체인"의 번호 목록을 댓글로 순차 발행한다.
3. 출력된 media id들을 사용자에게 보고한다.
4. 발행한 파일은 `output/published/`로 옮기거나 frontmatter의 `status`를 `published`로 갱신해 중복 발행을 막는다.

## 단일 테스트 (연결 확인)
```bash
node lib/threads-client.js text "Threads API 첫 자동 발행 테스트입니다"
```
→ 테스트 스레드 계정에 실제로 글이 올라오면 연동 성공.

## /loop 자동 발행
Claude Code의 `/loop`로 간격 발행한다. 예:
- `/loop 1h` + "approved/에 발행 안 된 글이 있으면 가장 오래된 것 1개를 threads-publish 스킬로 발행해줘"
- 주의(영상1): PC와 Claude Code가 켜져 있어야 하며, 절전모드를 꺼둬야 한다.
- 큐가 비면 발행하지 않고 대기한다(아무것도 없으면 스킵).

## 토큰 만료(60일) 관리
- 장기 토큰은 약 60일 후 만료. `.env`의 `THREADS_TOKEN_ISSUED_AT` 기준 만료 임박 시 재발급:
  `node lib/threads-client.js exchange-token <새 단기토큰>`

## 트러블슈팅
- `400/190` 류 에러: 토큰 만료/권한 부족 → 토큰 재발급, 권한(웹사이트 권한 수락) 확인.
- 댓글 체인 타이밍 에러: 클라이언트가 컨테이너 생성 후 대기를 두지만, 실패 시 지연을 늘린다(threads-client.js의 sleep 값).
