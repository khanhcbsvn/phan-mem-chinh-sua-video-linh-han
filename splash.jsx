// splash.jsx — Welcome screen (empty-state-aware)

function Splash({ onEnter, leaving, hasProjects = false }) {
  return (
    <div className={`splash ${leaving ? 'leaving' : ''}`} data-screen-label="01 Splash">
      <div className="splash-loader"><i /></div>

      <aside className="splash-sidebar">
        <div className="splash-brand">
          <div className="mark" />
          <div>
            <h1>AutoVideoEditor</h1>
            <small>Web Studio · 2026.1</small>
          </div>
        </div>

        <nav className="splash-nav">
          <div className="splash-nav-item active">
            <Icon.Plus /> Dự án mới
          </div>
          <div className="splash-nav-item">
            <Icon.Folder /> Mở dự án...
          </div>
          <div className="splash-nav-item">
            <Icon.Layers /> Preset xuất
          </div>
          <div className="splash-nav-item">
            <Icon.Sparkles /> AI Templates <span style={{marginLeft: 'auto', fontSize: 9, color: 'var(--tx-4)'}}>Pro</span>
          </div>
          <div className="splash-nav-item">
            <Icon.Settings /> Cài đặt
          </div>
        </nav>

        <div className="splash-foot">
          <div className="version">v2026.1 · Web (FFmpeg.wasm 0.12)</div>
          <div>Chạy hoàn toàn trên trình duyệt</div>
          <div>Không upload file lên server</div>
        </div>
      </aside>

      <main className="splash-main">
        <div className="splash-headline">
          <div>
            <h2>Bắt đầu một dự án video.</h2>
            <p>Kéo file vào panel trái, sắp xếp timeline, chọn filter, xuất MP4. Tất cả trong trình duyệt.</p>
          </div>
          <div className="splash-cta">
            <button className="primary" onClick={() => onEnter('blank')}>
              <Icon.Plus size={12} /> Vào editor
            </button>
          </div>
        </div>

        <div className="splash-section-title">
          <h3>Tính năng có sẵn</h3>
          <div className="rule" />
          <div className="count">Web Edition</div>
        </div>

        <div style={{
          display: 'grid', gridTemplateColumns: '1fr 1fr 1fr',
          gap: 14, marginBottom: 40,
        }}>
          <FeatureCard icon="📥" title="Import file thật"
                      desc="Kéo MP4 / MOV / WEBM / MP3 / JPG / PNG từ máy. File ở lại trong browser, không upload." />
          <FeatureCard icon="🎬" title="Timeline + Trim"
                      desc="Sắp xếp clip bằng drag-drop, cắt đầu cuối, xem preview ngay lập tức." />
          <FeatureCard icon="🎨" title="5 Color Filter"
                      desc="Cinematic / Vintage / Cool / Warm / B&W — preview real-time + baked khi xuất." />
          <FeatureCard icon="📝" title="Text overlay tiếng Việt"
                      desc="Be Vietnam Pro nhúng sẵn. Type chữ có dấu, baked vào MP4 khi xuất." />
          <FeatureCard icon="📤" title="Xuất MP4 trong trình duyệt"
                      desc="FFmpeg.wasm — H.264, preset YouTube/TikTok/Instagram. Không cần server." />
          <FeatureCard icon="🌐" title="Deploy trên Vercel"
                      desc="Static site đầy đủ. Push lên GitHub → import vào Vercel → có link công khai." />
        </div>

        <div className="splash-section-title">
          <h3>Preset xuất MP4</h3>
          <div className="rule" />
          <div className="count">{PRESETS.length} preset</div>
        </div>

        <div className="splash-presets">
          {PRESETS.map((p, i) => (
            <div key={i} className="splash-preset" onClick={() => onEnter('blank')}>
              <div className="preset-icon">{p.icon}</div>
              <div className="preset-name">{p.name}</div>
              <div className="preset-desc">{p.desc}</div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}

function FeatureCard({ icon, title, desc }) {
  return (
    <div style={{
      background: 'var(--bg-1)',
      border: '1px solid var(--bd-1)',
      borderRadius: 8,
      padding: 16,
      display: 'flex', flexDirection: 'column', gap: 8,
    }}>
      <div style={{fontSize: 22, lineHeight: 1}}>{icon}</div>
      <div style={{fontSize: 13, fontWeight: 600, color: 'var(--tx-1)'}}>{title}</div>
      <div style={{fontSize: 11.5, color: 'var(--tx-3)', lineHeight: 1.5}}>{desc}</div>
    </div>
  );
}

window.Splash = Splash;
