---
name: claude-code-video-editing-automation
description: "Claude Code로 영상 편집 자동화(무음컷·한국어 자막 번인·효과음·이미지·애니메이션)를 FFmpeg+Whisper로 처리. 우리 릴스 파이프라인의 마지막 편집/후반 자동화 조각. 유튜브(FSCqkB6WHHc, 데키랩) watch 학습"
metadata: 
  node_type: memory
  type: reference
  originSessionId: e6485d66-5e7c-4de6-bde5-68f292d2a765
---

2026-06-23 watch 학습(YouTube FSCqkB6WHHc, "10분 안에 배우는 AI 영상 편집 자동화", 데키랩). 프리미어/캡컷 없이 **Claude Code가 직접 영상 편집을 자동화**. 우리 영상 파이프라인의 **후반(편집) 자동화 레이어** = Seedance 클립을 받아 최종 릴스로 마감.

**핵심 도구(Claude Code가 스크립트 생성·실행):**
- **Whisper**(음성인식) → 말한 내용을 자막으로. 모델: small(빠름·부정확)→medium(권장, 충분)→large(느림·정확).
- **FFmpeg** → 컷/병합/자막 번인/이미지·사운드 오버레이/애니메이션. (Python make_video.py·render_audio.py·run.sh 형태로 Claude가 작성)

**자동화 기능(우리에게 필요한 것 = 거의 전부):**
1. **무음 구간 자동 컷**: input/ 폴더에 영상 넣으면 무음 자동 삭제 + 파일명 순서대로 병합 → output/. (속도감 있는 컷편집)
2. **한국어 자막 자동 번인**: Whisper로 받아 영상에 직접 새김(별도 SRT도 가능). → ⚠️ **Seedance가 화면 한국어 글자를 못 넣는 문제를 이걸로 해결**(자막은 FFmpeg 번인).
3. **자막 커스터마이즈**: 위치(중앙 -20pt), 한 줄 글자수(~12자로 끊기), 폰트 파일 지정(예: G마켓 산스 → assets 폴더), 핵심 문구 색 강조(주황).
4. **효과음·이미지 자동 삽입**: assets에 사운드/이미지 넣고 → 시작 "두둥", 화면 전환음, **SRT 자막을 읽어 적절한 타이밍에 이미지 자동 배치**.
5. **애니메이션**: 이미지 등장/사라짐(줌인/줌아웃 페이드), 텍스트 등장 줌/바운스.
6. **재사용 프리셋**: 한 번 세팅 후 input/에 영상 넣고 "영상 제작해줘"만 → 미리 정한 포맷대로 자동 생성. = 브랜드 일관성(온시아 두둥/폰트/색 = 브랜드 키트).

**설정 팁:** 권한 일일이 묻기 귀찮으면 **오토 모드** on. OS·설치 프로그램에 따라 진행 방향 다를 수 있음.

**우리 파이프라인 연결(전체 그림):**
Midjourney 인물([[onsia-brand-presenter-character]], [[midjourney-prompt-generator-tool]]) → Seedance 2.0 영상+음성([[seedance-2.0-prompt-format]]) → **이 편집 자동화(자막 번인·효과음·이미지·전환·애니메이션)로 최종 릴스 마감** → Threads 발행([[threads-publishing-endpoint]]).

**How to apply:** 우리 프로젝트에 `reels-edit`(가칭) 스킬로 구성 가능 — Claude Code가 input/(Seedance 클립)→output/(완성 릴스). 온시아 브랜드 키트(폰트·시작음·강조색)를 assets로 고정해 매번 일관된 릴스 양산. Whisper medium + FFmpeg, 오토 모드. 발행 전 사람 검토 유지(HARD RULE #1).
