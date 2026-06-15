---
name: marketing-advantages-of-agent-team
description: 멀티 에이전트 팀이 부동산 구인구직 SNS 마케팅에 주는 구체적 이점과 우리 스킬로의 매핑
metadata: 
  node_type: memory
  type: project
  originSessionId: 266eccff-647f-48e9-b615-42545c7d3d56
---

[[multi-agent-team-architecture]] 패턴을 우리 SNS 마케팅에 적용했을 때의 이점 분석.

**마케팅 이점:**
1. **일관된 브랜드 톤** — 스타일 가이드(=voice.md)로 AI 냄새 제거. 20~30대에게 진정성 전달(핵심 차별점).
2. **신뢰도·팩트체크** — 리서처 분리로 미래가치 주장에 출처. 허위·과장 방지(우리 절대규칙과 부합).
3. **플랫폼 최적화** — SEO/플랫폼 가이드로 노출↑(스레드/인스타/네이버 블로그 채용 홍보).
4. **이미지 대량·일관 생산** — 템플릿 고정 + 자체검수로 카드뉴스/릴스 썸네일을 균일 품질로 양산.
5. **품질 안정 + 디버깅 용이** — 역할 분리로 문제 추적·부분 수정.
6. **확장성/병렬** — 여러 세션=여러 콘텐츠 동시 → 멀티 플랫폼 대량 운영.
7. **자체 검수 루프** — 사람 개입 최소화하며 품질 유지.

**우리 자산 → 에이전트 매핑:**
- marketing-orchestrator(메인) → 주제 받아 서브 호출
- research → 부동산 시장/뉴스/미래가치 팩트(출처)
- copywriter → 단계형 content-draft(voice/audience 기반) [[staged-ai-workflow-pattern]]
- image-maker → 카드뉴스/썸네일(HTML/CSS+Playwright, Phase 2와 동일)
- assembler → 플랫폼별 산출물(스레드 텍스트, 릴스 캡션+썸네일, 카드뉴스 묶음)
- publisher → threads-publish 등 발행

**Why:** 사용자가 원하는 "에이전트 팀 + 마케팅 장점"을 우리 로드맵(Phase 2 카드뉴스, Phase 3 릴스/틱톡)과 자연스럽게 통합 가능.

**How to apply:** 즉시 코드화하지 않음(사용자 지시: 적용 보류). Phase 2 착수 시 image-maker를 팀의 첫 서브 에이전트로 도입하고, content-draft를 copywriter 에이전트로 승격하는 식으로 점진 전환. 발행 전 사람 승인은 유지([[full-automation-two-tiers]]).
