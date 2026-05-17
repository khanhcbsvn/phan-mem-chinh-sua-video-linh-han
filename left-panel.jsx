// left-panel.jsx — Media bin with REAL file import (drag-drop + button)

function LeftPanel({ media, selectedMedia, setSelectedMedia, onImport, importing }) {
  const [tab, setTab] = React.useState('all');
  const [query, setQuery] = React.useState('');
  const [dragOver, setDragOver] = React.useState(false);
  const fileInputRef = React.useRef(null);

  const filtered = media.filter(m => {
    if (tab === 'video' && m.kind !== 'video') return false;
    if (tab === 'image' && m.kind !== 'image') return false;
    if (tab === 'audio' && m.kind !== 'audio') return false;
    if (query && !m.name.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  const counts = {
    all: media.length,
    video: media.filter(m => m.kind === 'video').length,
    image: media.filter(m => m.kind === 'image').length,
    audio: media.filter(m => m.kind === 'audio').length,
  };

  function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files.length) onImport(e.dataTransfer.files);
  }

  return (
    <aside className="panel"
           onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
           onDragLeave={() => setDragOver(false)}
           onDrop={handleDrop}>
      <div className="panel-header">
        Media Bin
        <span className="count">{media.length}</span>
        <div className="spacer" />
        <button className="icon" title="Import" onClick={() => fileInputRef.current?.click()}><Icon.Plus /></button>
        <button className="icon" title="Cài đặt"><Icon.Settings /></button>
      </div>

      <input ref={fileInputRef} type="file" multiple
             accept="video/*,audio/*,image/*"
             style={{display: 'none'}}
             onChange={(e) => { if (e.target.files.length) onImport(e.target.files); e.target.value=''; }} />

      <div className="media-tabs">
        <button className={`media-tab ${tab === 'all' ? 'active' : ''}`} onClick={() => setTab('all')}>
          Tất cả <span className="badge">{counts.all}</span>
        </button>
        <button className={`media-tab ${tab === 'video' ? 'active' : ''}`} onClick={() => setTab('video')}>
          <Icon.Video size={11} /> {counts.video}
        </button>
        <button className={`media-tab ${tab === 'image' ? 'active' : ''}`} onClick={() => setTab('image')}>
          <Icon.Image size={11} /> {counts.image}
        </button>
        <button className={`media-tab ${tab === 'audio' ? 'active' : ''}`} onClick={() => setTab('audio')}>
          <Icon.Music size={11} /> {counts.audio}
        </button>
      </div>

      <div className="media-search">
        <Icon.Search size={12} />
        <input placeholder="Tìm trong clip..." value={query} onChange={e => setQuery(e.target.value)} />
        <span className="kbd">⌘F</span>
      </div>

      <div className="media-bin" style={dragOver ? {background: 'rgba(168,85,247,.06)'} : {}}>
        {media.length === 0 ? (
          <EmptyDropZone onClick={() => fileInputRef.current?.click()} importing={importing} />
        ) : (
          <div className="media-list">
            {filtered.map(m => (
              <div key={m.id}
                   className={`media-item ${selectedMedia === m.id ? 'selected' : ''}`}
                   onClick={() => setSelectedMedia(m.id)}>
                <div className="media-thumb" style={{
                  background: m.thumb ? `url(${m.thumb}) center/cover` : 'var(--bg-3)',
                }}>
                  {!m.thumb && (
                    <div style={{position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', color: 'var(--tx-4)'}}>
                      {m.kind === 'audio' ? <Icon.Music size={14} /> : <Icon.Video size={14} />}
                    </div>
                  )}
                  <span className="duration">{fmtTime(m.duration)}</span>
                </div>
                <div className="media-meta">
                  <div className="media-name">{m.name}</div>
                  <div className="media-sub">
                    <span>{m.kind === 'audio' ? 'AUDIO' : m.width ? `${m.width}×${m.height}` : m.kind.toUpperCase()}</span>
                    <span className="dot">·</span>
                    <span>{fmtBytes(m.size)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="ai-panel">
        <div className="ai-panel-head">
          <span className="pulse" />
          AI Gợi ý · Sắp ra mắt
        </div>

        <div className="ai-suggestion">
          <div className="title">
            <Icon.Wand size={12} /> Cắt theo nhịp 120 BPM
          </div>
          <div className="desc">Tính năng AI sẽ phát hành ở phiên bản Pro. Tự cắt cảnh khớp beat nhạc nền.</div>
          <div className="actions">
            <button>Premium</button>
          </div>
        </div>

        <div className="ai-suggestion">
          <div className="title">
            <Icon.Mic size={12} /> Auto-caption tiếng Việt
          </div>
          <div className="desc">Whisper AI tạo phụ đề tự động — cần API key. Cấu hình trong Cài đặt.</div>
          <div className="actions">
            <button>Premium</button>
          </div>
        </div>
      </div>
    </aside>
  );
}

function EmptyDropZone({ onClick, importing }) {
  return (
    <div onClick={onClick} style={{
      margin: 10,
      padding: '32px 16px',
      background: 'var(--bg-2)',
      border: '1.5px dashed var(--bd-3)',
      borderRadius: 8,
      textAlign: 'center',
      cursor: 'pointer',
      transition: '0.15s',
    }}>
      <div style={{
        width: 44, height: 44,
        margin: '0 auto 10px',
        borderRadius: 11,
        background: 'rgba(168,85,247,.08)',
        display: 'grid', placeItems: 'center',
        color: 'var(--ac-2)',
      }}>
        {importing ? <Spinner /> : <Icon.Plus size={20} />}
      </div>
      <div style={{fontSize: 13, color: 'var(--tx-1)', fontWeight: 500, marginBottom: 4}}>
        {importing ? 'Đang nhập...' : 'Kéo file vào đây'}
      </div>
      <div style={{fontSize: 11, color: 'var(--tx-3)', lineHeight: 1.5}}>
        Hoặc click để chọn từ máy.<br />
        MP4 · MOV · MP3 · JPG · PNG
      </div>
    </div>
  );
}

function Spinner() {
  return (
    <div style={{
      width: 18, height: 18,
      border: '2px solid var(--bg-4)',
      borderTopColor: 'var(--ac)',
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite',
    }} />
  );
}

// Inject spin keyframe once
if (typeof document !== 'undefined' && !document.getElementById('spin-kf')) {
  const s = document.createElement('style');
  s.id = 'spin-kf';
  s.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
  document.head.appendChild(s);
}

window.LeftPanel = LeftPanel;
