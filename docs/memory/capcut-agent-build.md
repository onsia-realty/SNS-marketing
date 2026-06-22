---
name: ""
metadata: 
  node_type: memory
  originSessionId: e6485d66-5e7c-4de6-bde5-68f292d2a765
---

2026-06-23 착수. 유튜브 "캡컷 에이전트" 스펙 기반. ffmpeg 번인([[claude-code-video-editing-automation]]) 대신 **편집 가능한 CapCut 드래프트를 생성**(사용자가 캡컷에서 직접 손봄) → 블러/번인 한계 해소.

**환경(검증됨):**
- 위치: `D:\claude\sns-marketing\capcut-agent\`
- 트랙 C: **Windows AMD64, Python 3.13.5** — pycapcut/faster-whisper/fastapi **3.13에서 정상 설치·동작** 확인.
- 설치됨: `pycapcut`(0.0.3, =pyJianYingDraft 계열), `faster-whisper`, `fastapi`, `uvicorn[standard]`, `python-multipart`, ffmpeg.
- **CapCut 드래프트 폴더**: `%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft` (존재, 기존 프로젝트 다수).
- pycapcut **스킬은 로컬에 없음** → pip lib + 기존 드래프트 직접 분석으로 진행.

**pycapcut API 핵심:**
- `SEC=1_000_000`(마이크로초). `Timerange(start_us, dur_us)`. `trange(start,dur)`.
- `df=DraftFolder(folder)`; `script=df.create_draft(name,W,H,fps,allow_replace=True)`; `mat=VideoMaterial(path)`; `script.add_material(mat)`; `script.add_track(TrackType.video)`; `script.add_segment(VideoSegment(mat,target_timerange=,source_timerange=))`; `script.save()`.
- CapCut 국제판은 **`draft_content.json`** 생성(剪映의 draft_info.json 아님). pycapcut이 알아서 맞춤.
- ⚠️ **함정**: ffprobe format duration이 소재 실제 길이보다 길 수 있음 → **source_timerange를 `mat.duration`(µs)로 clamp** 필수(안 하면 "시간범위 초과" ValueError).

**빌드 적층(스펙):** 1단 silence+점프컷 드래프트 / 2단 FastAPI+정적HTML(드래그앤드롭+SSE) / 3단 whisper transcript+세그먼트 자막 / 4단 filler·NG 컷+transcript 카드 / 5단 프리뷰+보존구간 마킹. **각 단계 = 사용자가 캡컷에서 직접 재생 검증 후 다음.**

**핵심 원칙:** ★전체 대본 먼저 추출→NG/자막 결정(단어단위X) ★ASR은 asyncio.Lock 직렬화(numba 비안전, 동시호출 segfault) ★ASR 캐시는 content hash ★검증=사용자 캡컷 재생.

**진행 상태(2026-06-23):** ✅ 1단 코드 `stage1_silence_cut.py` 완성, 2.mp4로 드래프트 생성 성공(무음 2구간 제거). → **사용자 캡컷 열기 검증 대기 중.** 다음=2단 웹 UI. 디자인 톤: 다크 #0a0a0a, 그린 #22c55e 1색 액센트, 모노(Linear/Vercel풍), 그라데이션·큰✓ 금지.
