/* =========================================================
   SwipeInvite — template look (ornaments + readable colours)
   Each template in data.js has an `ornament` key. It picks one
   of the styles below, so every design has its own border,
   corners and crest, not just different colours.
   All art is inline SVG using currentColor (the palette accent).
   ========================================================= */

const ORN = (() => {
  const svg = (vb, body, cls = "") =>
    `<svg class="${cls}" viewBox="${vb}" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

  // rays / rings generated once
  const rays = (cx, cy, r1, r2, from, to, n) => {
    let d = "";
    for (let i = 0; i <= n; i++) {
      const a = (from + (to - from) * i / n) * Math.PI / 180;
      d += `M${(cx + r1 * Math.cos(a)).toFixed(1)} ${(cy + r1 * Math.sin(a)).toFixed(1)}L${(cx + r2 * Math.cos(a)).toFixed(1)} ${(cy + r2 * Math.sin(a)).toFixed(1)}`;
    }
    return `<path d="${d}"/>`;
  };
  const ring = (cx, cy, r, n, dot) => {
    let s = "";
    for (let i = 0; i < n; i++) {
      const a = i / n * Math.PI * 2;
      s += `<circle cx="${(cx + r * Math.cos(a)).toFixed(1)}" cy="${(cy + r * Math.sin(a)).toFixed(1)}" r="${dot}" fill="currentColor" stroke="none"/>`;
    }
    return s;
  };
  const petals = (cx, cy, n, ry, off, fill = .22) => {
    let s = "";
    for (let i = 0; i < n; i++) s += `<ellipse cx="${cx}" cy="${cy - off}" rx="${(ry * .55).toFixed(1)}" ry="${ry}" transform="rotate(${360 / n * i} ${cx} ${cy})" fill="currentColor" fill-opacity="${fill}"/>`;
    return s;
  };

  // ---- Corner pieces (drawn for the top-left corner, mirrored by CSS) ----
  const CORNER = {
    floral: svg("0 0 64 64",
      `<path d="M4 60Q4 4 60 4"/>
       <path d="M8 36q10-2 14 6q-10 2-14-6z" fill="currentColor" fill-opacity=".22"/>
       <path d="M36 8q-2 10 6 14q2-10-6-14z" fill="currentColor" fill-opacity=".22"/>
       ${petals(17, 17, 5, 5, 6)}<circle cx="17" cy="17" r="2.4" fill="currentColor" stroke="none"/>
       <circle cx="4" cy="60" r="1.6" fill="currentColor" stroke="none"/><circle cx="60" cy="4" r="1.6" fill="currentColor" stroke="none"/>`),
    deco: svg("0 0 64 64",
      `<path d="M2 62V2h60"/><path d="M8 62V8h54" opacity=".55"/><path d="M14 44V14h30"/>
       <path d="M2 2l12 12"/><path d="M20 20h8v8h-8z" fill="currentColor" fill-opacity=".25"/>`),
    phulkari: svg("0 0 64 64",
      `<rect x="9" y="9" width="16" height="16"/><rect x="9" y="9" width="16" height="16" transform="rotate(45 17 17)"/>
       <circle cx="17" cy="17" r="2.6" fill="currentColor" stroke="none"/>
       <path d="M33 17l4-4 4 4-4 4zM45 17l4-4 4 4-4 4zM17 33l4 4-4 4-4-4zM17 45l4 4-4 4-4-4z" fill="currentColor" fill-opacity=".3"/>`),
    alpana: svg("0 0 64 64",
      `<path d="M2 44A42 42 0 0 1 44 2"/><path d="M2 30A28 28 0 0 1 30 2"/>
       ${(() => { let s = ""; for (let i = 0; i <= 7; i++) { const a = (90 * i / 7) * Math.PI / 180; s += `<circle cx="${(2 + 36 * Math.sin(a)).toFixed(1)}" cy="${(2 + 36 * Math.cos(a)).toFixed(1)}" r="1.3" fill="currentColor" stroke="none"/>`; } return s; })()}
       <path d="M10 10c4 0 8 4 8 8-4 0-8-4-8-8z" fill="currentColor" fill-opacity=".3"/>`),
    royal: svg("0 0 64 64",
      `<path d="M4 60V30c0-8 4-12 12-12"/><path d="M10 60V34" opacity=".55"/>
       <path d="M16 18c0-6 4-10 10-10"/><circle cx="16" cy="18" r="2" fill="currentColor" stroke="none"/>`)
  };

  // ---- Crests (top centre) ----
  const CREST = {
    royal: svg("0 0 64 34",
      `<path d="M32 6c4 6 4 14 0 20-4-6-4-14 0-20z" fill="currentColor" fill-opacity=".2"/>
       <path d="M32 26c-6-2-12-8-14-14 7 0 12 6 14 14zM32 26c6-2 12-8 14-14-7 0-12 6-14 14z"/>
       <path d="M10 30h44"/><circle cx="32" cy="2.4" r="1.8" fill="currentColor" stroke="none"/>
       <circle cx="6" cy="30" r="1.4" fill="currentColor" stroke="none"/><circle cx="58" cy="30" r="1.4" fill="currentColor" stroke="none"/>`),
    floral: svg("0 0 64 34",
      `${petals(32, 15, 6, 6, 7)}<circle cx="32" cy="15" r="3" fill="currentColor" stroke="none"/>
       <path d="M4 30q14-8 20-4M60 30q-14-8-20-4"/>`),
    minimal: svg("0 0 64 16", `<path d="M2 8h20M42 8h20"/><path d="M32 2l6 6-6 6-6-6z"/>`),
    paithani: svg("0 0 64 34",
      `<path d="M36 28c-9 1-15-4-14-11s9-12 15-8c4 3 2 9-2 9-3 0-4-3-2-5"/>
       <path d="M36 28c6 0 10-3 12-7" /><circle cx="33" cy="15" r="1.4" fill="currentColor" stroke="none"/>
       <path d="M6 31h18M40 31h18"/>`),
    kasavu: svg("0 0 64 36",
      `<path d="M32 3c3 4 3 8 0 10-3-2-3-6 0-10z" fill="currentColor" fill-opacity=".3"/>
       <path d="M22 15h20l-3 5H25z"/><path d="M32 20v8"/><path d="M26 28h12l2 4H24z"/>
       <path d="M4 32h16M44 32h16"/>`),
    deco: svg("0 0 64 34", `<path d="M18 32a14 14 0 0 1 28 0"/>${rays(32, 32, 17, 28, 180, 360, 10)}<path d="M2 32h60"/>`),
    phulkari: svg("0 0 64 34",
      `<rect x="24" y="5" width="16" height="16"/><rect x="24" y="5" width="16" height="16" transform="rotate(45 32 13)"/>
       <circle cx="32" cy="13" r="2.6" fill="currentColor" stroke="none"/><path d="M4 30h56"/>
       <path d="M8 30l4-4 4 4-4 4zM48 30l4-4 4 4-4 4z" fill="currentColor" fill-opacity=".3"/>`),
    alpana: svg("0 0 64 40",
      `<circle cx="32" cy="18" r="5"/>${petals(32, 18, 8, 5, 10)}${ring(32, 18, 17, 16, 1.1)}`)
  };

  // ---- Small divider glyph (between sections) ----
  const GLYPH = {
    royal: svg("0 0 24 24", `<path d="M12 4c2 3 2 7 0 10-2-3-2-7 0-10z"/><path d="M12 14c-3-1-6-4-7-7 3 0 6 2 7 7zM12 14c3-1 6-4 7-7-3 0-6 2-7 7z"/>`),
    floral: svg("0 0 24 24", `${petals(12, 12, 5, 4, 5, .25)}<circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none"/>`),
    minimal: svg("0 0 24 24", `<path d="M12 6l6 6-6 6-6-6z"/>`),
    paithani: svg("0 0 24 24", `<path d="M14 20c-6 1-9-3-8-7s6-8 10-5c3 2 1 6-2 6-2 0-3-2-1-3"/>`),
    kasavu: svg("0 0 24 24", `<path d="M12 3c2 3 2 5 0 7-2-2-2-4 0-7z"/><path d="M7 11h10l-2 3H9z"/><path d="M12 14v4M9 20h6"/>`),
    deco: svg("0 0 24 24", `<path d="M6 18a6 6 0 0 1 12 0"/>${rays(12, 18, 8, 13, 200, 340, 6)}`),
    phulkari: svg("0 0 24 24", `<rect x="7" y="7" width="10" height="10"/><rect x="7" y="7" width="10" height="10" transform="rotate(45 12 12)"/>`),
    alpana: svg("0 0 24 24", `<circle cx="12" cy="12" r="3"/>${ring(12, 12, 8, 10, .9)}`)
  };

  // frame shape + band + which corner set
  const STYLES = {
    royal:    { shape: "arch",  corner: "royal",    crest: "royal" },
    floral:   { shape: "round", corner: "floral",   crest: "floral" },
    minimal:  { shape: "line",  corner: null,       crest: "minimal" },
    paithani: { shape: "rect",  corner: null,       crest: "paithani", band: "kangura" },
    kasavu:   { shape: "none",  corner: null,       crest: "kasavu",   band: "stripes" },
    deco:     { shape: "rect",  corner: "deco",     crest: "deco" },
    phulkari: { shape: "rect",  corner: "phulkari", crest: "phulkari", band: "diamonds" },
    alpana:   { shape: "round", corner: "alpana",   crest: "alpana" }
  };

  /** Full decorative frame for a container (position:relative parent). */
  function frame(style, opts = {}) {
    const s = STYLES[style] || STYLES.royal;
    const c = s.corner ? CORNER[s.corner] : "";
    return `<div class="orn orn--${style} orn-shape--${s.shape}" aria-hidden="true">
      <span class="orn-line"></span>
      ${s.band ? `<span class="orn-band orn-band--${s.band} is-top"></span><span class="orn-band orn-band--${s.band} is-bottom"></span>` : ""}
      ${c ? `<span class="orn-c is-tl">${c}</span><span class="orn-c is-tr">${c}</span><span class="orn-c is-bl">${c}</span><span class="orn-c is-br">${c}</span>` : ""}
      ${opts.crest === false ? "" : `<span class="orn-crest">${CREST[s.crest]}</span>`}
    </div>`;
  }

  return { frame, crest: st => CREST[(STYLES[st] || STYLES.royal).crest], glyph: st => GLYPH[st] || GLYPH.royal, corner: st => CORNER[(STYLES[st] || {}).corner] || "", STYLES };
})();

/* ---------- Colour helpers: keep every text colour at 4.5:1 or better ---------- */
const PALETTE = (() => {
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const toHex = c => "#" + c.map(v => Math.round(v).toString(16).padStart(2, "0")).join("");
  const lum = h => { const c = hex(h).map(v => v / 255).map(v => v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); return toHex(x.map((v, i) => v + (y[i] - v) * t)); };

  /** Move `fg` toward `ink` until it reads at 4.5:1 on `bg`. */
  function readable(fg, bg, ink, min = 4.5) {
    for (let t = 0; t <= 1.001; t += .05) { const c = mix(fg, ink, t); if (ratio(c, bg) >= min) return c; }
    return ink;
  }
  /** A softer ink for secondary text, as soft as possible while still 4.5:1. */
  function softInk(ink, bg, soft = bg) {
    for (let t = .35; t >= 0; t -= .05) { const c = mix(ink, bg, t); if (ratio(c, bg) >= 4.6 && ratio(c, soft) >= 4.6) return c; }
    return ink;
  }
  /** CSS custom properties for a palette (used by the invite and the mini previews). */
  function vars(p) {
    return {
      "--bg": p.bg, "--ink": p.ink, "--accent": p.accent, "--soft": p.soft, "--btn": p.btn, "--btnInk": p.btnInk,
      "--accentInk": readable(p.accent, p.bg, p.ink),
      "--accentInkSoft": readable(p.accent, p.soft, p.ink),
      "--inkSoft": softInk(p.ink, p.bg, p.soft)
    };
  }
  const style = p => Object.entries(vars(p)).map(([k, v]) => `${k}:${v}`).join(";");
  return { vars, style, ratio, mix };
})();
