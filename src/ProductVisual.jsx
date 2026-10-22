import React from 'react';

export function ProductVisual({ type, colorway, className = "" }) {
  // Ultra-crisp brutalist SVG illustrations that match Yeezy product aesthetics
  switch (type) {
    case 'pods':
      return (
        <svg viewBox="0 0 400 400" className={`product-visual-svg ${className}`} fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="podGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#222" stopOpacity="0.4" />
              <stop offset="100%" stopColor="#000" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="podKnit" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1a1a1a" />
              <stop offset="50%" stopColor="#0d0d0d" />
              <stop offset="100%" stopColor="#141414" />
            </linearGradient>
          </defs>
          <ellipse cx="200" cy="340" rx="140" ry="24" fill="url(#podGlow)" filter="blur(8px)" />
          {/* Sock shoe silhouette */}
          <path
            d="M140 100 C140 100, 150 200, 130 250 C110 300, 115 320, 160 325 C230 330, 290 320, 310 305 C330 290, 315 270, 275 260 C240 250, 210 230, 205 100 Z"
            fill="url(#podKnit)"
            stroke="#2d2d2d"
            strokeWidth="1.5"
          />
          {/* Ribbed knit lines */}
          <path d="M145 120 C165 125, 185 125, 202 120" stroke="#333" strokeWidth="1" strokeDasharray="3 3" />
          <path d="M143 145 C165 150, 185 150, 203 145" stroke="#333" strokeWidth="1" strokeDasharray="3 3" />
          <path d="M140 170 C165 175, 185 175, 204 170" stroke="#333" strokeWidth="1" strokeDasharray="3 3" />
          <path d="M138 195 C165 200, 185 200, 205 195" stroke="#333" strokeWidth="1" strokeDasharray="3 3" />
          <path d="M135 220 C165 225, 190 225, 206 220" stroke="#333" strokeWidth="1" strokeDasharray="3 3" />
          {/* Rubber Pod Outsole discs */}
          <ellipse cx="170" cy="326" rx="35" ry="8" fill="#000" stroke="#383838" strokeWidth="2" />
          <ellipse cx="270" cy="316" rx="38" ry="7" fill="#000" stroke="#383838" strokeWidth="2" />
          <text x="200" y="380" textAnchor="middle" fill="#555" fontSize="10" letterSpacing="4" fontFamily="monospace">YZY POD SYSTEM</text>
        </svg>
      );

    case 'tee':
      return (
        <svg viewBox="0 0 400 400" className={`product-visual-svg ${className}`} fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <radialGradient id="teeShadow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#1e1e1e" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#000" stopOpacity="0" />
            </radialGradient>
          </defs>
          <ellipse cx="200" cy="360" rx="130" ry="16" fill="url(#teeShadow)" filter="blur(10px)" />
          {/* Boxy Drop-Shoulder Tee */}
          <path
            d="M150 90 L110 115 L60 170 L105 205 L130 180 L130 330 L270 330 L270 180 L295 205 L340 170 L290 115 L250 90 C235 110, 165 110, 150 90 Z"
            fill="#3a3935"
            stroke="#504e49"
            strokeWidth="1.5"
          />
          {/* Crewneck collar rib */}
          <path d="M150 90 C170 106, 230 106, 250 90" stroke="#262522" strokeWidth="4" />
          {/* Heavy drape seam details */}
          <path d="M130 180 L270 180" stroke="#33322e" strokeWidth="1" opacity="0.6" />
          <path d="M190 140 L190 310" stroke="#2e2d2a" strokeWidth="1.5" strokeDasharray="4 6" opacity="0.5" />
          <text x="200" y="380" textAnchor="middle" fill="#555" fontSize="10" letterSpacing="4" fontFamily="monospace">320 GSM BOX CUT</text>
        </svg>
      );

    case 'hoodie':
      return (
        <svg viewBox="0 0 400 400" className={`product-visual-svg ${className}`} fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="200" cy="365" rx="140" ry="16" fill="#151515" filter="blur(10px)" />
          {/* Double Layer Hoodie */}
          <path
            d="M160 80 C130 90, 130 130, 110 140 L50 210 L95 240 L125 205 L125 330 L275 330 L275 205 L305 240 L350 210 L290 140 C270 130, 270 90, 240 80 C200 65, 200 65, 160 80 Z"
            fill="#212121"
            stroke="#3a3a3a"
            strokeWidth="1.5"
          />
          {/* Huge seamless hood contour */}
          <path d="M165 82 C165 130, 235 130, 235 82 C210 75, 190 75, 165 82 Z" fill="#141414" stroke="#2d2d2d" strokeWidth="2" />
          <path d="M125 315 L275 315" stroke="#171717" strokeWidth="15" strokeLinecap="square" />
          <text x="200" y="380" textAnchor="middle" fill="#555" fontSize="10" letterSpacing="4" fontFamily="monospace">REVERSIBLE DUAL LAYER</text>
        </svg>
      );

    case 'cargo':
      return (
        <svg viewBox="0 0 400 400" className={`product-visual-svg ${className}`} fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="200" cy="370" rx="120" ry="14" fill="#181818" filter="blur(8px)" />
          {/* Baggy Parachute Pant */}
          <path
            d="M135 90 L265 90 L280 230 L260 345 L208 345 L200 170 L192 345 L140 345 L120 230 Z"
            fill="#2b2824"
            stroke="#45403a"
            strokeWidth="1.5"
          />
          {/* Cargo utility pockets */}
          <rect x="108" y="190" width="32" height="48" rx="2" fill="#24211d" stroke="#3d3832" strokeWidth="1.2" />
          <rect x="260" y="190" width="32" height="48" rx="2" fill="#24211d" stroke="#3d3832" strokeWidth="1.2" />
          <line x1="200" y1="90" x2="200" y2="165" stroke="#1d1b18" strokeWidth="2" />
          {/* Knee articulation darts */}
          <line x1="130" y1="260" x2="185" y2="260" stroke="#1d1b18" strokeWidth="1.5" strokeDasharray="4 3" />
          <line x1="215" y1="260" x2="270" y2="260" stroke="#1d1b18" strokeWidth="1.5" strokeDasharray="4 3" />
          <text x="200" y="380" textAnchor="middle" fill="#555" fontSize="10" letterSpacing="4" fontFamily="monospace">MIL-SPEC RIPSTOP</text>
        </svg>
      );

    case 'shades':
      return (
        <svg viewBox="0 0 400 400" className={`product-visual-svg ${className}`} fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="200" cy="300" rx="140" ry="16" fill="#111" filter="blur(12px)" />
          {/* Monolithic Visor */}
          <path
            d="M70 180 C110 160, 290 160, 330 180 C335 215, 310 240, 200 245 C90 240, 65 215, 70 180 Z"
            fill="#09090a"
            stroke="#3a3d45"
            strokeWidth="2"
          />
          {/* Glass specular light reflection */}
          <path
            d="M100 185 C140 172, 260 172, 300 185 C270 195, 130 195, 100 185 Z"
            fill="white"
            opacity="0.18"
          />
          {/* Visor wrap temples */}
          <path d="M70 180 C50 175, 40 165, 35 150" stroke="#222" strokeWidth="5" strokeLinecap="round" />
          <path d="M330 180 C350 175, 360 165, 365 150" stroke="#222" strokeWidth="5" strokeLinecap="round" />
          <text x="200" y="380" textAnchor="middle" fill="#555" fontSize="10" letterSpacing="4" fontFamily="monospace">ZERO FRAME MONOLITH</text>
        </svg>
      );

    case 'slide':
      return (
        <svg viewBox="0 0 400 400" className={`product-visual-svg ${className}`} fill="none" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="200" cy="335" rx="145" ry="18" fill="#151412" filter="blur(8px)" />
          {/* Unibody Slide Arch */}
          <path
            d="M80 290 C80 270, 110 260, 150 255 C160 210, 240 210, 260 255 C295 260, 325 270, 325 295 C325 315, 295 325, 200 325 C105 325, 80 310, 80 290 Z"
            fill="#524c42"
            stroke="#6e675b"
            strokeWidth="1.5"
          />
          {/* Foot strap */}
          <path
            d="M150 255 C160 200, 250 200, 265 255 C240 262, 170 262, 150 255 Z"
            fill="#453f36"
            stroke="#665f53"
            strokeWidth="1.5"
          />
          {/* Sawtooth sole ridges */}
          <path
            d="M85 305 L100 316 L115 305 L130 316 L145 305 L160 316 L175 305 L190 316 L205 305 L220 316 L235 305 L250 316 L265 305 L280 316 L295 305 L310 316 L320 305"
            stroke="#2e2a24"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <text x="200" y="380" textAnchor="middle" fill="#555" fontSize="10" letterSpacing="4" fontFamily="monospace">INJECTED EVA SAWTOOTH</text>
        </svg>
      );

    default:
      return null;
  }
}
