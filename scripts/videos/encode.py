#!/usr/bin/env python3
"""Turn the school's source films into web versions: cuts, 720p (+1080p for the two flagship films), AAC audio at a
consistent loudness, moov atom first so playback starts before the download ends.

    python3 -I scripts/videos/encode.py <source-dir> <out-dir>

Cuts remove every shot that shows a former partner's branding and nothing else.
Upload the results with scripts/videos/upload.sh; the catalogue the site reads is src/content/videos.ts.
"""
import json
import subprocess
import sys
from pathlib import Path

# slug: (source file, kept ranges in seconds — None means to the end, renditions)
FILMS = {
    "a-day-at-st-hughs": ("SH commercial fix.mp4", [(3.93, None)], (720, 1080)),
    "campus-tour": ("Campus tour.mp4", [(6.17, 56.03), (56.33, None)], (720, 1080)),
    "orientation-day-highlights": ("Highlight.mp4", [(0.533, None)], (720,)),
    "meet-the-teacher-don-mckay": ("Meet the teacher ep 1.mp4", [(0, 17.95), (20.53, None)], (720,)),
    "meet-the-teacher-global-studies": ("Toulany.mp4", [(0, None)], (720,)),
    "ncuk-new-zealand-application-day": ("ncuk final new zealand.mp4", [(0, 17.47), (20.0, None)], (720,)),
    "ncuk-foundation-year-lao": ("NCUK lao sub.mp4", [(0, None)], (720,)),
    "ncuk-foundation-year-english": ("NCUK lao.mp4", [(0, None)], (720,)),
    "uk-trade-envoy-visit": ("Warmly Welcome.mp4", [(0, 16.54), (18.76, 68.22), (75.0, 78.14), (82.58, None)], (720,)),
}
RATE = {720: ("2200k", "4400k", 23), 1080: ("4500k", "9000k", 22)}


def duration(path: Path) -> float:
    out = subprocess.run(["ffmpeg", "-hide_banner", "-i", str(path)], capture_output=True, text=True).stderr
    h, m, s = out.split("Duration: ")[1].split(",")[0].split(":")
    return int(h) * 3600 + int(m) * 60 + float(s)


def graph(ranges, height):
    parts, labels = [], []
    for i, (a, b) in enumerate(ranges):
        end = f":end={b}" if b is not None else ""
        parts.append(f"[0:v]trim=start={a}{end},setpts=PTS-STARTPTS[v{i}]")
        # A short fade at every join so a cut never clicks.
        parts.append(f"[0:a]atrim=start={a}{end},asetpts=PTS-STARTPTS,afade=t=in:d=0.25[a{i}]")
        labels.append(f"[v{i}][a{i}]")
    parts.append(f"{''.join(labels)}concat=n={len(ranges)}:v=1:a=1[vc][ac]")
    parts.append(f"[vc]fps=30,scale=-2:{height}:flags=lanczos,format=yuv420p[v]")
    parts.append("[ac]loudnorm=I=-16:TP=-1.5:LRA=11,aresample=48000[a]")
    return ";".join(parts)


def main(src: Path, out: Path):
    out.mkdir(parents=True, exist_ok=True)
    manifest = {}
    for slug, (name, ranges, heights) in FILMS.items():
        for h in heights:
            dest = out / f"{slug}-{h}p.mp4"
            if not dest.exists():
                maxrate, bufsize, crf = RATE[h]
                cmd = ["ffmpeg", "-v", "error", "-y", "-i", str(src / name), "-filter_complex", graph(ranges, h),
                       "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-preset", "slow", "-profile:v", "high",
                       "-crf", str(crf), "-maxrate", maxrate, "-bufsize", bufsize, "-g", "60",
                       "-c:a", "aac", "-b:a", "128k", "-ac", "2", "-movflags", "+faststart", str(dest)]
                print(f"encoding {dest.name}", flush=True)
                subprocess.run(cmd, check=True)
            manifest[f"{slug}-{h}p"] = {"seconds": round(duration(dest), 1), "bytes": dest.stat().st_size}
        print(f"done {slug}", flush=True)
    (out / "manifest.json").write_text(json.dumps(manifest, indent=2))


if __name__ == "__main__":
    main(Path(sys.argv[1]), Path(sys.argv[2]))
