---
name: midjourney-prompt-generator-tool
description: 온시아 전용 Midjourney 프롬프트 생성기(완성된 Next.js 앱) = D:\claude\onsia-midjuny. 인물·영상·릴스 프롬프트를 V7 프로 방식으로 생성. 우리 영상/이미지 프롬프트의 기준 도구
metadata: 
  node_type: memory
  type: reference
  originSessionId: e6485d66-5e7c-4de6-bde5-68f292d2a765
---

사용자가 예전에 만든 **완성된 Midjourney 프롬프트 생성기**. 2026-06-23 확인·채택. 우리 SNS/영상 콘텐츠의 **인물·이미지 프롬프트는 이 도구의 방식으로 생성**한다. [[character-images-via-midjourney]] · [[onsia-brand-presenter-character]]와 직결.

**위치:** `D:\claude\onsia-midjuny`
- 명세서: `MIDJOURNEY_PROMPT_GENERATOR_SPEC.md` (v2.0, 2026-02)
- 앱: Next.js 16 + React 19 + TypeScript. 실행 `npm run dev`(turbopack).
- 엔진: `lib/engine/promptEngine.ts` — 한국어 입력 → **10단계** 프로 프롬프트.
- DB: `lib/database/`(cameras·lighting·angles·characters·colorGrading·motions·negativePrompts).
- 콘텐츠 타입 3종: IMAGE / VIDEO / SHORTFORM(릴스 9:16).

**핵심 노하우(이 도구가 강제하는 V7 베스트프랙티스):**
- ❌ `photorealistic, 8k, ultra detailed`는 **V7 junk 키워드 — 쓰지 않는다.** (사용자 예전 예시·이전 내 아나운서 프롬프트의 "8K"는 빼는 게 맞음)
- ✅ 사실감은 **실제 카메라+렌즈**로: 인물=`Canon EOS 5D Mark IV, 85mm f/1.8, shallow depth of field, creamy bokeh`; 환경인물=`Sony A7R IV, 50mm f/2.0`; 거리=`Leica M11, 35mm f/1.4 Summilux`; 실내=`Sony A7 III, 16-35mm f/2.8`; 항공=`DJI Mavic 3`.
- 조명 DB 어휘: `softbox studio lighting`, `natural window light, soft directional illumination`, `bright balanced interior lighting, no harsh shadows`(부동산 실내), `clear daylight exterior, blue sky`(부동산 외부) 등.
- 파라미터: `--ar`(릴스 9:16 / 피드 4:5 / 클로즈업 2:3), `--style raw --v 7`. 일관성 위해 `--chaos`는 빼고 필요시 `--s 100~250`.
- **V7 레퍼런스로 인물 고정:** `--cref <이미지URL>`(캐릭터)·`--sref`(스타일)·`--oref`. → 간판 인물 얼굴 일관성의 핵심.

**잘 나온 방식(2026-06-23 검증):** [고정 인물] 한 문장을 글자 그대로 유지하고 배경·카메라·조명만 상황별로 바꿔 4컷(뉴스데스크/모델하우스/현장리포터/사무실상담) 생성 → 사용자 "정말 잘 나왔다".

**옆 자산:** 같은 폴더 `onbis_ondia.md` = 온시아 AI 파트너 인격 2종(온비스=실무/온디어=기획) — 원래 비전의 "온시아 직원 에이전트"와 연결.

**How to apply:** 인물/이미지 프롬프트가 필요하면 ①이 도구의 카메라·조명 DB 어휘로 작성(junk 키워드 금지) ②간판 인물은 [고정 인물]+`--cref`로 일관성 ③앱을 직접 돌려 한국어로 뽑게 할 수도 있음(`cd D:\claude\onsia-midjuny; npm run dev`). 영상 모션은 별도 Seedance image-to-video.
