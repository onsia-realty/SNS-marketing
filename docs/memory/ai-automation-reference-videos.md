---
name: ai-automation-reference-videos
description: 이 프로젝트 설계의 레퍼런스가 된 한국 유튜브 영상들 (Claude Code/AI로 SNS·블로그 자동화)
metadata: 
  node_type: memory
  type: reference
  originSessionId: 266eccff-647f-48e9-b615-42545c7d3d56
---

사용자가 참조로 제시·분석시킨 영상들. 모두 Claude Code/AI 에이전트로 콘텐츠·SNS를 자동화하는 한국 크리에이터 사례.

- **대모산 개발단** (CBO 김락균), "90%가 실패하는 AI 자동화…" (8:55, WRi7igim-PU): 업무를 단계로 쪼개 AI가 안을 만들고 사람이 고르는 파이프라인 + 맥락 전달, 그리고 "오픈클로"로 완전 자동화. → [[staged-ai-workflow-pattern]], [[full-automation-two-tiers]]
- **투솔/AI투솔**, 스레드 자동 발행 (15:12, 36enLhyg9ZU): Threads API 토큰 발급 전 과정 + Node.js 자동 발행 + 리플라이 체인 + /loop. → threads-publish 스킬·TOKEN_SETUP.md의 근거. **(2026-06-22 watch 스킬로 심층 학습)** 핵심: ①플랜 모드 먼저(바이패스로 "알아서 해" 시키면 "똥 된다") ②메타개발자센터→앱(테스트)→역할에 테스트사용자(내 스레드계정) 추가→스레드 설정서 초대 수락→그래프API탐색기서 엑세스토큰→앱시크릿으로 장기토큰 변환→.env ③리플라이 체인(메인+댓글 줄줄이) ④/loop 간격 발행. → [[threads-publishing-endpoint]]
- **투솔/AI투솔**, 카드뉴스 마케터 에이전트 (19:34, HPdBm_PBDh8): 유튜브 링크→Gemini 요약→카드뉴스 6장 PNG, 레퍼런스 이미지·CLAUDE.md·/compact·.env 노하우. → Phase 2 근거
- **신박한 AI탐험**, Claude Dispatch 24시간 자동화 (20:28, Cpibbhdfg4w): 핸드폰→PC Claude Code 원격 실행, AIOS 폴더구조(컨텍스트/프로젝트/아웃풋/인박스/템플릿). → 폴더 구조·스케줄링 근거
- **미키**, 클로드 블로그 마케팅 에이전트 팀 (32:53, 0ESZJFUZD-k): 메인 오케스트레이터+리서치/라이터/이미지/어셈블러 역할분리 팀, 스타일·SEO·이미지 가이드 매뉴얼, HTML/CSS+Playwright 이미지+자체검수, CLAUDE.md 마지막·간결. → [[multi-agent-team-architecture]], [[marketing-advantages-of-agent-team]]
- **실베 개발자**, 헤르메스 에이전트 24시간 AI 직원 (55:32, h_6jRAkMATI): Nous Research 오픈소스 자율 에이전트, 서버 거주 24/7, 자가학습 스킬, SOUL/AGENTS/USER/MEMORY 4파일, 멀티프로필+칸반+크론, VPS(Hostinger) 배포. → [[hermes-agent-247-option]]

프로젝트 구현 계획: C:\Users\Dae\.claude\plans\rippling-tinkering-ritchie.md
