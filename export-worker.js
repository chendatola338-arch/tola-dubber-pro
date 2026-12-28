// TOLA Dubber PRO — Dedicated Web Worker for Zero-Reencode MP4 Export
// Runs streaming audio mixing (Khmer voice + Smart BGM ducking), 192kbps Stereo AAC encoding,
// and direct lossless video stream copy (no VideoEncoder) off the main UI thread.

let _mbPromise = null;
function loadMediabunny() {
  if (_mbPromise) return _mbPromise;
  _mbPromise = (async () => {
    const urls = [
      'https://cdn.jsdelivr.net/npm/mediabunny@1.65.0/+esm',
      'https://cdn.jsdelivr.net/npm/mediabunny/+esm',
      'https://esm.sh/mediabunny@1.65.0'
    ];
    for (const u of urls) {
      try { return await import(u); } catch (_) {}
    }
    _mbPromise = null;
    throw new Error('Could not load Mediabunny remux library.');
  })();
  return _mbPromise;
}

let _ffCorePromise = null;
async function loadFFmpegCore() {
  if (_ffCorePromise) return _ffCorePromise;
  _ffCorePromise = (async () => {
    const mod = await import('https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/esm/ffmpeg-core.js');
    const createFFmpegCore = mod.default || mod;
    return await createFFmpegCore({
      locateFile: (path) => {
        if (path.endsWith('.wasm')) {
          return 'https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.6/dist/esm/ffmpeg-core.wasm';
        }
        return path;
      }
    });
  })();
  return _ffCorePromise;
}

function postProgress(pct, msg) {
  self.postMessage({ type: 'progress', pct, msg });
}

function postLog(msg, kind) {
  self.postMessage({ type: 'log', msg, kind: kind || '' });
}

function createPagedTarget(m, mime) {
  const BLOCK = 2 * 1024 * 1024;
  const blocks = [];
  let totalSize = 0;
  const writeAt = (data, pos) => {
    let off = 0;
    const len = data.byteLength;
    while (off < len) {
      const p = pos + off;
      const bi = Math.floor(p / BLOCK);
      while (blocks.length <= bi) blocks.push(new Uint8Array(BLOCK));
      const inOff = p - bi * BLOCK;
      const n = Math.min(len - off, BLOCK - inOff);
      blocks[bi].set(data.subarray(off, off + n), inOff);
      off += n;
    }
    if (pos + len > totalSize) totalSize = pos + len;
  };
  const writable = new WritableStream({
    write(chunk) {
      if (chunk && chunk.type === 'write' && chunk.data) {
        writeAt(chunk.data instanceof Uint8Array ? chunk.data : new Uint8Array(chunk.data), chunk.position || 0);
      }
    }
  });
  return {
    target: new m.StreamTarget(writable),
    toBlob() {
      if (!totalSize) return new Blob([], { type: mime });
      const lastIdx = Math.floor((totalSize - 1) / BLOCK);
      const rem = totalSize - lastIdx * BLOCK;
      // Convert 2MB blocks incrementally and null each slot so WebKit never holds 2x full-video buffers
      const partBlobs = [];
      for (let i = 0; i <= lastIdx; i++) {
        const chunk = (i === lastIdx) ? blocks[i].subarray(0, rem) : blocks[i];
        partBlobs.push(new Blob([chunk]));
        blocks[i] = null;
      }
      blocks.length = 0;
      return new Blob(partBlobs, { type: mime });
    }
  };
}

function makeDuckLookup(windows, vGain) {
  let wi = 0;
  return (t) => {
    if (!windows || !windows.length) return vGain;
    while (wi < windows.length && t > windows[wi].end + 0.18) wi++;
    if (wi >= windows.length) return vGain;
    const win = windows[wi];
    if (t < win.start - 0.08) return vGain;
    if (t < win.start) return vGain * ((win.start - t) / 0.08);
    if (t <= win.end) return 0;
    return vGain * ((t - win.end) / 0.18);
  };
}

function buildStereoBaseFromVoice(voicePcm, voiceSr, totalDur, targetSr) {
  const len = Math.max(1, Math.ceil(totalDur * targetSr));
  const c0 = new Float32Array(len);
  const c1 = new Float32Array(len);
  if (voicePcm && voicePcm.length) {
    if (voiceSr === targetSr) {
      const n = Math.min(len, voicePcm.length);
      c0.set(voicePcm.subarray(0, n));
      c1.set(voicePcm.subarray(0, n));
    } else {
      const ratio = voiceSr / targetSr;
      const n = Math.min(len, Math.ceil(voicePcm.length / ratio));
      for (let i = 0; i < n; i++) {
        const pos = i * ratio;
        const idx = pos | 0;
        const frac = pos - idx;
        const s0 = voicePcm[idx] || 0;
        const s1 = idx + 1 < voicePcm.length ? voicePcm[idx + 1] : s0;
        const val = s0 + (s1 - s0) * frac;
        c0[i] = val;
        c1[i] = val;
      }
    }
  }
  return { c0, c1, len, sr: targetSr };
}

function mixChunkIntoStereo(c0, c1, len, targetSr, b0, b1, bSr, bLen, timestamp, gainAt) {
  const startSec = Math.max(0, timestamp);
  const skipSec = startSec - timestamp;
  const startDst = Math.round(startSec * targetSr);
  if (startDst >= len) return;
  if (bSr === targetSr) {
    const srcOff = Math.min(bLen, Math.round(skipSec * bSr));
    const cnt = Math.min(bLen - srcOff, len - startDst);
    for (let i = 0; i < cnt; i++) {
      const g = gainAt(startSec + i / targetSr);
      if (g > 0) {
        const dst = startDst + i;
        c0[dst] = Math.max(-1, Math.min(1, c0[dst] + b0[srcOff + i] * g));
        c1[dst] = Math.max(-1, Math.min(1, c1[dst] + b1[srcOff + i] * g));
      }
    }
  } else {
    const ratio = bSr / targetSr;
    const srcOff = skipSec * bSr;
    const availSrc = Math.max(0, bLen - srcOff);
    const outCnt = Math.min(Math.floor(availSrc / ratio), len - startDst);
    for (let i = 0; i < outCnt; i++) {
      const g = gainAt(startSec + i / targetSr);
      if (g > 0) {
        const pos = srcOff + i * ratio;
        const idx = pos | 0;
        const frac = pos - idx;
        const dst = startDst + i;
        const l0 = b0[idx] || 0;
        const l1 = idx + 1 < bLen ? b0[idx + 1] : l0;
        const r0 = b1[idx] || 0;
        const r1 = idx + 1 < bLen ? b1[idx + 1] : r0;
        c0[dst] = Math.max(-1, Math.min(1, c0[dst] + (l0 + (l1 - l0) * frac) * g));
        c1[dst] = Math.max(-1, Math.min(1, c1[dst] + (r0 + (r1 - r0) * frac) * g));
      }
    }
  }
}

async function detectWorkerAacSupport() {
  if (!self.AudioEncoder || typeof AudioEncoder.isConfigSupported !== 'function') return null;
  const combos = [
    { sr: 48000, bitrate: 192000 },
    { sr: 44100, bitrate: 192000 },
    { sr: 48000, bitrate: 128000 },
    { sr: 44100, bitrate: 128000 }
  ];
  for (const c of combos) {
    try {
      const res = await AudioEncoder.isConfigSupported({
        codec: 'mp4a.40.2',
        sampleRate: c.sr,
        numberOfChannels: 2,
        bitrate: c.bitrate
      });
      if (res && res.supported) return c;
    } catch (_) {}
  }
  return null;
}

function createSampleFeeder(m, asrc, c0, c1, totalFrames, sr) {
  const chunkFrames = 4096;
  let fed = 0;
  const pushRange = async (start, end) => {
    while (start < end) {
      const n = Math.min(chunkFrames, end - start);
      const planar = new Float32Array(n * 2);
      planar.set(c0.subarray(start, start + n), 0);
      planar.set(c1.subarray(start, start + n), n);
      const smp = new m.AudioSample({
        format: 'f32-planar',
        sampleRate: sr,
        numberOfFrames: n,
        numberOfChannels: 2,
        timestamp: start / sr,
        data: planar
      });
      await asrc.add(smp);
      smp.close();
      start += n;
    }
  };
  return {
    async feedUpTo(sec) {
      const target = Math.min(totalFrames, Math.floor(Math.max(0, sec) * sr));
      if (target - fed >= sr * 4) {
        await pushRange(fed, target);
        fed = target;
      }
    },
    async flushRest() {
      if (fed < totalFrames) {
        await pushRange(fed, totalFrames);
        fed = totalFrames;
      }
    }
  };
}

function encodeStereoWavBytes(c0, c1, len, sr) {
  const dataBytes = len * 4; // 2 channels * 16-bit
  const buf = new ArrayBuffer(44 + dataBytes);
  const dv = new DataView(buf);
  const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(off + i, s.charCodeAt(i)); };
  writeStr(0, 'RIFF');
  dv.setUint32(4, 36 + dataBytes, true);
  writeStr(8, 'WAVEfmt ');
  dv.setUint32(16, 16, true);
  dv.setUint16(20, 1, true);
  dv.setUint16(22, 2, true);
  dv.setUint32(24, sr, true);
  dv.setUint32(28, sr * 4, true);
  dv.setUint16(32, 4, true);
  dv.setUint16(34, 16, true);
  writeStr(36, 'data');
  dv.setUint32(40, dataBytes, true);
  let pos = 44;
  for (let i = 0; i < len; i++) {
    const l = Math.max(-1, Math.min(1, c0[i]));
    const r = Math.max(-1, Math.min(1, c1[i]));
    dv.setInt16(pos, l < 0 ? l * 32768 : l * 32767, true);
    dv.setInt16(pos + 2, r < 0 ? r * 32768 : r * 32767, true);
    pos += 4;
  }
  return new Uint8Array(buf);
}

function mixWavFileIntoStereo(c0, c1, len, targetSr, wavBytes, gainAt) {
  const dv = new DataView(wavBytes.buffer, wavBytes.byteOffset, wavBytes.byteLength);
  const nCh = dv.getUint16(22, true);
  const bSr = dv.getUint32(24, true);
  let offset = 12;
  let dataStart = 44;
  let dataSize = wavBytes.byteLength - 44;
  while (offset + 8 <= wavBytes.byteLength) {
    const id = String.fromCharCode(wavBytes[offset], wavBytes[offset + 1], wavBytes[offset + 2], wavBytes[offset + 3]);
    const sz = dv.getUint32(offset + 4, true);
    if (id === 'data') {
      dataStart = offset + 8;
      dataSize = Math.min(sz, wavBytes.byteLength - dataStart);
      break;
    }
    offset += 8 + sz;
  }
  const bLen = Math.floor(dataSize / (2 * nCh));
  const b0 = new Float32Array(bLen);
  const b1 = nCh > 1 ? new Float32Array(bLen) : b0;
  let p = dataStart;
  for (let i = 0; i < bLen; i++) {
    b0[i] = dv.getInt16(p, true) / 32768;
    if (nCh > 1) b1[i] = dv.getInt16(p + 2, true) / 32768;
    p += 2 * nCh;
  }
  mixChunkIntoStereo(c0, c1, len, targetSr, b0, b1, bSr, bLen, 0, gainAt);
}

function readAndUnlinkInChunks(core, path, mime) {
  const CHUNK = 8 * 1024 * 1024;
  const st = core.FS.stat(path);
  const size = st ? st.size : 0;
  const parts = [];
  const fd = core.FS.open(path, 'r');
  try {
    let off = 0;
    while (off < size) {
      const n = Math.min(CHUNK, size - off);
      const buf = new Uint8Array(n);
      core.FS.read(fd, buf, 0, n, off);
      parts.push(buf);
      off += n;
    }
  } finally {
    try { core.FS.close(fd); } catch (_) {}
    try { core.FS.unlink(path); } catch (_) {}
  }
  return new Blob(parts, { type: mime });
}

async function encodeAudioOnlyAacWithFFmpeg(c0, c1, len, sr, fileForOrigDecode, vGain, isBgmActive, speechWindows) {
  postProgress(26, 'Loading AAC audio encoder…');
  const core = await loadFFmpegCore();
  try { core.FS.mkdir('/work'); } catch (_) {}
  try { core.FS.mkdir('/tmp'); } catch (_) {}

  try {
    if (fileForOrigDecode && vGain > 0.001) {
      const safeFile = new File([fileForOrigDecode], 'input_video.mp4', { type: fileForOrigDecode.type || 'video/mp4' });
      try { core.FS.unmount('/work'); } catch (_) {}
      core.FS.mount(core.FS.filesystems.WORKERFS, { files: [safeFile] }, '/work');
      postProgress(30, 'Extracting original BGM track…');
      core.reset();
      core.exec('-i', '/work/input_video.mp4', '-vn', '-ac', '2', '-ar', String(sr), '-c:a', 'pcm_s16le', '/tmp/orig.wav');
      try {
        const origWav = core.FS.readFile('/tmp/orig.wav');
        core.FS.unlink('/tmp/orig.wav');
        if (origWav && origWav.byteLength > 44) {
          mixWavFileIntoStereo(c0, c1, len, sr, origWav, makeDuckLookup(isBgmActive ? speechWindows : [], vGain));
        }
      } catch (_) {}
      try { core.FS.unmount('/work'); } catch (_) {}
    }

    postProgress(36, 'Encoding 192kbps stereo AAC audio…');
    {
      let wavBytes = encodeStereoWavBytes(c0, c1, len, sr);
      c0 = null;
      c1 = null;
      core.FS.writeFile('/tmp/mixed.wav', wavBytes);
      wavBytes = null;
    }

    core.reset();
    const code = core.exec(
      '-i', '/tmp/mixed.wav',
      '-vn',
      '-c:a', 'aac',
      '-b:a', '192k',
      '-ar', String(sr),
      '-ac', '2',
      '-movflags', '+faststart',
      '/tmp/audio.mp4'
    );
    try { core.FS.unlink('/tmp/mixed.wav'); } catch (_) {}
    if (code !== 0) throw new Error('FFmpeg AAC audio encode failed (' + code + ')');

    const audioBlob = readAndUnlinkInChunks(core, '/tmp/audio.mp4', 'audio/mp4');
    return audioBlob;
  } finally {
    c0 = null;
    c1 = null;
    try { core.FS.unlink('/tmp/orig.wav'); } catch (_) {}
    try { core.FS.unlink('/tmp/mixed.wav'); } catch (_) {}
    try { core.FS.unlink('/tmp/audio.mp4'); } catch (_) {}
    try { core.FS.unmount('/work'); } catch (_) {}
    // Allow Safari/Android to reclaim the WASM instance heap before Mediabunny muxing begins
    _ffCorePromise = null;
  }
}

async function mixOriginalBgmIntoStereo(m, input, c0, c1, len, sr, dur, vGain, isBgmActive, speechWindows, hasAacEncoder) {
  let needFFmpegOrigDecode = false;
  if (vGain <= 0.001) return needFFmpegOrigDecode;
  const atrk = await input.getPrimaryAudioTrack();
  if (!atrk) return needFFmpegOrigDecode;
  if ((await atrk.canDecode()) && m.AudioSampleSink) {
    try {
      // AudioSampleSink works inside Web Workers (unlike AudioBufferSink which calls window-only AudioBuffer!)
      const asink = new m.AudioSampleSink(atrk);
      const gainAt = makeDuckLookup(isBgmActive ? speechWindows : [], vGain);
      let lastAudioPct = 14;
      for await (const smp of asink.samples()) {
        try {
          const nCh = smp.numberOfChannels || 1;
          const bLen = smp.numberOfFrames;
          const bSr = smp.sampleRate;
          const ts = smp.timestamp;
          const b0 = new Float32Array(smp.allocationSize({ planeIndex: 0, format: 'f32-planar' }) / 4);
          smp.copyTo(b0, { planeIndex: 0, format: 'f32-planar' });
          let b1 = b0;
          if (nCh > 1) {
            b1 = new Float32Array(smp.allocationSize({ planeIndex: 1, format: 'f32-planar' }) / 4);
            smp.copyTo(b1, { planeIndex: 1, format: 'f32-planar' });
          }
          mixChunkIntoStereo(c0, c1, len, sr, b0, b1, bSr, bLen, ts, gainAt);
          const ap = Math.min(24, 14 + Math.round((ts / dur) * 10));
          if (ap > lastAudioPct) {
            lastAudioPct = ap;
            postProgress(ap, 'Mixing original BGM audio… ' + ap + '%');
          }
        } finally {
          try { smp.close(); } catch (_) {}
        }
      }
    } catch (audErr) {
      if (!hasAacEncoder) {
        needFFmpegOrigDecode = true;
      } else {
        throw new Error('NEEDS_FFMPEG: ' + (audErr && audErr.message || audErr));
      }
    }
  } else if (!hasAacEncoder) {
    needFFmpegOrigDecode = true;
  } else {
    throw new Error('NEEDS_FFMPEG: audio track requires FFmpeg decode');
  }
  return needFFmpegOrigDecode;
}

async function encodeStereoPcmToAacBlob(m, aacCfg, c0, c1, len, sr, dur) {
  const fmt = new m.Mp4OutputFormat({ fastStart: false });
  const target = new m.BufferTarget();
  const out = new m.Output({ format: fmt, target });
  const asrc = new m.AudioSampleSource({ codec: 'aac', bitrate: aacCfg.bitrate || 192000 });
  out.addAudioTrack(asrc);
  await out.start();
  const feeder = createSampleFeeder(m, asrc, c0, c1, len, sr);
  await feeder.flushRest();
  asrc.close();
  await out.finalize();
  const blob = new Blob([out.target.buffer], { type: 'video/mp4' });
  out.target.buffer = null;
  return blob;
}

async function runAudioOnlyMixExport(m, aacCfg, job) {
  const { file, durHint, vGain, isBgmActive, speechWindows } = job;
  let { voicePcm, voiceSampleRate } = job;
  const sr = aacCfg ? aacCfg.sr : 44100;
  let dur = Math.max(1, durHint || 1);
  let input = null;
  let c0 = null, c1 = null;
  try {
    input = new m.Input({ source: new m.BlobSource(file), formats: m.ALL_FORMATS });
    try {
      const vt = await input.getPrimaryVideoTrack();
      if (vt) {
        const d = await vt.computeDuration();
        if (Number.isFinite(d) && d > 0) dur = d;
      }
    } catch (_) {}
    postProgress(14, 'Mixing Khmer voice & Smart BGM (192kbps AAC)…');
    const base = buildStereoBaseFromVoice(voicePcm, voiceSampleRate, dur, sr);
    c0 = base.c0;
    c1 = base.c1;
    const len = base.len;
    voicePcm = null;
    job.voicePcm = null;

    let needFFmpegOrigDecode = false;
    try {
      needFFmpegOrigDecode = await mixOriginalBgmIntoStereo(m, input, c0, c1, len, sr, dur, vGain, isBgmActive, speechWindows, !!aacCfg);
    } catch (err) {
      if (String(err && err.message || err).startsWith('NEEDS_FFMPEG:')) {
        needFFmpegOrigDecode = true;
      } else {
        throw err;
      }
    }

    let audioBlob = null;
    if (!aacCfg || needFFmpegOrigDecode) {
      audioBlob = await encodeAudioOnlyAacWithFFmpeg(
        c0, c1, len, sr,
        needFFmpegOrigDecode ? file : null,
        vGain, isBgmActive, speechWindows
      );
    } else {
      postProgress(26, 'Encoding 192kbps stereo AAC track…');
      audioBlob = await encodeStereoPcmToAacBlob(m, aacCfg, c0, c1, len, sr, dur);
    }
    return { blob: audioBlob, dur, ext: 'mp4', audioOnly: true };
  } finally {
    c0 = null;
    c1 = null;
    try { if (input) input.dispose(); } catch (_) {}
  }
}

async function runMediabunnyStreamCopy(m, aacCfg, job) {
  const { file, durHint, vGain, isBgmActive, speechWindows, preEncodedAacBlob: providedAacBlob } = job;
  let { voicePcm, voiceSampleRate } = job;
  const input = new m.Input({ source: new m.BlobSource(file), formats: m.ALL_FORMATS });
  let audioInput = null;
  let c0 = null, c1 = null;
  try {
    const track = await input.getPrimaryVideoTrack();
    if (!track) throw new Error('No video track found in file');
    let dur = 0;
    try { dur = await track.computeDuration(); } catch (_) {}
    if (!Number.isFinite(dur) || dur <= 0) dur = durHint || 1;

    const fmtCheck = new m.Mp4OutputFormat();
    const supV = typeof fmtCheck.getSupportedVideoCodecs === 'function' ? fmtCheck.getSupportedVideoCodecs() : ['avc', 'hevc', 'vp9', 'av1'];
    if (!track.codec || !supV.includes(track.codec)) {
      throw new Error('NEEDS_FFMPEG: unsupported MP4 remux codec ' + (track.codec || 'unknown'));
    }
    const decCfg = await track.getDecoderConfig();
    if (!decCfg) throw new Error('NEEDS_FFMPEG: missing decoder config');

    let preEncodedAacBlob = providedAacBlob || null;
    const sr = aacCfg ? aacCfg.sr : 44100;
    let len = 0;

    if (!preEncodedAacBlob) {
      postProgress(14, 'Mixing Khmer voice & Smart BGM (192kbps AAC)…');
      const base = buildStereoBaseFromVoice(voicePcm, voiceSampleRate, dur, sr);
      c0 = base.c0;
      c1 = base.c1;
      len = base.len;

      const needFFmpegOrigDecode = await mixOriginalBgmIntoStereo(m, input, c0, c1, len, sr, dur, vGain, isBgmActive, speechWindows, !!aacCfg);

      // If WebCodecs AAC is unavailable (iOS Safari / Chrome iOS), encode tiny ~4MB AAC via FFmpeg,
      // then ask main thread to TERMINATE this Worker so 100% of WASM RAM is reclaimed before remuxing!
      if (!aacCfg) {
        const audioBlob = await encodeAudioOnlyAacWithFFmpeg(
          c0, c1, len, sr,
          needFFmpegOrigDecode ? file : null,
          vGain, isBgmActive, speechWindows
        );
        c0 = null;
        c1 = null;
        return { needFreshRemuxWorker: true, audioBlob, dur };
      }
    }

    postProgress(42, 'Direct video stream copy (0% re-encoding)…');
    postLog('Exporting MP4 via Web Worker: 100% lossless video copy + AAC ' + (aacCfg ? Math.round(aacCfg.bitrate / 1000) : 192) + 'k audio…');

    const t0 = performance.now();
    const usePagedOut = !!(m.StreamTarget && typeof WritableStream !== 'undefined');
    const fmt = new m.Mp4OutputFormat(usePagedOut ? { fastStart: false } : {});
    const paged = usePagedOut ? createPagedTarget(m, 'video/mp4') : null;
    const out = new m.Output({ format: fmt, target: paged ? paged.target : new m.BufferTarget() });

    const vsrc = new m.EncodedVideoPacketSource(track.codec);
    out.addVideoTrack(vsrc, { rotation: track.rotation || 0 });

    let asrc = null;
    let feeder = null;
    let aIter = null;
    let aMeta = null;
    let aPkt = null;
    let aPktsCount = 0;

    if (preEncodedAacBlob) {
      audioInput = new m.Input({ source: new m.BlobSource(preEncodedAacBlob), formats: m.ALL_FORMATS });
      const aTrack = await audioInput.getPrimaryAudioTrack();
      if (!aTrack) throw new Error('Encoded AAC track missing');
      const aDecCfg = await aTrack.getDecoderConfig();
      asrc = new m.EncodedAudioPacketSource(aTrack.codec);
      out.addAudioTrack(asrc);
      aMeta = aDecCfg ? { decoderConfig: aDecCfg } : undefined;
      const aSink = new m.EncodedPacketSink(aTrack);
      aIter = aSink.packets()[Symbol.asyncIterator]();
      const firstA = await aIter.next();
      aPkt = firstA && !firstA.done ? firstA.value : null;
    } else {
      asrc = new m.AudioSampleSource({ codec: 'aac', bitrate: aacCfg.bitrate });
      out.addAudioTrack(asrc);
    }

    await out.start();
    if (!preEncodedAacBlob) {
      feeder = createSampleFeeder(m, asrc, c0, c1, len, sr);
    }

    const psink = new m.EncodedPacketSink(track);
    const meta = { decoderConfig: decCfg };
    let pkts = 0, shift = 0, lastPct = 42, prevGopMax = 0, maxSeen = 0;

    for await (const pkt of psink.packets()) {
      if (pkts === 0 && pkt.timestamp < 0) shift = -pkt.timestamp;
      const rawTs = Math.max(0, pkt.timestamp + shift);
      if (pkt.type === 'key' && pkts > 0) prevGopMax = maxSeen;
      const ts = Math.max(prevGopMax, rawTs);
      maxSeen = Math.max(maxSeen, ts);
      const d = Number.isFinite(pkt.duration) && pkt.duration >= 0 ? pkt.duration : 0;
      const needClone = (shift !== 0 || ts !== pkt.timestamp) && typeof pkt.clone === 'function';
      const p2 = needClone ? pkt.clone({ timestamp: ts, duration: d }) : pkt;
      await vsrc.add(p2, pkts === 0 ? meta : undefined);
      pkts++;

      if (aIter) {
        while (aPkt && aPkt.timestamp <= ts + 0.5) {
          await asrc.add(aPkt, aPktsCount === 0 ? aMeta : undefined);
          aPktsCount++;
          const nxt = await aIter.next();
          aPkt = nxt && !nxt.done ? nxt.value : null;
        }
      } else if (pkts % 90 === 0) {
        await feeder.feedUpTo(ts);
      }

      const pct = Math.min(95, Math.max(42, Math.round(42 + (ts / dur) * 53)));
      if (pct !== lastPct) {
        lastPct = pct;
        postProgress(pct, 'Copying original video frames… ' + pct + '%');
      }
    }

    if (!pkts) throw new Error('No video packets found');
    vsrc.close();
    postProgress(97, 'Finalizing stereo AAC audio…');
    if (aIter) {
      while (aPkt) {
        await asrc.add(aPkt, aPktsCount === 0 ? aMeta : undefined);
        aPktsCount++;
        const nxt = await aIter.next();
        aPkt = nxt && !nxt.done ? nxt.value : null;
      }
      preEncodedAacBlob = null;
    } else {
      await feeder.flushRest();
    }
    asrc.close();
    c0 = null;
    c1 = null;

    postProgress(99, 'Finalizing standard MP4 file…');
    await out.finalize();
    const outBlob = paged ? paged.toBlob() : new Blob([out.target.buffer], { type: 'video/mp4' });
    if (!paged && out.target) out.target.buffer = null;

    postProgress(100, 'Export complete!');
    postLog('✓ Direct MP4 export complete: ' + pkts + ' original video packets copied + AAC ' + (aacCfg ? Math.round(aacCfg.bitrate / 1000) : 192) + 'k in ' + ((performance.now() - t0) / 1000).toFixed(1) + 's.', 'k');
    return { blob: outBlob, dur, ext: 'mp4', pkts };
  } finally {
    c0 = null;
    c1 = null;
    try { if (audioInput) audioInput.dispose(); } catch (_) {}
    try { input.dispose(); } catch (_) {}
  }
}

async function runFFmpegStreamCopy(job) {
  const { file, durHint, vGain, isBgmActive, speechWindows } = job;
  let { voicePcm, voiceSampleRate } = job;
  postProgress(16, 'Loading FFmpeg MP4 muxer inside Worker…');
  postLog('Switching to FFmpeg.wasm (-c:v copy -c:a aac -b:a 192k) inside Web Worker…', 'w');

  const core = await loadFFmpegCore();
  const t0 = performance.now();
  const dur = Math.max(1, durHint || 1);

  try { core.FS.mkdir('/work'); } catch (_) {}
  try { core.FS.mkdir('/tmp'); } catch (_) {}

  const safeFile = new File([file], 'input_video.mp4', { type: file.type || 'video/mp4' });
  try { core.FS.unmount('/work'); } catch (_) {}
  core.FS.mount(core.FS.filesystems.WORKERFS, { files: [safeFile] }, '/work');

  const targetSr = 48000;
  const base = buildStereoBaseFromVoice(voicePcm, voiceSampleRate, dur, targetSr);
  let c0 = base.c0, c1 = base.c1;
  const len = base.len;
  voicePcm = null;
  job.voicePcm = null;

  try {
    if (vGain > 0.001) {
      postProgress(28, 'Extracting original BGM track…');
      core.reset();
      core.exec('-i', '/work/input_video.mp4', '-vn', '-ac', '2', '-ar', String(targetSr), '-c:a', 'pcm_s16le', '/tmp/orig.wav');
      try {
        const origWav = core.FS.readFile('/tmp/orig.wav');
        core.FS.unlink('/tmp/orig.wav');
        if (origWav && origWav.byteLength > 44) {
          mixWavFileIntoStereo(c0, c1, len, targetSr, origWav, makeDuckLookup(isBgmActive ? speechWindows : [], vGain));
        }
      } catch (_) {}
    }

    postProgress(45, 'Preparing 192kbps stereo AAC audio…');
    {
      let wavBytes = encodeStereoWavBytes(c0, c1, len, targetSr);
      c0 = null;
      c1 = null;
      core.FS.writeFile('/tmp/mixed.wav', wavBytes);
      wavBytes = null;
    }

    let lastPct = 50;
    core.setProgress(({ progress }) => {
      if (Number.isFinite(progress) && progress >= 0 && progress <= 1) {
        const p = Math.min(97, Math.max(50, Math.round(50 + progress * 47)));
        if (p > lastPct) {
          lastPct = p;
          postProgress(p, 'Muxing original video + AAC 192k audio… ' + p + '%');
        }
      }
    });

    postProgress(50, 'Muxing original video (-c:v copy) + AAC 192k…');
    core.reset();
    let code = core.exec(
      '-i', '/work/input_video.mp4',
      '-i', '/tmp/mixed.wav',
      '-map', '0:v:0',
      '-map', '1:a:0',
      '-c:v', 'copy',
      '-c:a', 'aac',
      '-b:a', '192k',
      '-ar', String(targetSr),
      '-ac', '2',
      '-shortest',
      '-movflags', '+faststart',
      '/tmp/out.mp4'
    );

    let outPath = '/tmp/out.mp4';
    let outExt = 'mp4';
    let outMime = 'video/mp4';
    if (code !== 0) {
      // Fallback for non-MP4-compatible codecs (e.g. VP8 in WebM) without re-encoding video
      core.reset();
      code = core.exec(
        '-i', '/work/input_video.mp4',
        '-i', '/tmp/mixed.wav',
        '-map', '0:v:0',
        '-map', '1:a:0',
        '-c:v', 'copy',
        '-c:a', 'libopus',
        '-b:a', '192k',
        '-shortest',
        '/tmp/out.webm'
      );
      if (code === 0) {
        outPath = '/tmp/out.webm';
        outExt = 'webm';
        outMime = 'video/webm';
      } else {
        throw new Error('FFmpeg stream copy failed with exit code ' + code);
      }
    }

    try { core.FS.unlink('/tmp/mixed.wav'); } catch (_) {}
    try { core.FS.unmount('/work'); } catch (_) {}

    postProgress(98, 'Packaging video file…');
    const outBlob = readAndUnlinkInChunks(core, outPath, outMime);
    _ffCorePromise = null;
    postProgress(100, 'Export complete!');
    postLog('✓ FFmpeg lossless export complete (-c:v copy -c:a aac -b:a 192k) in ' + ((performance.now() - t0) / 1000).toFixed(1) + 's.', 'k');
    return { blob: outBlob, dur, ext: outExt };
  } finally {
    c0 = null;
    c1 = null;
    try { core.FS.unlink('/tmp/orig.wav'); } catch (_) {}
    try { core.FS.unlink('/tmp/mixed.wav'); } catch (_) {}
    try { core.FS.unlink('/tmp/out.mp4'); } catch (_) {}
    try { core.FS.unlink('/tmp/out.webm'); } catch (_) {}
    try { core.FS.unmount('/work'); } catch (_) {}
  }
}

self.onmessage = async (e) => {
  const job = e.data;
  try {
    postProgress(job && job.preEncodedAacBlob ? 40 : 10, job && job.audioOnly ? 'Mixing Khmer voice & BGM audio…' : (job && job.preEncodedAacBlob ? 'Starting clean MP4 remux worker…' : 'Initializing fast MP4 export worker…'));
    const aacCfg = job && job.preEncodedAacBlob ? null : await detectWorkerAacSupport();
    if (job && job.audioOnly) {
      const m = await loadMediabunny();
      const audioRes = await runAudioOnlyMixExport(m, aacCfg, job);
      self.postMessage({ type: 'done', blob: audioRes.blob, dur: audioRes.dur, ext: 'mp4', audioOnly: true });
      return;
    }
    let result = null;
    try {
      const m = await loadMediabunny();
      result = await runMediabunnyStreamCopy(m, aacCfg, job);
      if (result && result.needFreshRemuxWorker) {
        self.postMessage({ type: 'need_remux_worker', audioBlob: result.audioBlob, dur: result.dur });
        return;
      }
    } catch (err) {
      const msg = String(err && err.message || err);
      if (!msg.startsWith('NEEDS_FFMPEG:') && !msg.includes('codec')) {
        postLog('↻ Mediabunny remux notice (' + msg + ') — switching to FFmpeg stream copy…', 'w');
      }
      result = null;
    }
    if (!result) {
      result = await runFFmpegStreamCopy(job);
    }
    self.postMessage({ type: 'done', blob: result.blob, dur: result.dur, ext: result.ext });
  } catch (err) {
    self.postMessage({ type: 'error', message: (err && err.message) || String(err) });
  } finally {
    if (job) job.voicePcm = null;
  }
};
