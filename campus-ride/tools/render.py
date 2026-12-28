"""Offline frame-accurate export of the two original campus rides.
Dependencies: playwright (Chromium) and ffmpeg or imageio-ffmpeg.
Only a short queue of JPEG frames is kept in memory. No frame directory.
"""

import argparse
import base64
from html import escape
from html.parser import HTMLParser
from pathlib import Path
from shutil import which
import subprocess
import tempfile
import time
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
LIB = ROOT / "campus-ride"


class Runtime(HTMLParser):
    def __init__(self):
        super().__init__()
        self.files = []

    def handle_starttag(self, tag, attrs):
        src = dict(attrs).get("src")
        if (
            tag == "script"
            and src
            and Path(src).name
            not in {"release.js", "dashboard.js", "map.js", "journey.js"}
        ):
            self.files.append(src)


def load(folder, temp):
    files = Runtime()
    files.feed((folder / "index.html").read_text("utf8"))
    scripts = files.files + ["../campus-ride/tools/titles.js"]
    page = temp / "export.html"
    page.write_text(
        '<meta charset="utf-8"><base href="'
        + escape(folder.as_uri())
        + '/"><body><script>window.TourData={}</script>'
        + "".join('<script src="' + escape(f) + '"></script>' for f in scripts),
        encoding="utf8",
    )
    return page.as_uri()


def metadata(dest, chapters, start, length):
    cutoff = start + length
    out = [";FFMETADATA1"]
    for i, (label, t) in enumerate(chapters):
        t1 = chapters[i + 1][1] if i + 1 < len(chapters) else cutoff
        begin = round((max(t, start) - start) * 1000)
        end = round((min(t1, cutoff) - start) * 1000)
        if begin >= end:
            continue
        label = "".join(("\\" if c in "\\;#=" else "") + c for c in label)
        out.extend(
            [
                "[CHAPTER]",
                "TIMEBASE=1/1000",
                f"START={begin}",
                f"END={end}",
                f"title={label}",
            ]
        )
    target = dest.with_name("chapters.ffmeta")
    target.write_text("\n".join(out) + "\n", encoding="utf8")
    return target


def encode(args, audio, duration, fps, length, dest, info):
    meta = metadata(dest, info["chapters"], args.start, length)
    ff = args.ffmpeg or which("ffmpeg")
    if not ff:
        import imageio_ffmpeg

        ff = imageio_ffmpeg.get_ffmpeg_exe()
    size = "768:432" if args.preview else "1920:1080"
    vf = f"scale={size}:flags=lanczos:in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p"
    af = f"volume=1.12,atrim=duration={duration},afade=t=in:d=0.48,afade=t=out:st={duration-2.55}:d=2.53,atrim=start={args.start}:duration={length},asetpts=PTS-STARTPTS"
    mode = (
        ["-preset", "veryfast", "-crf", "21"]
        if args.preview
        else [
            "-preset",
            "slow",
            "-b:v",
            "4550k",
            "-maxrate",
            "6450k",
            "-bufsize",
            "9200k",
            "-x264-params",
            "aq-mode=3:aq-strength=0.79:rc-lookahead=65",
        ]
    )
    cmd = [
        ff,
        "-hide_banner",
        "-loglevel",
        "error",
        "-y",
        "-f",
        "image2pipe",
        "-framerate",
        str(fps),
        "-vcodec",
        "mjpeg",
        "-i",
        "pipe:0",
        "-stream_loop",
        "-1",
        "-i",
        str(audio),
        "-f",
        "ffmetadata",
        "-i",
        str(meta),
        "-map_chapters",
        "2",
        "-map",
        "0:v:0",
        "-map",
        "1:a:0",
        "-vcodec",
        "libx264",
        "-threads",
        "8",
        *mode,
        "-vf",
        vf,
        "-g",
        str(fps * 2),
        "-profile:v",
        "high",
        "-level:v",
        "4.1",
        "-colorspace",
        "bt709",
        "-color_trc",
        "bt709",
        "-color_primaries",
        "bt709",
        "-color_range",
        "tv",
        "-c:a",
        "aac",
        "-ar",
        "48000",
        "-b:a",
        "160k",
        "-af",
        af,
        "-t",
        str(length),
        "-metadata",
        "title=" + info["title"],
        "-metadata",
        "artist=Etherealnymph",
        "-metadata",
        "comment=3D campus ride | Map: © OpenStreetMap contributors, https://www.openstreetmap.org/copyright | Mapzen, SRTM data courtesy of the U.S. Geological Survey",
        "-movflags",
        "+faststart",
        str(dest),
    ]
    return subprocess.Popen(cmd, stdin=subprocess.PIPE)


def export(args):
    site = ROOT / args.campus
    audio = args.audio or LIB / "autumn-line.mp3"
    fps = 10 if args.preview else 30
    width = 768 if args.preview else 2560
    quality = 1 if args.preview else 3
    output = args.output.resolve()
    if output.exists() and not args.replace:
        raise SystemExit("File already exists. Use a new path or --replace.")
    if output.suffix.lower() != ".mp4":
        raise SystemExit("Please use an .mp4 output path.")
    if not audio.is_file():
        raise FileNotFoundError(audio)
    with tempfile.TemporaryDirectory(
        dir=output.parent, prefix=".ride-"
    ) as tmp, sync_playwright() as pw:
        temp = Path(tmp)
        b = pw.chromium.launch(
            channel="chromium",
            args=[
                "--enable-gpu",
                "--ignore-gpu-blocklist",
                "--disable-renderer-backgrounding",
                "--disable-background-timer-throttling",
            ],
        )
        p = b.new_page(
            offline=True, viewport={"width": width, "height": width * 9 // 16}
        )
        errors = []
        p.on("pageerror", lambda e: errors.append(str(e)))
        p.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        p.goto(load(site, temp))
        duration = p.evaluate(
            "prepareFilm",
            {"width": width, "height": width * 9 // 16, "quality": quality},
        )
        if (
            not 0 <= args.start < duration
            or args.seconds is not None
            and args.seconds <= 0
        ):
            raise ValueError("Invalid time range")
        length = min(duration - args.start, args.seconds or duration)
        count = round(length * fps)
        dest = temp / "ride.mp4"
        info = p.evaluate(
            '({title: site.title+" · "+site.campus+" "+site.area, chapters:site.chapters.map(a=>a.slice(0,2))})'
        )
        proc = encode(args, audio, duration, fps, length, dest, info)
        start = time.perf_counter()
        try:
            for i in range(0, count, 6):
                batch = p.evaluate("batchFilm", [i, min(6, count - i), fps, args.start])
                if errors:
                    raise RuntimeError(errors[0][:500])
                for data in batch:
                    if not data:
                        raise RuntimeError("Missing frame")
                    proc.stdin.write(base64.b64decode(data))
                if i % 180 == 0:
                    print(
                        f"{site.name}  {i}/{count} frames  {time.perf_counter()-start:.1f}s",
                        flush=True,
                    )
        finally:
            proc.stdin.close()
            code = proc.wait()
            b.close()
        if code:
            raise SystemExit("FFmpeg encoding failed")
        if args.replace:
            dest.replace(output)
        else:
            dest.rename(output)
        print(
            f"{count} frames, {length:.2f}s, {output.stat().st_size/1e6:.2f} MB",
            flush=True,
        )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("campus", choices=["uestc-campus", "zhuhai-no1"])
    parser.add_argument("output", type=Path)
    parser.add_argument(
        "--preview",
        action="store_true",
        help="Render a smaller draft using the same camera path.",
    )
    parser.add_argument("--replace", action="store_true")
    parser.add_argument(
        "--audio",
        type=Path,
        help="Optional audio master. Loops at its original tempo for a full circuit.",
    )
    parser.add_argument("--ffmpeg")
    parser.add_argument("--start", type=float, default=0.0)
    parser.add_argument("--seconds", type=float)
    export(parser.parse_args())
