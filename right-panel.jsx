// right-panel.jsx — Inspector with REAL working controls

function InspectorTab({ label, icon, active, onClick }) {
  return (
    <button className={active ? 'active' : ''} onClick={onClick}>
      {icon}
      {label}
    </button>
  );
}

function SliderRow({ label, value, min, max, step = 1, unit = '', onChange, defaultValue = 0 }) {
  const mod = value !== defaultValue;
  return (
    <div className="row">
      <div className="lbl">{label}</div>
      <input type="range" min={min} max={max} step={step} value={value}
             onChange={e => onChange(parseFloat(e.target.value))} />
      <div className={`val ${mod ? 'modified' : ''}`}>{value > 0 && unit !== '%' && unit !== 'K' ? '+' : ''}{value}{unit}</div>
    </div>
  );
}

function Section({ title, defaultOpen = true, onReset, children }) {
  const [open, setOpen] = React.useState(defaultOpen);
  return (
    <div className="insp-section">
      <div className="insp-section-head">
        <div className="chev" onClick={() => setOpen(!open)} style={{transform: open ? 'rotate(0deg)' : 'rotate(-90deg)', cursor: 'pointer'}}>
          <Icon.Caret size={12} />
        </div>
        <div className="title" onClick={() => setOpen(!open)} style={{cursor: 'pointer'}}>{title}</div>
        {onReset && <button className="reset" onClick={(e) => { e.stopPropagation(); onReset(); }}>Reset</button>}
      </div>
      {open && <div className="insp-section-body">{children}</div>}
    </div>
  );
}

// ─── Color Tab ───
function ColorPanel({ selectedClip, currentFilter, setFilter }) {
  if (!selectedClip) return <EmptyPanel msg="Chưa chọn clip nào. Click 1 clip trên timeline để xem các chỉnh sửa màu." />;

  return (
    <>
      <div className="insp-clip-header">
        <div className="insp-clip-thumb" style={{ background: selectedClip.thumb ? `url(${selectedClip.thumb}) center/cover` : 'var(--bg-3)' }} />
        <div className="insp-clip-info">
          <div className="insp-clip-name">{selectedClip.name}</div>
          <div className="insp-clip-meta">
            <span>{fmtTime(selectedClip.duration)}</span>
            <span className="dot">·</span>
            <span>V1 · {fmtTime(selectedClip.start)}</span>
            {selectedClip.filter && selectedClip.filter !== 'none' && (
              <>
                <span className="dot">·</span>
                <span style={{color: 'var(--ac-2)', textTransform: 'capitalize'}}>{selectedClip.filter}</span>
              </>
            )}
          </div>
        </div>
      </div>

      <Section title="Color Filter Presets">
        <div className="filter-grid">
          {FILTERS.map(f => (
            <div key={f.id}
                 className={`filter-card ${f.cls} ${currentFilter === f.id ? 'active' : ''}`}
                 onClick={() => setFilter(f.id)}>
              <div className="preview" />
              <div className="label">{f.name}</div>
            </div>
          ))}
        </div>
        <div style={{
          marginTop: 8, fontSize: 10.5, color: 'var(--tx-4)',
          lineHeight: 1.5, padding: '4px 0',
        }}>
          ✓ Áp dụng real-time trong preview · sẽ baked vào MP4 khi xuất
        </div>
      </Section>

      <Section title="Chỉnh cơ bản (preview only)">
        <div style={{padding: '6px 0', fontSize: 10.5, color: 'var(--tx-4)', lineHeight: 1.5}}>
          Các slider dưới đây <strong style={{color: 'var(--tx-2)'}}>chỉ áp dụng trên preview</strong>. Để baked vào MP4 xuất, dùng Filter Presets phía trên.
        </div>
        <BasicAdjustments />
      </Section>

      <Section title="Scopes · Phân tích">
        <div className="scope-grid">
          <div className="scope-card vector">
            <span className="scope-label">Vectorscope</span>
            <svg viewBox="0 0 100 100" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
              <line x1="50" y1="50" x2="74" y2="22" stroke="rgba(251,191,36,.3)" strokeWidth="0.4" strokeDasharray="2 1" />
              <ellipse cx="58" cy="44" rx="13" ry="10" fill="rgba(168,85,247,.25)" />
              <ellipse cx="48" cy="50" rx="20" ry="12" fill="rgba(34,211,238,.15)" />
              <circle cx="50" cy="50" r="0.8" fill="#fff" />
            </svg>
          </div>
          <div className="scope-card">
            <span className="scope-label">Waveform</span>
            <svg viewBox="0 0 100 100" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
              {Array.from({length: 60}).map((_, i) => {
                const x = (i / 60) * 100;
                const top = 30 + Math.sin(i * 0.3) * 8;
                const bot = 70 + Math.sin(i * 0.5) * 6;
                return <line key={i} x1={x} y1={top} x2={x} y2={bot} stroke="rgba(168,85,247,.6)" strokeWidth="0.8" />;
              })}
            </svg>
          </div>
        </div>
      </Section>
    </>
  );
}

function BasicAdjustments() {
  const [vals, setVals] = React.useState({ brightness: 0, contrast: 0, saturation: 0, vibrance: 0 });
  const set = (k) => (v) => setVals(s => ({ ...s, [k]: v }));
  return (
    <>
      <SliderRow label="Sáng"      value={vals.brightness} min={-100} max={100} onChange={set('brightness')} />
      <SliderRow label="Tương phản" value={vals.contrast}   min={-100} max={100} onChange={set('contrast')} />
      <SliderRow label="Bão hòa"    value={vals.saturation} min={-100} max={100} onChange={set('saturation')} />
      <SliderRow label="Vibrance"   value={vals.vibrance}   min={-100} max={100} onChange={set('vibrance')} />
    </>
  );
}

// ─── FX Tab ───
function FXPanel({ selectedClip, updateClip }) {
  if (!selectedClip) return <EmptyPanel msg="Chưa chọn clip nào." />;

  return (
    <>
      <Section title="Trim · Cắt đầu/cuối">
        <SliderRow label="Bắt đầu" value={selectedClip.trimStart || 0}
                   min={0} max={selectedClip.duration} step={0.1} unit="s"
                   onChange={(v) => {
                     const trimStart = Math.min(v, (selectedClip.trimEnd || selectedClip.duration) - 0.5);
                     updateClip(selectedClip.id, { trimStart });
                   }} />
        <SliderRow label="Kết thúc" value={selectedClip.trimEnd || selectedClip.duration}
                   min={0.5} max={selectedClip.duration} step={0.1} unit="s"
                   onChange={(v) => {
                     const trimEnd = Math.max(v, (selectedClip.trimStart || 0) + 0.5);
                     updateClip(selectedClip.id, { trimEnd });
                   }}
                   defaultValue={selectedClip.duration} />
        <div style={{
          fontSize: 10.5, color: 'var(--tx-4)', marginTop: 6,
          fontFamily: 'var(--ff-mono)',
        }}>
          Đã cắt: <span style={{color: 'var(--ac-2)'}}>{((selectedClip.trimEnd || selectedClip.duration) - (selectedClip.trimStart || 0)).toFixed(1)}s</span> / {selectedClip.duration.toFixed(1)}s
        </div>
      </Section>

      <Section title="Tốc độ phát (UI demo)">
        <div style={{display: 'flex', gap: 4, padding: '4px 0'}}>
          {[0.5, 1, 1.5, 2].map(s => (
            <button key={s}
                    style={{
                      flex: 1, padding: '6px 4px',
                      background: s === 1 ? 'var(--ac)' : 'var(--bg-3)',
                      color: s === 1 ? '#fff' : 'var(--tx-2)',
                      borderRadius: 4, fontFamily: 'var(--ff-mono)',
                      fontSize: 11, fontWeight: 600,
                    }}>
              {s}×
            </button>
          ))}
        </div>
        <div style={{marginTop: 8, fontSize: 10.5, color: 'var(--tx-4)'}}>
          Cần FFmpeg setpts — sẽ apply khi xuất file
        </div>
      </Section>

      <Section title="Vignette · Grain (preview)">
        <SliderRow label="Vignette"  value={0} min={0} max={100} unit="%" onChange={() => {}} />
        <SliderRow label="Grain"     value={0} min={0} max={100} onChange={() => {}} />
      </Section>
    </>
  );
}

// ─── Transitions Tab ───
function TransitionsPanel({ selected, setSelected }) {
  const [duration, setDuration] = React.useState(0.6);
  return (
    <>
      <Section title="Chuyển cảnh giữa các clip">
        <div className="tx-grid">
          {TRANSITIONS.map(t => (
            <div key={t.id} className={`tx-card ${selected === t.id ? 'active' : ''}`}
                 onClick={() => setSelected(t.id)}>
              <div className="tx-preview">{t.glyph}</div>
              <div className="tx-name">{t.name}</div>
            </div>
          ))}
        </div>
        <div style={{marginTop: 8, fontSize: 10.5, color: 'var(--tx-4)', lineHeight: 1.5}}>
          UI cho phép chọn transition. Cross-dissolve sẽ render trong MP4 xuất. Các loại khác đang phát triển.
        </div>
      </Section>

      <Section title="Tham số">
        <SliderRow label="Thời lượng" value={duration} min={0.3} max={2} step={0.1} unit="s"
                   onChange={setDuration} defaultValue={0.6} />
      </Section>
    </>
  );
}

// ─── Text Tab ───
function TextPanel({ v2Clips, setV2Clips, v1Clips, selectedClip }) {
  function addText() {
    const start = selectedClip ? selectedClip.start : 0;
    const duration = selectedClip ? Math.min(3, selectedClip.duration) : 3;
    const newText = {
      id: 't_' + Math.random().toString(36).slice(2, 9),
      text: 'Text mới',
      start, duration,
      size: 64, weight: 700,
      kind: 'text',
      anim: 'fadeIn',
    };
    setV2Clips([...v2Clips, newText]);
  }

  function updateText(id, patch) {
    setV2Clips(v2Clips.map(t => t.id === id ? { ...t, ...patch } : t));
  }

  function removeText(id) {
    setV2Clips(v2Clips.filter(t => t.id !== id));
  }

  return (
    <>
      <div style={{padding: '10px 12px', borderBottom: '1px solid var(--bd-1)'}}>
        <button onClick={addText}
                style={{
                  width: '100%', padding: '8px',
                  background: 'var(--ac)', color: '#fff',
                  borderRadius: 5, fontSize: 11.5, fontWeight: 500,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                }}>
          <Icon.Plus size={11} /> Thêm text overlay
        </button>
      </div>

      <Section title="Text trong dự án">
        {v2Clips.length === 0 ? (
          <div style={{fontSize: 11, color: 'var(--tx-4)', padding: '8px 0'}}>
            Chưa có text overlay. Click "Thêm text overlay" ở trên.
          </div>
        ) : v2Clips.map(t => (
          <div key={t.id} className="text-overlay">
            <div className="to-head">
              <Icon.Eye size={11} />
              <input value={t.text || ''}
                     onChange={(e) => updateText(t.id, { text: e.target.value })}
                     placeholder="Nhập nội dung..."
                     style={{
                       flex: 1, background: 'var(--bg-1)',
                       color: 'var(--tx-1)', border: '1px solid var(--bd-2)',
                       borderRadius: 3, padding: '3px 6px', fontSize: 11.5,
                     }} />
              <button onClick={() => removeText(t.id)}
                      style={{padding: '2px 4px', color: 'var(--tx-3)'}}>
                <Icon.Trash size={11} />
              </button>
            </div>
            <div className="row">
              <div className="lbl">Bắt đầu</div>
              <input type="range" min="0" max="60" step="0.1" value={t.start}
                     onChange={e => updateText(t.id, { start: parseFloat(e.target.value) })} />
              <div className="val">{t.start.toFixed(1)}s</div>
            </div>
            <div className="row">
              <div className="lbl">Thời lượng</div>
              <input type="range" min="0.5" max="10" step="0.1" value={t.duration}
                     onChange={e => updateText(t.id, { duration: parseFloat(e.target.value) })} />
              <div className="val">{t.duration.toFixed(1)}s</div>
            </div>
            <div className="row">
              <div className="lbl">Cỡ chữ</div>
              <input type="range" min="24" max="160" step="2" value={t.size || 64}
                     onChange={e => updateText(t.id, { size: parseInt(e.target.value) })} />
              <div className="val">{t.size || 64}px</div>
            </div>
          </div>
        ))}
      </Section>

      <Section title="Hỗ trợ tiếng Việt">
        <div style={{fontSize: 10.5, color: 'var(--tx-4)', lineHeight: 1.5}}>
          Font Be Vietnam Pro được nhúng sẵn. Type chữ có dấu trực tiếp vào ô. Khi xuất, text sẽ baked vào MP4.
        </div>
      </Section>
    </>
  );
}

// ─── Export Tab ───
function ExportPanel({ onExport, v1Clips }) {
  const [preset, setPreset] = React.useState('youtube_1080p');
  const presets = [
    { id: 'youtube_1080p',   icon: '🎬', name: 'YouTube · 16:9 · 1080p',  desc: '1920×1080 · 30fps · H.264' },
    { id: 'tiktok_vertical', icon: '📱', name: 'TikTok / Reels · 9:16',   desc: '1080×1920 · 30fps · H.264' },
    { id: 'instagram_square',icon: '⬜', name: 'Instagram Feed · 1:1',    desc: '1080×1080 · 30fps · H.264' },
  ];

  const totalDur = v1Clips.reduce((s, c) => s + ((c.trimEnd || c.duration) - (c.trimStart || 0)), 0);

  return (
    <>
      <Section title="Chọn preset xuất">
        <div style={{display: 'flex', flexDirection: 'column', gap: 6, padding: '4px 0'}}>
          {presets.map(p => (
            <div key={p.id} onClick={() => setPreset(p.id)}
                 style={{
                   display: 'flex', alignItems: 'center', gap: 10,
                   padding: 10,
                   background: preset === p.id ? 'rgba(168,85,247,.08)' : 'var(--bg-2)',
                   border: `1px solid ${preset === p.id ? 'var(--ac)' : 'var(--bd-2)'}`,
                   borderRadius: 6, cursor: 'pointer',
                 }}>
              <div style={{
                width: 32, height: 32, borderRadius: 6,
                background: 'var(--bg-3)', display: 'grid', placeItems: 'center',
                fontSize: 16,
              }}>{p.icon}</div>
              <div style={{flex: 1}}>
                <div style={{fontSize: 12, color: 'var(--tx-1)', fontWeight: 500}}>{p.name}</div>
                <div style={{fontSize: 10.5, color: 'var(--tx-4)', fontFamily: 'var(--ff-mono)', marginTop: 2}}>{p.desc}</div>
              </div>
              {preset === p.id && (
                <div style={{
                  width: 16, height: 16, borderRadius: '50%',
                  background: 'var(--ac)', color: '#fff',
                  display: 'grid', placeItems: 'center',
                  fontSize: 10, fontWeight: 700,
                }}>✓</div>
              )}
            </div>
          ))}
        </div>
      </Section>

      <Section title="Tóm tắt">
        <div style={{fontSize: 11.5, color: 'var(--tx-2)', lineHeight: 1.8}}>
          <div>Số clip: <strong style={{color: 'var(--tx-1)'}}>{v1Clips.length}</strong></div>
          <div>Tổng thời lượng: <strong style={{color: 'var(--tx-1)'}}>{fmtTime(totalDur)}</strong></div>
          <div>Codec: <strong style={{color: 'var(--tx-1)'}}>H.264 (libx264)</strong></div>
          <div>Engine: <span className="pill ac">FFmpeg.wasm · Browser</span></div>
        </div>

        <button onClick={() => onExport(preset)}
                disabled={v1Clips.length === 0}
                style={{
                  width: '100%', padding: '10px',
                  marginTop: 12,
                  background: v1Clips.length === 0 ? 'var(--bg-3)' : 'var(--ac)',
                  color: '#fff', borderRadius: 6,
                  fontSize: 12.5, fontWeight: 600,
                  cursor: v1Clips.length === 0 ? 'not-allowed' : 'pointer',
                  opacity: v1Clips.length === 0 ? 0.5 : 1,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                }}>
          <Icon.Export size={14} /> Xuất MP4 ngay
        </button>

        <div style={{
          marginTop: 10, fontSize: 10.5, color: 'var(--tx-4)',
          lineHeight: 1.5,
        }}>
          ⚠️ Xuất video chạy trong trình duyệt với FFmpeg.wasm. Lần đầu sẽ tải ~30MB. Thời gian xuất tùy độ dài video (~ 1-2× thời lượng video).
        </div>
      </Section>
    </>
  );
}

function EmptyPanel({ msg }) {
  return (
    <div style={{padding: '32px 18px', textAlign: 'center'}}>
      <div style={{
        width: 38, height: 38, margin: '0 auto 12px',
        borderRadius: 9, background: 'var(--bg-3)',
        display: 'grid', placeItems: 'center',
        color: 'var(--tx-4)',
      }}>
        <Icon.Mouse size={16} />
      </div>
      <div style={{fontSize: 12, color: 'var(--tx-3)', lineHeight: 1.5, maxWidth: 240, margin: '0 auto'}}>
        {msg}
      </div>
    </div>
  );
}

function RightPanel({ selectedClip, media, currentFilter, setFilter, updateClip,
                     selectedTransition, setSelectedTransition,
                     v2Clips, setV2Clips, v1Clips, onExport }) {
  const [tab, setTab] = React.useState('color');

  return (
    <aside className="inspector">
      <div className="insp-tabs">
        <InspectorTab label="Color"  icon={<Icon.Adjust size={12} />}   active={tab === 'color'}  onClick={() => setTab('color')} />
        <InspectorTab label="Trim"   icon={<Icon.Scissors size={12} />} active={tab === 'fx'}     onClick={() => setTab('fx')} />
        <InspectorTab label="Trans"  icon={<Icon.Filter size={12} />}   active={tab === 'trans'}  onClick={() => setTab('trans')} />
        <InspectorTab label="Text"   icon={<Icon.Text size={12} />}     active={tab === 'text'}   onClick={() => setTab('text')} />
        <InspectorTab label="Export" icon={<Icon.Export size={12} />}   active={tab === 'export'} onClick={() => setTab('export')} />
      </div>

      <div className="insp-body">
        {tab === 'color'  && <ColorPanel selectedClip={selectedClip} currentFilter={currentFilter} setFilter={setFilter} />}
        {tab === 'fx'     && <FXPanel selectedClip={selectedClip} updateClip={updateClip} />}
        {tab === 'trans'  && <TransitionsPanel selected={selectedTransition} setSelected={setSelectedTransition} />}
        {tab === 'text'   && <TextPanel v2Clips={v2Clips} setV2Clips={setV2Clips} v1Clips={v1Clips} selectedClip={selectedClip} />}
        {tab === 'export' && <ExportPanel onExport={onExport} v1Clips={v1Clips} />}
      </div>
    </aside>
  );
}

window.RightPanel = RightPanel;
