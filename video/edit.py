# -*- coding: utf-8 -*-
# 야목역 서희스타힐스 그랜드힐 — 9:16 릴스 합본 편집 (FFmpeg)
import subprocess, shutil, os, sys

ROOT = r"D:\claude\sns-marketing"
VID  = os.path.join(ROOT, "video")
WORK = os.path.join(VID, "work"); os.makedirs(WORK, exist_ok=True)
OUT  = os.path.join(VID, "output"); os.makedirs(OUT, exist_ok=True)

# 폰트 준비 (맑은 고딕 Bold), 경로 escape 회피 위해 작업폴더로 복사
font_src = r"C:\Windows\Fonts\malgunbd.ttf"
if not os.path.exists(font_src):
    font_src = r"C:\Windows\Fonts\malgun.ttf"
shutil.copy(font_src, os.path.join(WORK, "font.ttf"))
FONT = "font.ttf"

def wf(name, text):
    with open(os.path.join(WORK, name), "w", encoding="utf-8") as f:
        f.write(text)
    return name

def dt(tf, t0, t1, size=58, y="h-400", color="white", box=True):
    b = "box=1:boxcolor=black@0.40:boxborderw=22:" if box else ""
    return (f"drawtext=fontfile={FONT}:textfile={tf}:fontcolor={color}:fontsize={size}:"
            f"borderw=5:bordercolor=black@0.9:{b}x=(w-text_w)/2:y={y}:"
            f"enable='between(t,{t0},{t1})'")

# 자막 텍스트 파일
wf("c1.txt", "십 년 전, 여긴 허허벌판이었습니다")
wf("c2cap.txt", "KTX · GTX 예정")
wf("c2.txt", "야목역 인근엔 KTX와 GTX가 예정돼 있죠")
wf("c3.txt", "이제, 이곳에 새 아파트가 들어섭니다")
wf("c3cap.txt", "야목역 도보 역세권 · 계약금 5%")
wf("c4a.txt", "화성 아파트의 새로운 시작")
wf("c4brand.txt", "야목역 서희스타힐스 그랜드힐")
wf("c4sub.txt", "998세대 · 2029년 입주 예정")

GOLD = "0xF7D08A"

# 클립별 설정: (입력, 세로여부, 길이, 페이드인, 페이드아웃, [자막필터])
clips = [
    dict(src="1.mp4", vert=True,  dur=10.10, fin=True,  fout=False,
         subs=[dt("c1.txt", 5.3, 10.1)]),
    dict(src="2.mp4", vert=False, dur=15.07, fin=False, fout=False,
         subs=[dt("c2cap.txt", 2.0, 8.8, size=46, y="h-300"),
               dt("c2.txt", 9.2, 15.0, size=50)]),
    dict(src="3.mp4", vert=False, dur=10.10, fin=False, fout=False,
         subs=[dt("c3.txt", 0.8, 5.8),
               dt("c3cap.txt", 6.0, 10.1, size=46, y="h-300")]),
    dict(src="4.mp4", vert=False, dur=10.10, fin=False, fout=True,
         subs=[dt("c4a.txt", 1.5, 5.3),
               dt("c4brand.txt", 5.6, 10.1, size=64, y="h*0.40", color=GOLD),
               dt("c4sub.txt", 6.1, 10.1, size=42, y="h*0.40+120")]),
]

def build(i, c):
    out = f"n{i}.mp4"
    pre = []
    if c["vert"]:
        pre.append("[0:v]scale=1080:1920:force_original_aspect_ratio=decrease,"
                   "pad=1080:1920:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=30[v0]")
    else:
        pre.append("[0:v]split=2[bg][fg];"
                   "[bg]scale=1080:1920:force_original_aspect_ratio=increase,"
                   "crop=1080:1920,boxblur=22:6,setsar=1[bg2];"
                   "[fg]scale=1080:-2,setsar=1[fg2];"
                   "[bg2][fg2]overlay=(W-w)/2:(H-h)/2,fps=30[v0]")
    chain = "[v0]" + ",".join(c["subs"])
    # 페이드
    fades = []
    if c["fin"]:  fades.append("fade=t=in:st=0:d=0.5")
    if c["fout"]: fades.append(f"fade=t=out:st={c['dur']-0.8:.2f}:d=0.8")
    if fades:
        chain += "," + ",".join(fades)
    chain += "[v]"
    fc = ";".join(pre) + ";" + chain
    cmd = ["ffmpeg","-y","-i", os.path.join(ROOT, c["src"]), "-filter_complex", fc,
           "-map","[v]","-map","0:a?","-c:v","libx264","-preset","medium",
           "-crf","20","-pix_fmt","yuv420p","-r","30",
           "-c:a","aac","-ar","44100","-ac","2","-movflags","+faststart", out]
    print(f"--- 클립 {i} 정규화+자막 ---")
    r = subprocess.run(cmd, cwd=WORK, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode != 0:
        print(r.stderr[-2000:]); sys.exit(1)
    return out

norm = [build(i+1, c) for i, c in enumerate(clips)]

# concat
with open(os.path.join(WORK,"list.txt"),"w",encoding="utf-8") as f:
    for n in norm: f.write(f"file '{n}'\n")
final = os.path.join(OUT, "야목역_서희스타힐스_릴스.mp4")
r = subprocess.run(["ffmpeg","-y","-f","concat","-safe","0","-i","list.txt",
                    "-c","copy","-movflags","+faststart", final],
                   cwd=WORK, capture_output=True, text=True, encoding="utf-8", errors="replace")
if r.returncode != 0:
    print(r.stderr[-2000:]); sys.exit(1)
print("DONE:", final)
