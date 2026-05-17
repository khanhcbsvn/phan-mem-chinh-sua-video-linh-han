// preview.jsx — Real video preview synced to timeline playhead

function PreviewWindow({ playing, setPlaying, currentTime, setCurrentTime, totalTime,
                        activeClip, media, clipFilter, textOverlays, v1Clips }) {
  const videoRef = React.useRef(null);
  const [videoReady, setVideoReady] = React.useState(false);

  const activeMedia = activeClip ? media.find(m => m.id === activeClip.clip.mediaId) : null;

  // CSS filter for preview
  const filterStyle = {
    cinematic: { filter: 'contrast(1.18) saturate(0.92) brightness(1.02)' },
    vintage:   { filter: 'sepia(0.35) contrast(0.95) saturate(0.85)' },
    cool:      { filter: 'hue-rotate(-12deg) saturate(0.9) brightness(0.95)' },
    warm:      { filter: 'hue-rotate(12deg) saturate(1.05) brightness(1.05)' },
    bw:        { filter: 'grayscale(1) contrast(1.1)' },
    none:      {}
  }[clipFilter] || {};

  // Sync video element to currentTime/playing
  React.useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !activeClip || !activeMedia) return;
    if (activeMedia.kind !== 'video') return;

    const targetSrc = activeMedia.url;
    if (vid.src !== targetSrc) {
      vid.src = targetSrc;
      vid.load();
    }
  }, [activeMedia?.id, activeMedia?.kind]);

  React.useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !activeClip || !activeMedia || activeMedia.kind !== 'video') return;
    const targetT = (activeClip.clip.trimStart || 0) + activeClip.localTime;
    // Avoid frequent seeking during playback if drift small
    if (Math.abs(vid.currentTime - targetT) > 0.25) {
      try { vid.currentTime = targetT; } catch {}
    }
  }, [currentTime, activeClip]);

  React.useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    if (playing && activeMedia && activeMedia.kind === 'video') {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [playing, activeMedia?.id]);

  // Drive playhead from video on playback (single source of truth when video plays)
  React.useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !playing || !activeClip) return;

    let raf;
    const tick = () => {
      if (activeClip && vid && !vid.paused) {
        const ts = activeClip.clip.start + (vid.currentTime - (activeClip.clip.trimStart || 0));
        setCurrentTime(ts);
        // Advance to next clip when reached trimEnd
        if (vid.currentTime >= (activeClip.clip.trimEnd || activeClip.clip.duration)) {
          const nextStart = activeClip.clip.start + activeClip.clip.duration + 0.001;
          if (nextStart >= totalTime) { setPlaying(false); setCurrentTime(0); }
          else setCurrentTime(nextStart);
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, activeClip?.clip?.id, totalTime]);

  // For images: just advance clock manually
  React.useEffect(() => {
    if (!playing) return;
    if (activeMedia && activeMedia.kind === 'video') return;
    const id = setInterval(() => {
      setCurrentTime(t => {
        const next = t + 0.04;
        if (next >= totalTime) { setPlaying(false); return 0; }
        return next;
      });
    }, 40);
    return () => clearInterval(id);
  }, [playing, activeMedia?.kind, totalTime]);

  const hasClips = v1Clips.length > 0;

  return (
    <div className="preview-wrap">
      <div className="preview-toolbar">
        <div className="scope-tabs">
          <button className="active">Timeline</button>
          <button>Source</button>
          <button>Reference</button>
        </div>
        <div className="spacer" />
        <button className="fit-btn">Fit</button>
        <span className="reso">
          {activeMedia ? `${activeMedia.width}×${activeMedia.height}` : '—'}
        </span>
      </div>

      <div className="preview-stage">
        <div className="preview-canvas">
          {hasClips && activeMedia ? (
            <>
              {activeMedia.kind === 'video' && (
                <video ref={videoRef}
                       muted
                       playsInline
                       style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', background: '#000', ...filterStyle }}
                       onLoadedMetadata={() => setVideoReady(true)} />
              )}
              {activeMedia.kind === 'image' && (
                <img src={activeMedia.url}
                     style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', background: '#000', ...filterStyle }} />
              )}

              {/* Text overlays */}
              {textOverlays && textOverlays.filter(t => currentTime >= t.start && currentTime < t.start + t.duration).map(t => (
                <div key={t.id} style={{
                  position: 'absolute',
                  left: '6%', bottom: '9%',
                  color: '#fff',
                  fontFamily: 'var(--ff-ui)',
                  fontSize: (t.size || 44) + 'px',
                  fontWeight: t.weight || 700,
                  textShadow: '0 2px 20px rgba(0,0,0,.7)',
                  letterSpacing: '-0.02em',
                  lineHeight: 1.1,
                  pointerEvents: 'none',
                  zIndex: 2,
                }}>
                  {t.text}
                </div>
              ))}

              <div className="frame-corner-tl">
                <span className="rec-dot" /> {fmtTC(currentTime)}
              </div>
              <div className="frame-corner-tr">
                {activeMedia.kind.toUpperCase()} · {clipFilter !== 'none' ? clipFilter.toUpperCase() : 'NO FILTER'}
              </div>
            </>
          ) : (
            <EmptyPreview />
          )}
          <div className="safe-grid" />
          <div className="safe-box" />
        </div>
      </div>

      <div className="transport">
        <div className="transport-buttons">
          <button title="Đầu" onClick={() => setCurrentTime(0)}><Icon.Rewind size={13} /></button>
          <button title="Lùi" onClick={() => setCurrentTime(Math.max(0, currentTime - 1))}><Icon.StepBack size={13} /></button>
          <button className="play" onClick={() => setPlaying(!playing)} disabled={!hasClips} title="Phát/Dừng">
            {playing ? <Icon.Pause size={14} /> : <Icon.Play size={14} />}
          </button>
          <button title="Tới" onClick={() => setCurrentTime(Math.min(totalTime, currentTime + 1))}><Icon.StepFwd size={13} /></button>
          <button title="Cuối" onClick={() => setCurrentTime(totalTime)}><Icon.Forward size={13} /></button>
        </div>

        <div className="transport-time">
          {fmtTC(currentTime)}
          <span className="sep">/</span>
          <span className="total">{fmtTC(totalTime)}</span>
        </div>

        <div className="transport-scope">
          <div className="gauge" title="Volume L">
            L <div className="bar"><i style={{width: '72%'}} /></div>
          </div>
          <div className="gauge" title="Volume R">
            R <div className="bar"><i style={{width: '68%'}} /></div>
          </div>
          <span style={{color: 'var(--tx-2)'}}>−6.2 dB</span>
        </div>
      </div>
    </div>
  );
}

function EmptyPreview() {
  return (
    <div className="preview-frame" style={{
      display: 'grid', placeItems: 'center',
      background: 'linear-gradient(160deg, #0e0a18 0%, #050505 100%)',
    }}>
      <div style={{textAlign: 'center', color: 'var(--tx-3)'}}>
        <div style={{
          width: 70, height: 70,
          borderRadius: 18,
          background: 'rgba(168,85,247,.08)',
          border: '1.5px dashed var(--ac-dim)',
          margin: '0 auto 18px',
          display: 'grid', placeItems: 'center',
          color: 'var(--ac-2)',
        }}>
          <Icon.Video size={28} />
        </div>
        <div style={{fontSize: 16, color: 'var(--tx-1)', fontWeight: 600, marginBottom: 6}}>
          Chưa có clip nào
        </div>
        <div style={{fontSize: 12.5, lineHeight: 1.5, maxWidth: 320}}>
          Kéo file video/ảnh/audio vào panel bên trái, hoặc click <span className="kbd-key">Import</span> trên thanh công cụ.
        </div>
        <div style={{
          marginTop: 16,
          fontSize: 10.5,
          fontFamily: 'var(--ff-mono)',
          color: 'var(--tx-4)',
          letterSpacing: '0.05em',
        }}>
          Hỗ trợ: MP4 · MOV · WEBM · MP3 · WAV · JPG · PNG
        </div>
      </div>
    </div>
  );
}

window.PreviewWindow = PreviewWindow;
