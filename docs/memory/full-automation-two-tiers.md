---
name: full-automation-two-tiers
description: "자동화의 두 단계 — (1) 스킬/프로그램이 워크플로우 실행+사람 선택, (2) 오케스트레이터 에이전트가 그 프로그램을 도구로 쓰고 AI가 선택·검토까지 = 완전 자동화"
metadata: 
  node_type: memory
  type: project
  originSessionId: 266eccff-647f-48e9-b615-42545c7d3d56
---

대모산 개발단 영상([[ai-automation-reference-videos]])이 제시한 자동화의 2단계 성숙도.

**Tier 1 (반자동):** 워크플로우를 단계별로 실행하는 프로그램/스킬 + 각 단계 선택은 사람. → 우리 현재 상태(content-draft 초안 → 사람 승인 → threads-publish). [[staged-ai-workflow-pattern]]

**Tier 2 (완전 자동):** "오픈클로"(텔레그램으로 대화하며 도구를 실제로 실행하는 AI 에이전트 오케스트레이터로 추정)에게 **그 프로그램/스킬을 도구로 쥐어준다**. 그러면:
- 각 단계에서 AI가 안을 만들고, **또 다른 AI가 평가해 최선을 골라** 다음 단계로 넘김 (AI-judges-AI).
- 글 검토·이미지 생성(클로드 API)까지 AI가, 사람 손 없이 끝까지 완성.
- 예: 텔레그램 명령 → 플랫폼 로그인 → 브라우저 제어·캡처 → 발행까지 자동.

**Why:** 사용자 선택은 "AI 글 생성 + 사람 승인"(=Tier 1)이지만, 영상은 Tier 2로 가는 길을 보여준다. 향후 확장 방향으로 기억.

**How to apply:** 현재는 Tier 1 유지(승인 게이트 필수). 추후 옵션으로, AI 평가자(judge) 스킬을 추가해 drafts 중 최선을 자동 선별하고, /loop·Claude Dispatch로 발행까지 무인 운영하는 Tier 2 모드를 제공. 단, 발행 직전 사람 승인은 리스크 관리상 유지 권장.
