# -*- coding: utf-8 -*-
"""
캡컷 에이전트 — 1단: silence_detect + build_draft (점프컷 캡컷 드래프트)
입력 mp4/mov → 무음 구간 제거한 점프컷 → CapCut 드래프트 생성 (캡컷에서 직접 검증)
Windows / Track C.
"""
import os, re, sys, json, subprocess

import pycapcut as cc
from pycapcut import DraftFolder, ScriptFile, VideoMaterial, VideoSegment, Timerange, TrackType

SEC = cc.SEC  # 1_000_000 (microseconds)

def capcut_draft_dir():
    base = os.environ.get("LOCALAPPDATA", "")
    d = os.path.join(base, "CapCut", "User Data", "Projects", "com.lveditor.draft")
    if not os.path.isdir(d):
        raise SystemExit(f"CapCut 드래프트 폴더를 찾을 수 없음: {d}\nCapCut 설치 후 1회 실행하세요.")
    return d

def probe(path):
    out = subprocess.run(
        ["ffprobe","-v","error","-select_streams","v:0",
         "-show_entries","stream=width,height,r_frame_rate",
         "-show_entries","format=duration","-of","json", path],
        capture_output=True, text=True, encoding="utf-8", errors="replace").stdout
    j = json.loads(out)
    st = j["streams"][0]
    num, den = (st["r_frame_rate"].split("/") + ["1"])[:2]
    fps = round(float(num) / float(den)) or 30
    return int(st["width"]), int(st["height"]), float(j["format"]["duration"]), fps

def detect_silence(path, noise_db=-30, min_sil=0.4):
    """ffmpeg silencedetect → 무음 구간 리스트 [(start,end)] """
    r = subprocess.run(
        ["ffmpeg","-i",path,"-af",f"silencedetect=noise={noise_db}dB:d={min_sil}","-f","null","-"],
        capture_output=True, text=True, encoding="utf-8", errors="replace")
    log = r.stderr
    starts = [float(m) for m in re.findall(r"silence_start:\s*([0-9.]+)", log)]
    ends   = [float(m) for m in re.findall(r"silence_end:\s*([0-9.]+)", log)]
    return list(zip(starts, ends))

def speaking_segments(duration, silences, pad=0.05, min_keep=0.20):
    """무음을 뒤집어 말하는(보존) 구간 산출, 약간의 패딩 포함"""
    segs, cur = [], 0.0
    for s, e in silences:
        seg_end = max(cur, s + pad)        # 무음 시작 직전까지 보존(패딩)
        if seg_end - cur >= min_keep:
            segs.append((cur, min(seg_end, duration)))
        cur = max(cur, e - pad)            # 무음 끝에서 약간 앞부터 재개
    if duration - cur >= min_keep:
        segs.append((cur, duration))
    if not segs:                           # 무음이 전혀 없으면 전체 1구간(패스스루)
        segs = [(0.0, duration)]
    return segs

def build(input_path, draft_name=None):
    W, H, dur, fps = probe(input_path)
    sil = detect_silence(input_path)
    name = draft_name or ("자동컷_" + os.path.splitext(os.path.basename(input_path))[0])

    df = DraftFolder(capcut_draft_dir())
    script = df.create_draft(name, W, H, fps=fps, allow_replace=True)
    mat = VideoMaterial(input_path)
    script.add_material(mat)
    script.add_track(TrackType.video)

    mat_us = mat.duration                       # 소재 실제 길이(마이크로초) = 진짜 상한
    segs = speaking_segments(mat_us / SEC, sil)  # 소재 길이로 구간 산출
    kept_us, cur_us = 0, 0
    for s, e in segs:
        s_us = max(0, int(s * SEC))
        e_us = min(int(e * SEC), mat_us)        # 소재 길이로 clamp
        if e_us - s_us < int(0.20 * SEC):
            continue
        d_us = e_us - s_us
        script.add_segment(VideoSegment(
            mat,
            target_timerange=Timerange(cur_us, d_us),
            source_timerange=Timerange(s_us, d_us),
        ))
        cur_us += d_us
        kept_us += d_us
    script.save()

    print(f"[입력] {os.path.basename(input_path)}  {W}x{H} {fps}fps  {mat_us/SEC:.1f}s")
    print(f"[무음] {len(sil)}구간 제거  →  보존 {len(segs)}구간, {kept_us/SEC:.1f}s (원본 {mat_us/SEC:.1f}s)")
    print(f"[드래프트] '{name}' 생성 완료")
    print(f"→ CapCut 실행 → 드래프트 목록에서 '{name}' 열어 재생 검증")

if __name__ == "__main__":
    if len(sys.argv) < 2:
        print("사용법: python stage1_silence_cut.py <영상.mp4> [드래프트이름]"); sys.exit(1)
    build(sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
