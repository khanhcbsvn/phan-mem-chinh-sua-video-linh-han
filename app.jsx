// app.jsx — Main app with REAL state management
// Manages: media library, V1 clips, A1 audio, current selection, playback, export

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "sidebarWidth": 260,
  "rightPanelWidth": 360,
  "accent": "#a855f7",
  "showBeatMarkers": false
}/*EDITMODE-END*/;

function StatusBar({ mediaCount, clipCount, exportState, selectedClipName }) {
  return (
    <footer className="statusbar">
      <div className="sb-item">
        <span className={`sb-dot ${exportState.active ? 'amber' : 'green'}`} />
        <strong>{exportState.active ? exportState.stage : 'Sẵn sàng'}</strong>
      </div>
      <div className="sb-sep" />
      <div className="sb-item">Đã chọn: <strong>{selectedClipName || '—'}</strong></div>
      <div className="sb-sep" />
      <div className="sb-item">Media: <strong>{mediaCount}</strong></div>
      <div className="sb-sep" />
      <div className="sb-item">Clips: <strong>{clipCount}</strong></div>
      <div className="sb-sep" />
      <div className="sb-item">Engine: <span className="pill ac">FFmpeg.wasm</span></div>

      <div className="spacer" />

      <div className="sb-item">Chế độ: <span className="pill ac">Web (Vercel-ready)</span></div>
      <div className="sb-sep" />
      <div className="sb-item kbd-row">
        <span className="kbd-key">Space</span> phát
        <span className="kbd-key" style={{marginLeft: 6}}>⌘E</span> xuất
      </div>
    </footer>
  );
}

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);

  // Splash
  const [splashOpen, setSplashOpen] = React.useState(true);
  const [splashLeaving, setSplashLeaving] = React.useState(false);

  // Project state — REAL data
  const [media, setMedia] = React.useState([]);   // {id, kind, file, name, thumb, duration, ...}
  const [v1Clips, setV1Clips] = React.useState([]); // {id, mediaId, name, start, duration, trimStart, trimEnd, filter, thumb}
  const [a1Clips, setA1Clips] = React.useState([]); // {id, mediaId, name, start, duration}
  const [v2Clips, setV2Clips] = React.useState([]); // text overlays
  const [selectedClip, setSelectedClip] = React.useState(null);
  const [selectedMedia, setSelectedMedia] = React.useState(null);
  const [currentFilter, setCurrentFilter] = React.useState('none');
  const [selectedTransition, setSelectedTransition] = React.useState('cross');
  const [zoom, setZoom] = React.useState(1.2);
  const [showBeats, setShowBeats] = React.useState(t.showBeatMarkers);
  const [playing, setPlaying] = React.useState(false);
  const [currentTime, setCurrentTime] = React.useState(0);
  const [importing, setImporting] = React.useState(false);

  // Export state
  const [exportState, setExportState] = React.useState({
    active: false, progress: 0, stage: '', logs: [], modal: false,
    resolution: 'youtube_1080p', completed: null,
  });

  const totalTime = v1Clips.reduce((sum, c) => sum + (c.duration || 0), 0);

  // Apply tweak CSS vars
  React.useEffect(() => {
    document.documentElement.style.setProperty('--sidebar-w', t.sidebarWidth + 'px');
    document.documentElement.style.setProperty('--right-w', t.rightPanelWidth + 'px');
    document.documentElement.style.setProperty('--ac', t.accent);
  }, [t.sidebarWidth, t.rightPanelWidth, t.accent]);

  // Keyboard: Space = play/pause
  React.useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.code === 'Space') { e.preventDefault(); setPlaying(p => !p); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  // Find currently visible clip at playhead time
  const activeClip = React.useMemo(() => {
    let t = 0;
    for (const c of v1Clips) {
      if (currentTime >= t && currentTime < t + c.duration) {
        return { clip: c, localTime: currentTime - t };
      }
      t += c.duration;
    }
    return v1Clips.length > 0 ? { clip: v1Clips[v1Clips.length - 1], localTime: v1Clips[v1Clips.length - 1].duration } : null;
  }, [v1Clips, currentTime]);

  // ─── File import ───
  async function importFiles(fileList) {
    setImporting(true);
    try {
      const arr = Array.from(fileList);
      const processed = [];
      for (const file of arr) {
        const item = await processFile(file);
        processed.push(item);
      }
      setMedia(m => [...m, ...processed]);

      // Auto-add to timeline as clips
      const videoOrImage = processed.filter(p => p.kind === 'video' || p.kind === 'image');
      if (videoOrImage.length > 0) {
        setV1Clips(prev => {
          let t = prev.reduce((s, c) => s + c.duration, 0);
          const newClips = videoOrImage.map(m => {
            const c = {
              id: 'c_' + Math.random().toString(36).slice(2, 9),
              mediaId: m.id,
              name: m.name.replace(/\.[^.]+$/, ''),
              start: t,
              duration: m.duration,
              trimStart: 0,
              trimEnd: m.duration,
              filter: 'none',
              thumb: m.thumb,
              tx: 'cross',
              kind: m.kind,
            };
            t += m.duration;
            return c;
          });
          if (!selectedClip && newClips.length > 0) {
            setSelectedClip(newClips[0].id);
          }
          return [...prev, ...newClips];
        });
      }
      const audio = processed.find(p => p.kind === 'audio');
      if (audio && a1Clips.length === 0) {
        setA1Clips([{
          id: 'a_' + Math.random().toString(36).slice(2, 9),
          mediaId: audio.id,
          name: audio.name.replace(/\.[^.]+$/, ''),
          start: 0,
          duration: audio.duration,
          kind: 'audio',
        }]);
      }
    } catch (e) {
      console.error('Import error', e);
      alert('Có lỗi khi nhập file: ' + e.message);
    } finally {
      setImporting(false);
    }
  }

  // Remove a clip
  function removeClip(clipId) {
    setV1Clips(prev => {
      const next = prev.filter(c => c.id !== clipId);
      // recompute starts
      let t = 0;
      for (const c of next) { c.start = t; t += c.duration; }
      return [...next];
    });
    if (selectedClip === clipId) setSelectedClip(null);
  }

  // Apply a filter to the selected clip (and to all clips of that filter cycle for demo)
  function applyFilterToClip(filterId) {
    setCurrentFilter(filterId);
    if (selectedClip) {
      setV1Clips(prev => prev.map(c => c.id === selectedClip ? { ...c, filter: filterId } : c));
    }
  }

  // Update a clip property
  function updateClip(clipId, patch) {
    setV1Clips(prev => prev.map(c => c.id === clipId ? { ...c, ...patch } : c));
  }

  // Export pipeline
  async function doExport(preset = 'youtube_1080p') {
    if (v1Clips.length === 0) {
      alert('Hãy import ít nhất 1 video hoặc ảnh trước khi xuất.');
      return;
    }
    const presets = {
      youtube_1080p:   { w: 1920, h: 1080, fps: 30, name: 'youtube-1080p' },
      tiktok_vertical: { w: 1080, h: 1920, fps: 30, name: 'tiktok-9x16' },
      instagram_square:{ w: 1080, h: 1080, fps: 30, name: 'instagram-1x1' },
    };
    const p = presets[preset] || presets.youtube_1080p;

    setExportState(s => ({ ...s, active: true, modal: true, progress: 0, stage: 'Đang khởi tạo FFmpeg.wasm...', logs: [], completed: null }));

    try {
      const clipsForExport = v1Clips.map(c => {
        const m = media.find(mm => mm.id === c.mediaId);
        return {
          file: m.file,
          duration: c.duration,
          trimStart: c.trimStart || 0,
          trimEnd: c.trimEnd || c.duration,
          filter: c.filter || 'none',
        };
      });

      const audioMedia = a1Clips.length > 0 ? media.find(m => m.id === a1Clips[0].mediaId) : null;

      const blob = await exportVideo({
        clips: clipsForExport,
        audioFile: audioMedia ? audioMedia.file : null,
        resolution: { w: p.w, h: p.h },
        fps: p.fps,
        onProgress: (pct, stage) => {
          setExportState(s => ({ ...s, progress: pct, stage }));
        },
        onLog: (line) => {
          setExportState(s => ({ ...s, logs: [...s.logs.slice(-50), line] }));
        },
      });

      const fname = `aether-export-${p.name}-${Date.now()}.mp4`;
      downloadBlob(blob, fname);

      setExportState(s => ({ ...s, active: false, progress: 100, stage: 'Đã xuất xong!', completed: { size: blob.size, filename: fname } }));
    } catch (e) {
      console.error(e);
      setExportState(s => ({ ...s, active: false, stage: 'Lỗi: ' + e.message }));
      alert('Lỗi khi xuất: ' + e.message);
    }
  }

  function closeExportModal() {
    setExportState(s => ({ ...s, modal: false }));
  }

  // ─── Splash actions ───
  function handleSplashEnter(action) {
    setSplashLeaving(true);
    setTimeout(() => setSplashOpen(false), 380);
    // 'aether' = demo with one sample later; for now just open empty
  }

  const selClipObj = v1Clips.find(c => c.id === selectedClip);

  return (
    <>
      {splashOpen && (
        <Splash leaving={splashLeaving} onEnter={handleSplashEnter} hasProjects={false} />
      )}

      <div className="app" data-screen-label="02 Editor">
        <Topbar
          onExport={() => doExport('youtube_1080p')}
          onImport={() => document.getElementById('hidden-file-input').click()}
        />

        <div className="workspace">
          <LeftPanel
            media={media}
            selectedMedia={selectedMedia}
            setSelectedMedia={setSelectedMedia}
            onImport={importFiles}
            importing={importing}
          />

          <div className="center">
            <PreviewWindow
              playing={playing} setPlaying={setPlaying}
              currentTime={currentTime} setCurrentTime={setCurrentTime}
              totalTime={totalTime}
              activeClip={activeClip}
              media={media}
              clipFilter={activeClip ? activeClip.clip.filter : 'none'}
              textOverlays={v2Clips}
              v1Clips={v1Clips}
            />

            <Timeline
              v1Clips={v1Clips} setV1Clips={setV1Clips}
              v2Clips={v2Clips} a1Clips={a1Clips}
              media={media}
              selectedClip={selectedClip} setSelectedClip={setSelectedClip}
              onRemoveClip={removeClip}
              zoom={zoom} setZoom={setZoom}
              showBeats={showBeats} setShowBeats={setShowBeats}
              currentTime={currentTime} setCurrentTime={setCurrentTime}
              totalTime={totalTime}
            />
          </div>

          <RightPanel
            selectedClip={selClipObj}
            media={media}
            currentFilter={selClipObj ? selClipObj.filter : currentFilter}
            setFilter={applyFilterToClip}
            updateClip={updateClip}
            selectedTransition={selectedTransition}
            setSelectedTransition={setSelectedTransition}
            v2Clips={v2Clips} setV2Clips={setV2Clips}
            v1Clips={v1Clips}
            onExport={doExport}
          />
        </div>

        <StatusBar
          mediaCount={media.length}
          clipCount={v1Clips.length + v2Clips.length + a1Clips.length}
          exportState={exportState}
          selectedClipName={selClipObj ? selClipObj.name : ''}
        />
      </div>

      {/* Hidden file input for import button */}
      <input id="hidden-file-input" type="file" multiple
             accept="video/*,audio/*,image/*"
             style={{display: 'none'}}
             onChange={(e) => { if (e.target.files.length) importFiles(e.target.files); e.target.value = ''; }} />

      {/* Export modal */}
      {exportState.modal && (
        <ExportModal state={exportState} onClose={closeExportModal} />
      )}

      <TweaksPanel>
        <TweakSection label="Bố cục" />
        <TweakSlider label="Sidebar trái" value={t.sidebarWidth}
                     min={200} max={340} unit="px"
                     onChange={v => setTweak('sidebarWidth', v)} />
        <TweakSlider label="Panel phải" value={t.rightPanelWidth}
                     min={300} max={460} unit="px"
                     onChange={v => setTweak('rightPanelWidth', v)} />

        <TweakSection label="Màu chủ đạo" />
        <TweakColor label="Accent" value={t.accent}
                    options={['#a855f7', '#3b82f6', '#10b981', '#ff5b3a', '#eab308']}
                    onChange={v => setTweak('accent', v)} />

        <TweakSection label="Timeline" />
        <TweakToggle label="Hiện beat markers" value={showBeats}
                     onChange={v => { setShowBeats(v); setTweak('showBeatMarkers', v); }} />
      </TweaksPanel>
    </>
  );
}

function ExportModal({ state, onClose }) {
  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 2000,
      background: 'rgba(5,5,8,.7)',
      backdropFilter: 'blur(6px)',
      display: 'grid', placeItems: 'center',
    }}>
      <div style={{
        background: 'var(--bg-1)',
        border: '1px solid var(--bd-2)',
        borderRadius: 10,
        width: 520,
        boxShadow: '0 20px 60px rgba(0,0,0,.6)',
        overflow: 'hidden',
      }}>
        <div style={{
          padding: '14px 18px',
          borderBottom: '1px solid var(--bd-1)',
          display: 'flex', alignItems: 'center', gap: 10,
          background: 'var(--bg-2)',
        }}>
          <div className="logo-mark" style={{width: 22, height: 22}} />
          <div style={{flex: 1}}>
            <div style={{fontSize: 13, fontWeight: 600}}>
              {state.completed ? 'Xuất video hoàn tất' : 'Đang xuất video...'}
            </div>
            <div style={{fontSize: 11, color: 'var(--tx-3)', marginTop: 2, fontFamily: 'var(--ff-mono)'}}>
              {state.stage}
            </div>
          </div>
          {!state.active && (
            <button onClick={onClose}
                    style={{padding: '4px 10px', background: 'var(--bg-3)', color: 'var(--tx-1)', borderRadius: 4, fontSize: 11}}>
              Đóng
            </button>
          )}
        </div>

        <div style={{padding: 18}}>
          <div style={{
            height: 8,
            background: 'var(--bg-3)',
            borderRadius: 4,
            overflow: 'hidden',
            marginBottom: 14,
          }}>
            <div style={{
              height: '100%',
              background: 'linear-gradient(90deg, var(--ac), var(--ac-2))',
              width: state.progress + '%',
              transition: 'width 0.2s ease',
              boxShadow: '0 0 12px var(--ac-glow)',
            }} />
          </div>

          <div style={{
            fontFamily: 'var(--ff-mono)',
            fontSize: 10,
            color: 'var(--tx-4)',
            background: 'var(--bg-0)',
            padding: 10,
            borderRadius: 4,
            border: '1px solid var(--bd-1)',
            maxHeight: 160,
            overflowY: 'auto',
            lineHeight: 1.5,
          }}>
            {state.logs.length === 0 ? 'FFmpeg.wasm đang khởi tạo...' : state.logs.slice(-12).map((l, i) => (
              <div key={i} style={{whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{l}</div>
            ))}
          </div>

          {state.completed && (
            <div style={{
              marginTop: 14, padding: 12,
              background: 'rgba(52,211,153,.08)',
              border: '1px solid rgba(52,211,153,.25)',
              borderRadius: 6,
              display: 'flex', alignItems: 'center', gap: 10,
              fontSize: 12,
            }}>
              <div style={{color: 'var(--green)', fontSize: 18}}>✓</div>
              <div style={{flex: 1}}>
                <div style={{color: 'var(--tx-1)', fontWeight: 500}}>{state.completed.filename}</div>
                <div style={{color: 'var(--tx-3)', fontSize: 11, fontFamily: 'var(--ff-mono)', marginTop: 2}}>
                  {fmtBytes(state.completed.size)} · Đã tải về máy
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
