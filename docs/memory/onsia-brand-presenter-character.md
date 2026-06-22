---
name: onsia-brand-presenter-character
description: 온시아 영상/릴스의 간판 인물(브랜드 프리젠터) = 미드저니로 만든 특정 한국 여성. 핵심은 인물(얼굴) 자체이며 --cref로 재사용해 얼굴 일관성 유지. 보드/플래카드는 중요치 않음
metadata:
  node_type: memory
  type: project
  originSessionId: e6485d66-5e7c-4de6-bde5-68f292d2a765
---

사용자가 2026-06-23 "잘 나왔다"고 채택한 미드저니 인물. **온시아 영상 콘텐츠의 고정 간판 인물(아나운서/프리젠터/모델)** 로 쓴다. [[character-images-via-midjourney]] 규칙의 실제 캐릭터.

**중요: 핵심은 인물(얼굴·분위기)이다. 보드/플래카드는 중요치 않음** — 사용자 명시(2026-06-23). 프롬프트에서 보드는 빼도 됨. 인물 자체를 고정 자산으로 본다.

**외모 고정 요소:** 젊고 세련된 한국 여성, 자신감 있는 미소, 긴 다크브라운 헤어 가운데 가르마, 블랙 블레이저+화이트 셔츠, 자연스러운/우아한 메이크업, 카메라 정면 응시, 포토리얼리스틱.

**참고(원본이 나온 프롬프트 — 보드 포함 버전, 보드는 빼도 됨):**
> "A photorealistic portrait of a young, sophisticated Korean woman with a confident smile. She has long, neat dark brown hair with a middle part. She is wearing a professional black blazer over a white collared shirt. Her makeup is natural and elegant. She is looking directly at the camera ... in a modern, luxurious interior setting, like a show-home living room."

**Why:** 매번 새로 인물 생성하면 얼굴이 흔들림 → 채널 정체성·신뢰도 저하. 한 인물로 통일하면 브랜드 각인.

**How to apply:** 새 영상마다 ①이 캐릭터를 `--cref <이 인물 이미지 URL>`(또는 동일 seed)로 재사용해 같은 얼굴 유지 ②배경/의상만 상황에 맞게 변형(뉴스데스크/모델하우스/거리 등) ③움직임은 Seedance image-to-video. 인물 이미지 URL은 사용자가 호스팅 제공 필요(--cref용). 관련: D:\claude에 사용자가 예전에 만든 "프롬프트 생성기" 도구가 있음 — 재사용 위해 확인 필요.
