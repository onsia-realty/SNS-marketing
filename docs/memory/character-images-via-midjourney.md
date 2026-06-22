---
name: character-images-via-midjourney
description: 영상/콘텐츠의 인물(캐릭터) 이미지는 Seedance 텍스트-투-비디오가 아니라 Midjourney 프롬프트로 먼저 생성한다. 이후 그 이미지를 image-to-video로 영상화하는 흐름
metadata: 
  node_type: memory
  type: feedback
  originSessionId: e6485d66-5e7c-4de6-bde5-68f292d2a765
---

사용자 지시(2026-06-23): **"인물 이미지는 미드저니 프롬프트로 만들어줘."**

즉 영상 제작 파이프라인에서 **사람/캐릭터가 등장하는 장면은 인물 스틸을 Midjourney 프롬프트로 먼저 뽑고**, 그 이미지를 Seedance **image-to-video**로 움직이게 한다. Seedance 순수 text-to-video로 인물을 바로 생성하지 않는다(인물 일관성·퀄리티 때문).

**역할 분담:**
- **Midjourney 프롬프트** ← 인물/캐릭터 스틸(아나운서, 미니드라마 배우, 모델하우스 인물 등). 일관된 외모·표정·의상.
- **Seedance 프롬프트** ← 모션/카메라/연출(그 인물 이미지를 image-to-video로 애니메이션, 또는 인물 없는 배경·연출컷).

**Why:** image-to-video가 인물 일관성과 디테일을 훨씬 잘 유지함. text-to-video로 매번 인물을 새로 뽑으면 얼굴·복장이 흔들림. 관련 영상 sub-project = [[ai-automation-reference-videos]] 흐름의 영상(C) 갈래.

**How to apply:** 영상 콘텐츠 프롬프트를 만들 때, 인물 등장 장면은 ①Midjourney 인물 프롬프트 ②Seedance image-to-video 모션 프롬프트 **2종 세트**로 제시한다. 인물 없는 컷은 Seedance 단독. 인물 외모를 고정하려면 Midjourney 시드/캐릭터 레퍼런스를 재사용.
