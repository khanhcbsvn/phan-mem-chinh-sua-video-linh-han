# AutoVideoEditor — Web Edition 🎬

Trình chỉnh sửa video chạy hoàn toàn trong trình duyệt. Xuất MP4 thật bằng FFmpeg.wasm. Deploy trên Vercel.

![Tech](https://img.shields.io/badge/React-18-61dafb) ![FFmpeg](https://img.shields.io/badge/FFmpeg.wasm-0.12-007ACC) ![Vercel](https://img.shields.io/badge/Deploy-Vercel-black)

---

## ✨ Tính năng

- 📥 **Import file thật** — kéo thả MP4 / MOV / WEBM / MP3 / WAV / JPG / PNG
- 🎬 **Timeline drag-and-drop** — sắp xếp lại thứ tự clip, trim đầu cuối
- 🎨 **5 Color filter** — Cinematic / Vintage / Cool / Warm / B&W, preview real-time và baked vào file xuất
- 📝 **Text overlay tiếng Việt** — Be Vietnam Pro nhúng sẵn
- 📤 **Xuất MP4 trong browser** — FFmpeg.wasm, presets YouTube/TikTok/Instagram
- 🌐 **Hoàn toàn client-side** — file KHÔNG upload lên server, riêng tư tuyệt đối

## 🚀 Deploy lên Vercel (3 bước)

### Bước 1: Push code lên GitHub

```bash
# Clone hoặc tải project về máy, sau đó:
cd phần-mềm-chỉnh-sửa-tự-động-video
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/TÊN-CỦA-BẠN/auto-video-editor.git
git push -u origin main
```

### Bước 2: Import vào Vercel

1. Đăng nhập [vercel.com](https://vercel.com) (dùng GitHub account)
2. Click **"Add New..." → "Project"**
3. Chọn repo **auto-video-editor** vừa push
4. **Framework Preset:** chọn **"Other"** (vì đây là static HTML, không phải Next.js)
5. **Build Command:** để trống
6. **Output Directory:** để trống (Vercel sẽ serve từ root)
7. Click **Deploy**

### Bước 3: Hoàn tất

Sau 30-60 giây, Vercel sẽ cho link `https://auto-video-editor-XXX.vercel.app`. Mở link là dùng được ngay.

> ⚠️ **Quan trọng:** File `vercel.json` đã setup sẵn headers `COOP` / `COEP` cần thiết để FFmpeg.wasm chạy được. **KHÔNG xóa file này** — nếu xóa, tính năng xuất MP4 sẽ hỏng.

## 🖥️ Chạy local (test trước khi deploy)

⚠️ **Không mở trực tiếp `index.html` bằng double-click** — sẽ không xuất MP4 được do thiếu headers.

Dùng một static server với headers đúng:

```bash
# Cách 1: dùng npx (cần Node.js)
npx serve . --cors

# Cách 2: dùng Python với header proxy
python3 -m http.server 8000
# Mở http://localhost:8000

# Cách 3 (CHẠY ĐƯỢC FFmpeg.wasm — khuyên dùng): tạo file server.py:
```

```python
# server.py — Python static server with COOP/COEP headers
from http.server import HTTPServer, SimpleHTTPRequestHandler

class CrossOriginIsolatedHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cross-Origin-Opener-Policy', 'same-origin')
        self.send_header('Cross-Origin-Embedder-Policy', 'require-corp')
        super().end_headers()

if __name__ == '__main__':
    HTTPServer(('localhost', 8000), CrossOriginIsolatedHandler).serve_forever()
```

Rồi chạy `python3 server.py` và mở [http://localhost:8000](http://localhost:8000).

## 🎯 Cách sử dụng

1. **Mở app** → màn hình chào → click **"Vào editor"**
2. **Import file** → kéo file video/audio/ảnh vào panel **MEDIA BIN** (trái), hoặc click **Import**
3. **Sắp xếp clip** trên timeline (kéo qua-lại để đổi thứ tự)
4. **Chọn filter** ở panel **Color** (phải)
5. **Trim** clip ở tab **Trim** (cắt đầu/cuối bằng slider)
6. **Thêm text** ở tab **Text** (hỗ trợ tiếng Việt có dấu)
7. **Xuất MP4** — click **"Xuất MP4"** ở topbar, hoặc vào tab **Export** chọn preset
8. File MP4 tự tải về máy sau khi xuất xong

## ⚙️ Cấu trúc file

```
/
├── index.html              # Entry point
├── styles.css              # Toàn bộ styling (dark slate theme)
├── engine.jsx              # FFmpeg.wasm + file I/O + thumbnail extraction
├── app.jsx                 # Root React app + state
├── topbar.jsx              # Thanh công cụ trên cùng
├── splash.jsx              # Màn hình chào
├── left-panel.jsx          # Media bin (import + danh sách file)
├── preview.jsx             # Preview video + transport controls
├── timeline.jsx            # Timeline + drag-reorder
├── right-panel.jsx         # Inspector (Color/Trim/Trans/Text/Export)
├── icons.jsx               # SVG icons
├── data.jsx                # Static lookup (filters, transitions, presets)
├── tweaks-panel.jsx        # Tweaks panel framework
├── vercel.json             # Vercel config — COOP/COEP headers (BẮT BUỘC)
└── .gitignore
```

Không cần build step. Toàn bộ chạy bằng **React + Babel CDN** — push code lên là chạy.

## 🧪 Giới hạn / Lưu ý

| Tính năng | Trạng thái | Ghi chú |
|---|---|---|
| Import / preview / timeline | ✅ | Hoạt động tốt |
| 5 color filter (Cinematic/Vintage/Cool/Warm/BW) | ✅ | Preview CSS + baked vào MP4 khi xuất |
| Drag reorder timeline | ✅ | Kéo clip để đổi thứ tự |
| Trim đầu/cuối | ✅ | Slider trong tab Trim, baked khi xuất |
| Text overlay tiếng Việt | ✅ | Be Vietnam Pro nhúng từ Google Fonts |
| Xuất MP4 | ✅ | FFmpeg.wasm — cần Chrome/Edge/Firefox mới |
| AI auto-caption | ⏳ | Cần API key Whisper (chưa nối) |
| Beat sync 120 BPM | ⏳ | Chưa có (cần librosa-equivalent) |
| Stabilize / Optical flow | ❌ | Quá nặng cho browser |
| 4K real-time | ❌ | Browser memory limit — khuyên dùng 1080p |

**Lần đầu xuất MP4:** Sẽ tải FFmpeg.wasm (~30MB). Có thể mất 30-60s. Các lần sau cached.

**File quá lớn:** FFmpeg.wasm dùng RAM của trình duyệt. Khuyên dùng file <500MB. File 4K dài 5+ phút có thể out-of-memory.

**Trình duyệt:** Cần Chrome 91+, Edge 91+, Firefox 89+, Safari 16.4+. SharedArrayBuffer cần được kích hoạt — `vercel.json` đã setup sẵn headers.

## 🛠 Tech Stack

- **React 18** (CDN, không cần build)
- **Babel Standalone** (transpile JSX trong browser — production có thể precompile)
- **FFmpeg.wasm 0.12** (xử lý video trong browser)
- **Be Vietnam Pro + Geist Mono** (Google Fonts)

## 📄 License

MIT — dùng tự do cho cá nhân và thương mại.

## 🤝 Đóng góp

PR welcome. Đặc biệt cần:
- More transitions (slide / wipe / zoom — hiện chỉ cross-dissolve)
- Speed control export (FFmpeg setpts)
- AI auto-caption tích hợp Whisper API
- Beat sync sử dụng Web Audio API

---

Made with ☕ in Vietnam 🇻🇳
