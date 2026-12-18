// Ember & Oak — original hand-drawn SVG portraits. Every duelist is a small
// flat-illustration bust built from shapes in code (no images, no emoji
// faces): Bram's beard and apron, Sable's card fan, Mother Hearth's bun and
// spectacles, and the bard's feathered hat and lute.
const bust = (inner) => `<svg viewBox="0 0 100 100" role="img" aria-hidden="true">${inner}</svg>`;

export const PORTRAITS = {
  bram: bust(`
    <circle cx="50" cy="50" r="50" fill="#5a3418"/>
    <path d="M14 100 Q18 74 50 72 Q82 74 86 100 Z" fill="#7a4a22"/>
    <path d="M34 100 L40 76 L60 76 L66 100 Z" fill="#e8dcc0"/>
    <circle cx="50" cy="44" r="21" fill="#e8a878"/>
    <path d="M29 42 Q30 20 50 20 Q70 20 71 42 Q66 30 50 30 Q34 30 29 42Z" fill="#4a2c12"/>
    <path d="M31 48 Q32 74 50 76 Q68 74 69 48 Q60 58 50 58 Q40 58 31 48Z" fill="#5d3a1a"/>
    <circle cx="42" cy="44" r="2.6" fill="#2b1a08"/><circle cx="58" cy="44" r="2.6" fill="#2b1a08"/>
    <path d="M36 38 Q42 35 47 38 M53 38 Q58 35 64 38" stroke="#3a2410" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <ellipse cx="50" cy="51" rx="3.4" ry="4.4" fill="#d98f5c"/>
    <path d="M43 62 Q50 66 57 62" stroke="#2b1a08" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <circle cx="34" cy="52" r="4.6" fill="#e07856" opacity=".65"/><circle cx="66" cy="52" r="4.6" fill="#e07856" opacity=".65"/>`),
  sable: bust(`
    <circle cx="50" cy="50" r="50" fill="#2c2140"/>
    <path d="M16 100 Q20 76 50 74 Q80 76 84 100 Z" fill="#3d2b5c"/>
    <path d="M40 100 L50 80 L60 100 Z" fill="#c77dff"/>
    <path d="M27 78 Q22 26 50 22 Q78 26 73 78 L62 78 Q66 44 50 40 Q34 44 38 78Z" fill="#191024"/>
    <ellipse cx="50" cy="50" rx="16" ry="19" fill="#f0c8a8"/>
    <path d="M34 44 Q38 30 50 30 Q62 30 66 44 Q58 36 50 37 Q42 36 34 44Z" fill="#191024"/>
    <path d="M39 50 Q43 47 46 50 M54 50 Q57 47 61 50" stroke="#2b1a08" stroke-width="2.4" fill="none" stroke-linecap="round"/>
    <circle cx="42.5" cy="52" r="2.2" fill="#2b1a08"/><circle cx="57.5" cy="52" r="2.2" fill="#2b1a08"/>
    <path d="M44 63 Q50 67 57 62" stroke="#a83a5c" stroke-width="2.8" fill="none" stroke-linecap="round"/>
    <g transform="rotate(-14 76 84)"><rect x="68" y="70" width="15" height="22" rx="2.5" fill="#f3e5c8" stroke="#c9973f"/><text x="75.5" y="86" font-size="12" text-anchor="middle" fill="#a83a5c">♠</text></g>
    <g transform="rotate(10 84 86)"><rect x="77" y="72" width="15" height="22" rx="2.5" fill="#f3e5c8" stroke="#c9973f"/><text x="84.5" y="88" font-size="12" text-anchor="middle" fill="#c0392b">♥</text></g>`),
  mother: bust(`
    <circle cx="50" cy="50" r="50" fill="#5c2e1a"/>
    <path d="M12 100 Q16 72 50 70 Q84 72 88 100 Z" fill="#8f3b2a"/>
    <path d="M32 100 Q36 78 50 76 Q64 78 68 100 Z" fill="#f0dfC0"/>
    <circle cx="50" cy="24" r="10" fill="#cfc8bd"/>
    <circle cx="50" cy="46" r="20" fill="#eeb490"/>
    <path d="M30 44 Q32 26 50 26 Q68 26 70 44 Q62 34 50 34 Q38 34 30 44Z" fill="#cfc8bd"/>
    <circle cx="41" cy="47" r="6.4" fill="none" stroke="#c9973f" stroke-width="2.2"/>
    <circle cx="59" cy="47" r="6.4" fill="none" stroke="#c9973f" stroke-width="2.2"/>
    <path d="M47.4 47 L52.6 47" stroke="#c9973f" stroke-width="2.2"/>
    <circle cx="41" cy="47" r="2.1" fill="#2b1a08"/><circle cx="59" cy="47" r="2.1" fill="#2b1a08"/>
    <path d="M42 60 Q50 65 58 60" stroke="#8f3b2a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <circle cx="35" cy="55" r="4.4" fill="#e07856" opacity=".6"/><circle cx="65" cy="55" r="4.4" fill="#e07856" opacity=".6"/>
    <path d="M76 96 L88 72" stroke="#8a5a2a" stroke-width="4" stroke-linecap="round"/>
    <ellipse cx="89" cy="69" rx="6" ry="7.5" fill="#b8c4ce"/>`),
  bard: bust(`
    <circle cx="50" cy="50" r="50" fill="#274d3a"/>
    <path d="M14 100 Q18 74 50 72 Q82 74 86 100 Z" fill="#2e6b4f"/>
    <path d="M38 100 L50 78 L62 100 Z" fill="#ffd76a"/>
    <circle cx="50" cy="48" r="19" fill="#f0c8a8"/>
    <path d="M31 50 Q30 70 38 76 L40 56 Q34 54 31 50Z M69 50 Q70 70 62 76 L60 56 Q66 54 69 50Z" fill="#6b4423"/>
    <ellipse cx="50" cy="34" rx="27" ry="7" fill="#3d5c46"/>
    <path d="M36 34 Q38 16 50 15 Q62 16 64 34Z" fill="#47755a"/>
    <path d="M62 22 Q78 8 84 10 Q76 24 64 28Z" fill="#e8452c"/>
    <circle cx="43" cy="48" r="2.4" fill="#2b1a08"/><circle cx="57" cy="48" r="2.4" fill="#2b1a08"/>
    <path d="M43 59 Q50 64 57 59" stroke="#8f3b2a" stroke-width="2.6" fill="none" stroke-linecap="round"/>
    <circle cx="36" cy="55" r="4.2" fill="#e07856" opacity=".55"/><circle cx="64" cy="55" r="4.2" fill="#e07856" opacity=".55"/>
    <ellipse cx="78" cy="88" rx="13" ry="10" fill="#a06a34" transform="rotate(-24 78 88)"/>
    <circle cx="78" cy="88" r="4" fill="#5a3418"/>
    <path d="M70 80 L52 62" stroke="#7a4a22" stroke-width="4.4" stroke-linecap="round"/>`),
};

export function portraitSvg(id) {
  return PORTRAITS[id] || PORTRAITS.bram;
}
