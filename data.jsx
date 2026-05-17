// data.jsx — Static reference data (filters, transitions, presets — empty media list)

const FILTERS = [
  { id: 'none',      name: 'Gốc',        cls: '' },
  { id: 'cinematic', name: 'Cinematic',  cls: 'cinematic' },
  { id: 'vintage',   name: 'Vintage',    cls: 'vintage' },
  { id: 'cool',      name: 'Cool',       cls: 'cool' },
  { id: 'warm',      name: 'Warm',       cls: 'warm' },
  { id: 'bw',        name: 'B & W',      cls: 'bw' },
];

const TRANSITIONS = [
  { id: 'cross',  name: 'Cross Dissolve',  glyph: '⇄' },
  { id: 'fadeb',  name: 'Fade to Black',   glyph: '▮' },
  { id: 'fadew',  name: 'Fade to White',   glyph: '▯' },
  { id: 'slideL', name: 'Slide Left',      glyph: '←' },
  { id: 'slideR', name: 'Slide Right',     glyph: '→' },
  { id: 'slideU', name: 'Slide Up',        glyph: '↑' },
  { id: 'slideD', name: 'Slide Down',      glyph: '↓' },
  { id: 'zoomI',  name: 'Zoom In',         glyph: '◉' },
  { id: 'zoomO',  name: 'Zoom Out',        glyph: '○' },
  { id: 'wipeH',  name: 'Wipe Horizontal', glyph: '⇏' },
  { id: 'wipeV',  name: 'Wipe Vertical',   glyph: '⇕' },
];

const PRESETS = [
  { icon: '🎬', name: 'YouTube',    desc: '16:9 · 1080p · H.264' },
  { icon: '📱', name: 'TikTok',     desc: '9:16 · 1080p · H.264' },
  { icon: '⬜', name: 'Instagram',  desc: '1:1 · 1080p · H.264' },
  { icon: '🎞', name: '4K',         desc: '16:9 · 2160p · slow' },
];

Object.assign(window, { FILTERS, TRANSITIONS, PRESETS });
