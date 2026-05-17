// topbar.jsx

function Topbar({ onExport, onImport }) {
  return (
    <header className="topbar">
      <div className="logo">
        <div className="logo-mark" />
        <div className="logo-text">
          AutoVideoEditor
          <small>Web Studio · Vercel</small>
        </div>
      </div>

      <div className="topbar-menus">
        <button>File</button>
        <button>Sửa</button>
        <button>Clip</button>
        <button>Hiệu ứng</button>
        <button>Màu</button>
        <button>Trợ giúp</button>
      </div>

      <div className="topbar-center">
        <span className="save-dot" />
        <span className="proj-name">Dự án mới</span>
        <span className="proj-sep">/</span>
        <span className="proj-meta">1080p · 30 fps · WebM/MP4</span>
      </div>

      <div className="topbar-right">
        <button className="btn" onClick={onImport}>
          <Icon.Plus size={12} /> Import
        </button>
        <button className="btn">
          <Icon.Save size={12} /> Lưu
        </button>
        <button className="btn btn-primary" onClick={onExport}>
          <Icon.Export size={12} /> Xuất MP4
        </button>
      </div>
    </header>
  );
}

window.Topbar = Topbar;
