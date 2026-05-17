// engine.jsx — Real file handling + FFmpeg.wasm export
// This module turns the prototype into a real working video editor.

const { useState, useEffect, useRef, useCallback } = React;

// ─────────────────────────────────────────────────────────────────────────────
// File reading + thumbnail extraction
// ─────────────────────────────────────────────────────────────────────────────

function fileKind(file) {
  const t = file.type || '';
  const n = file.name.toLowerCase();
  if (t.startsWith('video/') || /\.(mp4|mov|avi|mkv|webm)$/.test(n)) return 'video';
  if (t.startsWith('audio/') || /\.(mp3|wav|ogg|m4a|aac)$/.test(n)) return 'audio';
  if (t.startsWith('image/') || /\.(jpg|jpeg|png|gif|webp)$/.test(n)) return 'image';
  return 'unknown';
}

function fmtBytes(b) {
  if (b < 1024) return b + ' B';
  if (b < 1024*1024) return (b/1024).toFixed(0) + ' KB';
  if (b < 1024*1024*1024) return (b/1024/1024).toFixed(1) + ' MB';
  return (b/1024/1024/1024).toFixed(2) + ' GB';
}

function fmtTime(s) {
  if (!isFinite(s)) return '00:00';
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m.toString().padStart(2,'0')}:${sec.toString().padStart(2,'0')}`;
}

function fmtTC(s) {
  if (!isFinite(s)) s = 0;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  const f = Math.floor((s % 1) * 30);
  return `${h.toString().padStart(2,'0')}:${m.toString().padStart(2,'0')}:${sec.toString().padStart(2,'0')}:${f.toString().padStart(2,'0')}`;
}

// Extract a thumbnail from a video at a given time
async function extractVideoThumbnail(file, atTime = 0.5) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.crossOrigin = 'anonymous';
    video.src = url;

    const cleanup = () => { try { URL.revokeObjectURL(url); } catch {} };

    video.addEventListener('loadedmetadata', () => {
      const seekTo = Math.min(atTime, Math.max(0.1, video.duration * 0.1));
      video.currentTime = seekTo;
    }, { once: true });

    video.addEventListener('seeked', () => {
      try {
        const canvas = document.createElement('canvas');
        const w = 320;
        const h = Math.round(w * (video.videoHeight / video.videoWidth || 9/16));
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(video, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.7);
        resolve({
          thumb: dataUrl,
          duration: video.duration,
          width: video.videoWidth,
          height: video.videoHeight,
        });
      } catch (e) { reject(e); }
      finally { cleanup(); }
    }, { once: true });

    video.addEventListener('error', (e) => {
      cleanup();
      reject(new Error('Không đọc được file video'));
    }, { once: true });
  });
}

async function extractImageMeta(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const w = 320;
      const h = Math.round(w * (img.height / img.width));
      canvas.width = w; canvas.height = h;
      canvas.getContext('2d').drawImage(img, 0, 0, w, h);
      const thumb = canvas.toDataURL('image/jpeg', 0.7);
      URL.revokeObjectURL(url);
      resolve({ thumb, duration: 3.0, width: img.naturalWidth, height: img.naturalHeight });
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Không đọc được ảnh')); };
    img.src = url;
  });
}

async function extractAudioMeta(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();
    audio.src = url;
    audio.addEventListener('loadedmetadata', () => {
      URL.revokeObjectURL(url);
      resolve({ thumb: null, duration: audio.duration, width: 0, height: 0 });
    });
    audio.addEventListener('error', () => { URL.revokeObjectURL(url); reject(new Error('Không đọc được audio')); });
  });
}

async function processFile(file) {
  const kind = fileKind(file);
  let meta = { thumb: null, duration: 0, width: 0, height: 0 };
  try {
    if (kind === 'video') meta = await extractVideoThumbnail(file);
    else if (kind === 'image') meta = await extractImageMeta(file);
    else if (kind === 'audio') meta = await extractAudioMeta(file);
  } catch (e) {
    console.warn('Lỗi đọc file:', file.name, e);
  }
  return {
    id: 'm_' + Math.random().toString(36).slice(2, 9),
    kind,
    file,
    name: file.name,
    size: file.size,
    url: URL.createObjectURL(file),
    thumb: meta.thumb,
    duration: meta.duration || 3.0,
    width: meta.width,
    height: meta.height,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// FFmpeg.wasm — real video export
// ─────────────────────────────────────────────────────────────────────────────

let ffmpegInstance = null;
let ffmpegLoading = null;

async function loadFFmpeg(onLog) {
  if (ffmpegInstance) return ffmpegInstance;
  if (ffmpegLoading) return ffmpegLoading;

  ffmpegLoading = (async () => {
    // Dynamically import FFmpeg.wasm from CDN
    const FFmpegMod = await import('https://esm.sh/@ffmpeg/ffmpeg@0.12.10');
    const UtilMod   = await import('https://esm.sh/@ffmpeg/util@0.12.1');

    const ffmpeg = new FFmpegMod.FFmpeg();
    ffmpeg.on('log', ({ message }) => { onLog && onLog(message); });

    const baseURL = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd';
    await ffmpeg.load({
      coreURL:    await UtilMod.toBlobURL(`${baseURL}/ffmpeg-core.js`, 'text/javascript'),
      wasmURL:    await UtilMod.toBlobURL(`${baseURL}/ffmpeg-core.wasm`, 'application/wasm'),
    });

    ffmpegInstance = { ffmpeg, util: UtilMod };
    return ffmpegInstance;
  })();

  return ffmpegLoading;
}

// Build FFmpeg filter for a color filter preset
function filterToFFmpegArg(filterId) {
  switch (filterId) {
    case 'cinematic': return 'eq=contrast=1.18:saturation=0.92:brightness=0.02,colorbalance=rs=.1:bs=-.1';
    case 'vintage':   return 'curves=preset=vintage,eq=saturation=0.85:contrast=0.95';
    case 'cool':      return 'colorbalance=bs=.15:rs=-.1,eq=saturation=0.9:brightness=-0.05';
    case 'warm':      return 'colorbalance=rs=.15:bs=-.1,eq=saturation=1.05:brightness=0.05';
    case 'bw':        return 'hue=s=0,eq=contrast=1.1';
    default: return null;
  }
}

// Export pipeline:
// 1) For each clip: ffmpeg cut + apply filter + scale + (optional) text overlay
// 2) Concat all segments via concat demuxer
// 3) Mux with audio track if present
async function exportVideo({
  clips,           // [{file, trimStart, trimEnd, filter, textOverlays}]
  audioFile,       // File | null
  resolution,      // {w, h}
  fps,             // 24/30
  onProgress,      // (pct, stage) => void
  onLog,
}) {
  const { ffmpeg } = await loadFFmpeg(onLog);
  const { fetchFile } = await import('https://esm.sh/@ffmpeg/util@0.12.1');

  onProgress(2, 'Đang chuẩn bị file...');

  const segmentPaths = [];
  const total = clips.length;

  for (let i = 0; i < total; i++) {
    const c = clips[i];
    const inputName = `in_${i}.${c.file.name.split('.').pop() || 'mp4'}`;
    const outName = `seg_${i}.mp4`;

    await ffmpeg.writeFile(inputName, await fetchFile(c.file));

    // Build filter chain
    let vFilters = [`scale=${resolution.w}:${resolution.h}:force_original_aspect_ratio=decrease`,
                    `pad=${resolution.w}:${resolution.h}:(ow-iw)/2:(oh-ih)/2:black`];
    const f = filterToFFmpegArg(c.filter);
    if (f) vFilters.push(f);

    // Text overlay support — main title only for simplicity
    if (c.textOverlays && c.textOverlays.length > 0) {
      for (const t of c.textOverlays) {
        // Escape text for FFmpeg
        const txt = (t.text || '').replace(/[':\\]/g, m => '\\' + m);
        const fontsize = t.size || 48;
        const x = t.x || '(w-text_w)/2';
        const y = t.y || 'h-th-60';
        vFilters.push(`drawtext=text='${txt}':fontsize=${fontsize}:fontcolor=white:x=${x}:y=${y}:borderw=2:bordercolor=black`);
      }
    }

    const args = [
      '-ss', String(c.trimStart || 0),
      '-i', inputName,
      '-t', String((c.trimEnd || c.duration) - (c.trimStart || 0)),
      '-vf', vFilters.join(','),
      '-r', String(fps),
      '-c:v', 'libx264',
      '-preset', 'ultrafast',
      '-crf', '23',
      '-pix_fmt', 'yuv420p',
      '-an',  // strip audio per segment
      outName,
    ];

    await ffmpeg.exec(args);
    segmentPaths.push(outName);

    onProgress(Math.round(((i + 1) / total) * 70), `Đang xử lý clip ${i+1}/${total}...`);

    // Cleanup input
    try { await ffmpeg.deleteFile(inputName); } catch {}
  }

  // Build concat list
  onProgress(75, 'Đang ghép các clip...');
  const concatList = segmentPaths.map(p => `file '${p}'`).join('\n');
  await ffmpeg.writeFile('concat.txt', new TextEncoder().encode(concatList));

  const hasAudio = !!audioFile;
  let concatArgs;
  if (hasAudio) {
    await ffmpeg.writeFile('music.bin', await fetchFile(audioFile));
    concatArgs = [
      '-f', 'concat', '-safe', '0', '-i', 'concat.txt',
      '-i', 'music.bin',
      '-c:v', 'copy',
      '-c:a', 'aac', '-b:a', '192k',
      '-shortest',
      'output.mp4'
    ];
  } else {
    concatArgs = [
      '-f', 'concat', '-safe', '0', '-i', 'concat.txt',
      '-c', 'copy',
      'output.mp4'
    ];
  }

  await ffmpeg.exec(concatArgs);
  onProgress(95, 'Đang đóng gói MP4...');

  const data = await ffmpeg.readFile('output.mp4');
  const blob = new Blob([data.buffer], { type: 'video/mp4' });

  // Cleanup
  for (const p of segmentPaths) { try { await ffmpeg.deleteFile(p); } catch {} }
  try { await ffmpeg.deleteFile('concat.txt'); } catch {}
  try { await ffmpeg.deleteFile('output.mp4'); } catch {}
  if (hasAudio) { try { await ffmpeg.deleteFile('music.bin'); } catch {} }

  onProgress(100, 'Hoàn tất!');
  return blob;
}

// Trigger browser download
function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 100);
}

Object.assign(window, {
  fileKind, fmtBytes, fmtTime, fmtTC,
  processFile, extractVideoThumbnail,
  loadFFmpeg, exportVideo, downloadBlob,
  filterToFFmpegArg,
});
