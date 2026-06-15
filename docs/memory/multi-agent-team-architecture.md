---
name: multi-agent-team-architecture
description: SNS 마케팅을 위한 멀티 에이전트 팀 구조 — 메인 오케스트레이터 + 역할 분리된 서브 에이전트(리서치/카피/이미지/어셈블/발행) + 가이드 매뉴얼
metadata: 
  node_type: memory
  type: project
  originSessionId: 266eccff-647f-48e9-b615-42545c7d3d56
---

미키 영상([[ai-automation-reference-videos]])의 블로그 에이전트 팀 패턴. 사용자가 "이런 에이전트 팀이 필요하다"고 강조.

**구조: 메인 오케스트레이터(팀장) + 서브 에이전트들.**
- **메인**: 직접 글 안 씀. 주제만 받아 서브 에이전트 호출·작업 분배.
- **리서처**: 웹에서 최신 팩트 수집, 신뢰 소스만, 출처 URL 첨부. "출처 없는 정보 금지"로 환각 차단. 팩트체크 위주(글 구조는 라이터 담당).
- **라이터**: 리서치 결과 + 스타일/SEO 가이드 읽고 글 작성, 이미지 들어갈 자리에 마커 표시.
- **이미지 메이커**: 이미지 가이드 읽고 HTML/CSS로 디자인→Python Playwright로 캡처→PNG. 템플릿 4종 고정(비교표/단계 다이어그램/핵심 포인트 카드/인용 강조 박스). **자체 검수 루프**(여백·텍스트 넘침·정렬 확인→문제 시 재생성 반복). 마커를 실제 경로로 치환.
- **어셈블러**: 글+이미지 합쳐 최종 산출물(마크다운+HTML 미리보기) 생성.

**왜 나누나 (핵심 원칙):** 한 에이전트가 다 하면 맥락이 겹쳐(리서치+글+이미지 뒤섞임) 앞 내용 놓치고 품질이 들쑥날쑥. 나누면 ① 각 단계 일관성 ② 문제 추적 쉬움(어느 에이전트인지) ③ 수정도 해당 에이전트만.

**가이드 = 에이전트 매뉴얼 (에이전트보다 먼저 제작):** 스타일 가이드(기존 글 첨부→말투/문체 분석, AI냄새 제거), SEO 가이드(플랫폼별 최신 규칙, 업데이트만 하면 결과 반영), 이미지 가이드. → 우리 `context/{brand,audience,voice}.md`가 스타일 가이드에 해당.

**Why:** 단일 흐름(현재 content-draft+threads-publish)보다 역할 분리 팀이 품질·일관성·디버깅·확장성에서 우월. [[staged-ai-workflow-pattern]]의 단계화와 결합됨.

**How to apply:** (아직 미구현 — 분석/방향만) `.claude/agents/`에 marketing-orchestrator + research/copywriter/image-maker/assembler/publisher 서브 에이전트로 매핑. 이미지 메이커는 Phase 2 카드뉴스와 동일 기법(HTML/CSS+Playwright). CLAUDE.md는 **가장 마지막에 짧고 간결하게**(에이전트 역할 위주, 메인은 글 안 씀 명시). 새 세션에서 메인이 CLAUDE.md만 보고 작동하는지 테스트, 여러 세션=여러 콘텐츠 병렬. 마케팅 이점은 [[marketing-advantages-of-agent-team]].
