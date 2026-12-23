import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import ffmpegStatic from "ffmpeg-static";
import { UPLOAD_DIR, newId } from "./db.ts";
import type { MediaKind } from "./types.ts";

const run = promisify(execFile);
const FFMPEG = process.env.FFMPEG_PATH || (ffmpegStatic as unknown as string) || "ffmpeg";

// Short side 512px, long side capped at 1568px: fits Jev's 256-1568px image limits and Claude's.
const FRAME_SCALE = "scale='if(gt(iw,ih),-2,512)':'if(gt(iw,ih),512,-2)',scale='min(iw,1568)':'min(ih,1568)':force_original_aspect_ratio=decrease";

export const MAX_VIDEO_SECONDS = 180;
export const MAX_UPLOAD_BYTES = 200 * 1024 * 1024;
const VIDEO_TYPES: Record<string, string> = { "video/mp4": "mp4", "video/quicktime": "mov", "video/webm": "webm" };
const IMAGE_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };

export function kindFor(mime: string): MediaKind | null {
  if (VIDEO_TYPES[mime]) return "video";
  if (IMAGE_TYPES[mime]) return "image";
  return null;
}

export async function saveUpload(file: File) {
  const kind = kindFor(file.type);
  if (!kind) throw new Error("Please upload an MP4, MOV, or WebM video, or a JPG, PNG, WebP, or GIF image.");
  if (file.size > MAX_UPLOAD_BYTES) throw new Error("That file is over 200 MB. Try a shorter clip.");
  const ext = (VIDEO_TYPES[file.type] ?? IMAGE_TYPES[file.type])!;
  const name = `${newId()}.${ext}`;
  const full = path.join(UPLOAD_DIR, name);
  fs.writeFileSync(full, Buffer.from(await file.arrayBuffer()));
  return { kind, file: name, mime: file.type, fullPath: full };
}

/** One frame for images, or evenly spaced frames for video, as JPEG buffers sized for the grader. */
export async function framesFor(fullPath: string, kind: MediaKind, count = 8): Promise<Buffer[]> {
  if (kind === "none") return [];
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "hn-frames-"));
  try {
    if (kind === "image") {
      await run(FFMPEG, ["-y", "-i", fullPath, "-frames:v", "1", "-vf", FRAME_SCALE, path.join(dir, "f1.jpg")]);
    } else {
      const duration = await videoDuration(fullPath);
      if (duration > MAX_VIDEO_SECONDS) throw new Error("Videos can be up to 3 minutes long for now.");
      const fps = Math.max(count / Math.max(duration, 1), 0.05);
      await run(FFMPEG, [
        "-y", "-i", fullPath,
        "-vf", `fps=${fps.toFixed(4)},${FRAME_SCALE}`,
        "-frames:v", String(count), "-q:v", "4",
        path.join(dir, "f%02d.jpg"),
      ]);
    }
    return fs.readdirSync(dir).filter((f) => f.endsWith(".jpg")).sort().map((f) => fs.readFileSync(path.join(dir, f)));
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

export async function videoDuration(fullPath: string): Promise<number> {
  // ffmpeg prints "Duration: 00:00:12.34" to stderr when given no output.
  try {
    await run(FFMPEG, ["-i", fullPath]);
  } catch (e) {
    const stderr = String((e as { stderr?: string }).stderr ?? "");
    const m = stderr.match(/Duration: (\d+):(\d+):(\d+(?:\.\d+)?)/);
    if (m) return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
  }
  return 30;
}
