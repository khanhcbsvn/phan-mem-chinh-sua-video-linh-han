// timeline.jsx — Timeline with drag-reorder using REAL clip data

const TL_PX_PER_SEC_BASE = 28;

function Timeline({
  v1Clips, setV1Clips, v2Clips, a1Clips, media,
  selectedClip, setSelectedClip, onRemoveClip,
  zoom, setZoom, showBeats, setShowBeats,
  currentTime, setCurrentTime, totalTime
}) {
  const pxPerSec = TL_PX_PER_SEC_BASE * zoom;
  const totalPx = Math.max(totalTime * pxPerSec, 800);

  const [dragIdx, setDragIdx] = React.useState(null);
  const [hoverIdx, setHoverIdx] = React.useState(null);
  const trackRef = React.useRef(null);

  function moveClip(from, to) {
    if (from === to || to < 0 || to >= v1Clips.length) return;
    const next = [...v1Clips];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    let t = 0;
    const recomputed = next.map(c => {
      const updated = { ...c, start: t };
      t += c.duration;
      return updated;
    });
    setV1Clips(recomputed);
  }

  // Click on track area = scrub
  function handleTrackClick(e) {
    if (!trackRef.current) return;
    const rect = trackRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left + trackRef.current.scrollLeft;
    const t = Math.max(0, Math.min(totalTime, x / pxPerSec));
    setCurrentTime(t);
  }

  // Ruler ticks
  const tickCount = Math.ceil(totalTime) + 2;
  const ticks = [];
  for (let i = 0; i < tickCount; i++) {
    const major = i % 5 === 0;
    const mm = Math.floor(i / 60);
    const ss = (i % 60).toString().padStart(2,'0');
    ticks.push(
      <div key={i} className={`tick ${major ? 'major' : ''}`} style={{ width: pxPerSec, minWidth: pxPerSec }}>
        {major ? `${mm}:${ss}` : ''}
      </div>
    );
  }

  const hasClips = v1Clips.length > 0;

  return (
    <section className="timeline" data-screen-label="Timeline">
      <div className="tl-toolbar">
        <button className="tl-btn" title="Chọn"><Icon.Mouse size={12} /></button>
        <button className="tl-btn" title="Cắt clip"><Icon.Scissors size={12} /> Cắt</button>
        <button className="tl-btn" title="Xóa clip đã chọn"
                onClick={() => selectedClip && onRemoveClip(selectedClip)}>
          <Icon.Trash size={12} />
        </button>
        <span className="sep" />
        <button className={`tl-btn ${showBeats ? 'active' : ''}`} onClick={() => setShowBeats(!showBeats)}>
          <Icon.Magnet size={12} /> Beat-snap
        </button>
        <span className="sep" />
        <span className="tl-btn" style={{cursor: 'default'}}>
          <span className="pill ac">{v1Clips.length} clip</span>
          {v2Clips.length > 0 && <span className="pill" style={{marginLeft: 4}}>{v2Clips.length} text</span>}
          {a1Clips.length > 0 && <span className="pill green" style={{marginLeft: 4}}>{a1Clips.length} audio</span>}
        </span>
        <div className="spacer" />
        <div className="zoom">
          <span>Zoom</span>
          <input type="range" min="0.4" max="3" step="0.1" value={zoom}
                 onChange={e => setZoom(parseFloat(e.target.value))} />
          <span style={{minWidth: 36, textAlign: 'right'}}>{(zoom * 100).toFixed(0)}%</span>
        </div>
      </div>

      <div className="tl-body">
        <div className="tl-tracks-labels">
          <div style={{height: 22, background: 'var(--bg-2)', borderBottom: '1px solid var(--bd-1)'}} />
          {v2Clips.length > 0 && (
            <div className="tl-track-label">
              <span className="ttype v">V2</span>
              <span className="tname">Text</span>
              <div className="tctrls">
                <button className="solo">S</button>
                <button className="mute">M</button>
              </div>
            </div>
          )}
          <div className="tl-track-label">
            <span className="ttype v">V1</span>
            <span className="tname">Video</span>
            <div className="tctrls">
              <button className="solo">S</button>
              <button className="mute">M</button>
              <button className="lock"><Icon.Unlock size={9} /></button>
            </div>
          </div>
          {a1Clips.length > 0 && (
            <div className="tl-track-label audio">
              <span className="ttype a">A1</span>
              <span className="tname">Music</span>
              <div className="tctrls">
                <button className="solo">S</button>
                <button className="mute">M</button>
              </div>
            </div>
          )}
        </div>

        <div className="tl-tracks" ref={trackRef} onClick={handleTrackClick} style={{ position: 'relative' }}>
          <div className="tl-ruler" style={{ width: totalPx }}>
            {ticks}
          </div>

          {v2Clips.length > 0 && (
            <div className="tl-row" style={{ width: totalPx }}>
              {v2Clips.map(tc => (
                <div key={tc.id}
                     className={`tl-clip ${selectedClip === tc.id ? 'selected' : ''}`}
                     style={{
                       left: tc.start * pxPerSec,
                       width: tc.duration * pxPerSec,
                       background: 'linear-gradient(180deg, rgba(251,191,36,.2), rgba(251,191,36,.08))',
                       borderColor: 'rgba(251,191,36,.4)'
                     }}
                     onClick={(e) => { e.stopPropagation(); setSelectedClip(tc.id); }}>
                  <div className="tl-clip-head" style={{ background: 'rgba(251,191,36,.18)'}}>
                    <span className="tag" style={{color: 'var(--amber)'}}>Tx</span>
                    <span className="name">{tc.text || tc.name}</span>
                  </div>
                  <div className="tl-clip-body" style={{ background: 'rgba(251,191,36,.04)'}}>
                    <div style={{
                      padding: '4px 6px', fontSize: 9, color: 'var(--amber)',
                      fontFamily: 'var(--ff-mono)',
                    }}>
                      {tc.anim || 'fadeIn'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* V1 — video clips, draggable */}
          <div className="tl-row" style={{ width: totalPx }}
               onDragOver={(e) => e.preventDefault()}>
            {!hasClips && (
              <div style={{
                position: 'absolute', left: '50%', top: '50%',
                transform: 'translate(-50%, -50%)',
                fontSize: 11.5, color: 'var(--tx-4)',
                fontStyle: 'italic',
              }}>
                Kéo file vào media bin (bên trái) để bắt đầu...
              </div>
            )}
            {v1Clips.map((c, idx) => {
              const isHover = hoverIdx === idx && dragIdx !== null && dragIdx !== idx;
              const m = media.find(mm => mm.id === c.mediaId);
              const thumb = c.thumb || m?.thumb;
              return (
                <React.Fragment key={c.id}>
                  <div className={`tl-clip ${selectedClip === c.id ? 'selected' : ''} ${dragIdx === idx ? 'dragging' : ''} ${isHover ? 'drop-target' : ''}`}
                       draggable
                       onDragStart={(e) => { setDragIdx(idx); e.dataTransfer.effectAllowed = 'move'; e.stopPropagation(); }}
                       onDragEnd={() => { setDragIdx(null); setHoverIdx(null); }}
                       onDragEnter={(e) => { e.preventDefault(); if (dragIdx !== null) setHoverIdx(idx); }}
                       onDragOver={(e) => e.preventDefault()}
                       onDrop={(e) => {
                         e.preventDefault();
                         if (dragIdx !== null && dragIdx !== idx) moveClip(dragIdx, idx);
                         setDragIdx(null); setHoverIdx(null);
                       }}
                       onClick={(e) => { e.stopPropagation(); setSelectedClip(c.id); }}
                       style={{ left: c.start * pxPerSec, width: c.duration * pxPerSec }}>
                    <div className="tl-clip-head">
                      <span className="tag">{c.kind === 'image' ? 'IMG' : 'V'}</span>
                      <span className="name">{c.name}</span>
                      {c.filter && c.filter !== 'none' && (
                        <span style={{
                          fontSize: 8, color: 'var(--ac-2)',
                          fontFamily: 'var(--ff-mono)', textTransform: 'uppercase',
                          letterSpacing: '0.04em',
                          background: 'rgba(168,85,247,.2)',
                          padding: '0 3px', borderRadius: 2,
                        }}>
                          {c.filter}
                        </span>
                      )}
                    </div>
                    <div className="tl-clip-body">
                      <div className="tl-clip-thumbs">
                        {thumb ? (
                          Array.from({length: Math.max(2, Math.floor(c.duration))}).map((_, i) => (
                            <div key={i} className="thumb"
                                 style={{
                                   background: `url(${thumb}) center/cover`,
                                   filter: `brightness(${0.85 + (i * 0.05)})`,
                                 }} />
                          ))
                        ) : (
                          <div className="thumb" style={{flex: 1, background: 'var(--bg-4)'}} />
                        )}
                      </div>
                    </div>
                  </div>
                </React.Fragment>
              );
            })}
          </div>

          {/* A1 — audio */}
          {a1Clips.length > 0 && (
            <div className="tl-row audio" style={{ width: totalPx, position: 'relative' }}>
              {a1Clips.map(ac => (
                <div key={ac.id}
                     className={`tl-clip audio ${selectedClip === ac.id ? 'selected' : ''}`}
                     onClick={(e) => { e.stopPropagation(); setSelectedClip(ac.id); }}
                     style={{ left: ac.start * pxPerSec, width: ac.duration * pxPerSec }}>
                  <div className="tl-clip-head">
                    <span className="tag">A</span>
                    <span className="name">{ac.name}</span>
                  </div>
                  <div className="tl-clip-body" style={{ background: 'rgba(34,211,238,.06)'}}>
                    <div className="waveform">
                      {Array.from({length: Math.floor(ac.duration * 8)}).map((_, i) => {
                        const beat = (i * 0.125) % 0.5 < 0.125;
                        const h = beat ? 18 + Math.sin(i * 0.7) * 6 : 6 + Math.abs(Math.sin(i * 1.3)) * 8;
                        return <i key={i} style={{ height: h, opacity: beat ? 0.95 : 0.5 }} />;
                      })}
                    </div>
                  </div>
                </div>
              ))}

              {showBeats && (
                <div className="tl-beats">
                  {Array.from({length: Math.floor(totalTime * 2)}, (_, i) => ({
                    t: i * 0.5,
                    strong: i % 4 === 0
                  })).map((b, i) => (
                    <i key={i} className={b.strong ? 'strong' : ''}
                       style={{ left: b.t * pxPerSec }} />
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="tl-playhead" style={{ left: currentTime * pxPerSec }} />
        </div>
      </div>
    </section>
  );
}

window.Timeline = Timeline;
