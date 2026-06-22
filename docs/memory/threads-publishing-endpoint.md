---
name: threads-publishing-endpoint
description: 모든 콘텐츠 파이프라인의 종착점은 Threads(이후 IG/틱톡) 자동 발행. 입지 변천사 카드뉴스도 결국 Threads로 자동 발행한다는 프로젝트 방향 + 이미지 발행 기술 제약
metadata: 
  node_type: memory
  type: project
  originSessionId: e6485d66-5e7c-4de6-bde5-68f292d2a765
---

사용자 명시(2026-06-22): "결국 스레드로 자동화할 거다." 즉 **입지 변천사 카드뉴스 엔진의 출력은 결국 Threads 자동 발행으로 흘러간다.** 콘텐츠(글/카드)는 중간 산출물이고, 발행이 파이프라인의 끝. 근거 영상 = [[ai-automation-reference-videos]]의 투솔 스레드 자동발행(36enLhyg9ZU). 이미 만든 `threads-publish` 스킬·`lib/threads-client.js`·`TOKEN_SETUP.md`가 이 종착점.

**발행 대상 계정: `@onsia.realty`** (https://www.threads.com/@onsia.realty). 2026-06-22 사용자가 핸들을 `onsi.arealty`→`onsia.realty`로 변경. 직전 확인 시 부동산 중심·**0 팔로워·최근글 2025-07(대모산 개발단 크롤링 챌린지)** = 사실상 신생/콜드 계정. 즉 우리 콘텐츠 엔진이 0→키워야 할 채널. TOKEN_SETUP 시 이 계정을 테스트 사용자로 연결.

**기술 제약 (카드뉴스 발행 시 반드시):**
- Threads/Instagram 그래프 API의 **이미지 게시는 공개 접근 가능한 `image_url`을 요구**한다. 로컬 PNG 파일 직접 업로드 불가 → 카드 PNG를 발행하려면 **이미지 호스팅**(공개 URL)이 선행돼야 함. 현재 Phase 1은 텍스트 전용이라 미해당, 카드뉴스 발행 단계(향후)에서 해결 필요.
- **리플라이 체인 = 캡션·출처 운반체**: 메인 게시물 + 댓글 줄줄이로 카드별 설명·실거래가 **출처 링크**를 이어붙이면 신뢰도↑(HARD RULE #4 사실기반·출처 충족)와 자연스럽게 결합.
- **플랜 우선**: 영상에서 투솔이 바이패스 모드 금지("똥 된다") 강조 → 우리 [[staged-ai-workflow-pattern]]·HARD RULE #5의 외부 검증.

**Why:** 설계 시 카드뉴스 엔진을 "발행까지 가는 한 흐름"으로 봐야 함. 발행 직전까지만 만들고 끝내면 종착점이 끊김. 단, 첫 수직 슬라이스는 "사람 승인까지"로 잘라 품질부터 증명하고, 발행 연결은 그 다음(이미지 호스팅 해결 포함).

**How to apply:** 입지 변천사 스펙의 파이프라인 마지막에 "(향후) approved → threads-publish 연결" 단계를 명시하고, 이미지 호스팅 요구사항을 "향후/제외" 항목에 적는다. 발행 자체 로직은 기존 threads-publish 재사용. [[multi-agent-team-architecture]]의 publisher 역할에 해당.
