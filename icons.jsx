// icons.jsx — Inline SVG icons (24x24 stroke 1.6 unless noted)

const ico = (path, size = 14, sw = 1.6) => (props) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
       strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" {...props}>
    {path}
  </svg>
);

const Icon = {
  Folder:   ico(<><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z"/></>),
  Video:    ico(<><rect x="3" y="6" width="14" height="12" rx="2"/><path d="m17 10 4-2v8l-4-2z"/></>),
  Image:    ico(<><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-11 11"/></>),
  Music:    ico(<><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></>),
  Text:     ico(<><path d="M4 7V5h16v2"/><path d="M9 5v14"/><path d="M15 5v14"/><path d="M6 19h12"/></>),
  Plus:     ico(<><path d="M12 5v14M5 12h14"/></>),
  Search:   ico(<><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></>),
  Settings: ico(<><circle cx="12" cy="12" r="3"/><path d="M12 1v3M12 20v3M4.22 4.22l2.12 2.12M17.66 17.66l2.12 2.12M1 12h3M20 12h3M4.22 19.78l2.12-2.12M17.66 6.34l2.12-2.12"/></>),
  Play:     ico(<><polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/></>),
  Pause:    ico(<><rect x="6" y="4" width="4" height="16" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" fill="currentColor" stroke="none"/></>),
  StepBack: ico(<><polygon points="19 4 7 12 19 20 19 4" fill="currentColor" stroke="none"/><rect x="3" y="4" width="2" height="16" fill="currentColor" stroke="none"/></>),
  StepFwd:  ico(<><polygon points="5 4 17 12 5 20 5 4" fill="currentColor" stroke="none"/><rect x="19" y="4" width="2" height="16" fill="currentColor" stroke="none"/></>),
  Rewind:   ico(<><polygon points="11 19 2 12 11 5 11 19" fill="currentColor" stroke="none"/><polygon points="22 19 13 12 22 5 22 19" fill="currentColor" stroke="none"/></>),
  Forward:  ico(<><polygon points="13 19 22 12 13 5 13 19" fill="currentColor" stroke="none"/><polygon points="2 19 11 12 2 5 2 19" fill="currentColor" stroke="none"/></>),
  Scissors: ico(<><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.12 15.88M14.47 14.48 20 20M8.12 8.12 12 12"/></>),
  Magnet:   ico(<><path d="M6 14V7a6 6 0 1 1 12 0v7"/><path d="M6 14v3a3 3 0 0 0 6 0v-3M12 14v3a3 3 0 0 0 6 0v-3"/></>),
  Sparkles: ico(<><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6 7.7 7.7M16.3 16.3l2.1 2.1M5.6 18.4 7.7 16.3M16.3 7.7l2.1-2.1"/></>),
  Wand:     ico(<><path d="M3 21 13 11M13 7l4 4M14 4l1 2 2 1-2 1-1 2-1-2-2-1 2-1z"/></>),
  Layers:   ico(<><polygon points="12 2 22 7 12 12 2 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/></>),
  Adjust:   ico(<><circle cx="8" cy="8" r="3"/><circle cx="16" cy="16" r="3"/><path d="M4 8h2M10 8h10M4 16h10M18 16h2"/></>),
  Eye:      ico(<><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>),
  EyeOff:   ico(<><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24M10.73 5.08A11 11 0 0 1 12 5c7 0 11 7 11 7a13 13 0 0 1-1.67 2.68M6.61 6.61A13 13 0 0 0 1 12s4 7 11 7a10 10 0 0 0 5.39-1.61M2 2l20 20"/></>),
  Lock:     ico(<><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></>),
  Unlock:   ico(<><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7-2.7"/></>),
  Speed:    ico(<><path d="M12 14a4 4 0 0 0 4-4"/><circle cx="12" cy="14" r="9"/><path d="M12 4v2M12 14l4-4"/></>),
  Save:     ico(<><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/></>),
  Export:   ico(<><path d="M12 3v12"/><path d="m7 8 5-5 5 5"/><path d="M5 17v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2"/></>),
  Mic:      ico(<><rect x="9" y="2" width="6" height="11" rx="3"/><path d="M5 10v1a7 7 0 0 0 14 0v-1M12 18v3M9 21h6"/></>),
  Caret:    ico(<><polyline points="6 9 12 15 18 9"/></>),
  CaretR:   ico(<><polyline points="9 6 15 12 9 18"/></>),
  Plus2:    ico(<><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></>),
  Trash:    ico(<><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></>),
  Reset:    ico(<><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></>),
  Crop:     ico(<><path d="M6 2v14a2 2 0 0 0 2 2h14M2 6h14a2 2 0 0 1 2 2v14"/></>),
  Filter:   ico(<><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></>),
  Mouse:    ico(<><rect x="6" y="3" width="12" height="18" rx="6"/><path d="M12 7v4"/></>),
  Vol:      ico(<><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none"/><path d="M19 5a8 8 0 0 1 0 14M15.5 8.5a3.5 3.5 0 0 1 0 7"/></>),
};

window.Icon = Icon;
