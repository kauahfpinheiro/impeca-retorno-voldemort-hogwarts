import HogwartsCastle from './HogwartsCastle.jsx';

export function ChapterIllustration({ type = 'library', height = 142 }) {
  if (type === 'castle') {
    return <HogwartsCastle />;
  }

  if (type === 'letter') {
    return (
      <svg
        viewBox="0 0 600 200"
        role="img"
        aria-label="Carta selada de Hogwarts com lacre bordô e brilho dourado"
        style={{ width: '100%', height: 'auto', display: 'block' }}
      >
        <defs>
          <linearGradient id="bgLet" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0b1326" />
            <stop offset="100%" stopColor="#1e1526" />
          </linearGradient>
          <linearGradient id="envGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f5e7ca" />
            <stop offset="100%" stopColor="#dfc797" />
          </linearGradient>
        </defs>
        <rect width="600" height="200" fill="url(#bgLet)" />
        {/* Soft aura */}
        <circle cx="300" cy="100" r="88" fill="#d4af37" opacity="0.12" />
        {/* Envelope */}
        <rect x="175" y="42" width="250" height="122" rx="8" fill="url(#envGrad)" stroke="#9e7a34" strokeWidth="2.5" />
        <polygon points="175,42 300,114 425,42" fill="#e8d3aa" stroke="#9e7a34" strokeWidth="2" />
        {/* Wax Seal */}
        <circle cx="300" cy="108" r="20" fill="#8f1d2c" stroke="#f5db8c" strokeWidth="2" />
        <text x="300" y="114" textAnchor="middle" fill="#f5db8c" fontFamily="Cinzel, serif" fontWeight="700" fontSize="16">
          H
        </text>
        {/* Sparkles */}
        <circle cx="135" cy="70" r="3" fill="#f5db8c" opacity="0.8" />
        <circle cx="465" cy="65" r="2.5" fill="#f5db8c" opacity="0.7" />
        <circle cx="485" cy="130" r="3.5" fill="#d4af37" opacity="0.65" />
        <circle cx="115" cy="135" r="2" fill="#f5db8c" opacity="0.6" />
      </svg>
    );
  }

  if (type === 'library') {
    return (
      <svg
        viewBox="0 0 600 180"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="Seção Restrita da Biblioteca Mágica de Hogwarts"
        style={{ width: '100%', height, display: 'block' }}
      >
        <defs>
          <linearGradient id="libBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#140f1e" />
            <stop offset="100%" stopColor="#261816" />
          </linearGradient>
          <radialGradient id="candleAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#d4af37" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="600" height="180" fill="url(#libBg)" />
        {/* Bookshelves */}
        {[20, 145, 365, 485].map((x, idx) => (
          <g key={idx}>
            <rect x={x} y="16" width="95" height="154" rx="4" fill="#1e1312" stroke="#5b3e28" strokeWidth="2" />
            {[46, 86, 126].map((y) => (
              <g key={y}>
                <line x1={x} y1={y} x2={x + 95} y2={y} stroke="#6d4b30" strokeWidth="3" />
                {[6, 18, 30, 42, 56, 68, 80].map((bx, bi) => (
                  <rect
                    key={bi}
                    x={x + bx}
                    y={y - 24 - ((bi + idx) % 3) * 3}
                    width="9"
                    height={23 + ((bi + idx) % 3) * 3}
                    rx="1.5"
                    fill={['#7f1d2d', '#1e3a5f', '#4c3219', '#224a38', '#5c2d4a'][(bi + idx) % 5]}
                  />
                ))}
              </g>
            ))}
          </g>
        ))}
        {/* Central Glowing Arch + Floating Open Book */}
        <path d="M250 170 L250 56 Q300 10 350 56 L350 170 Z" fill="#121a30" stroke="#9f7b2e" strokeWidth="2" />
        <circle cx="300" cy="95" r="55" fill="url(#candleAura)" />
        {/* Open Grimoire */}
        <path d="M268 106 Q284 96 300 104 Q316 96 332 106 L328 124 Q314 114 300 122 Q286 114 272 124 Z" fill="#f5e6c8" stroke="#9f7934" strokeWidth="1.5" />
        <text x="300" y="76" textAnchor="middle" fill="#f5db8c" fontFamily="JetBrains Mono, monospace" fontSize="13" fontWeight="700">
          aₙ = a₁ · qⁿ⁻¹
        </text>
      </svg>
    );
  }

  if (type === 'observatory' || type === 'hall') {
    return (
      <svg
        viewBox="0 0 600 180"
        preserveAspectRatio="xMidYMid slice"
        role="img"
        aria-label="Salão Principal e Observatório Mágico com velas flutuantes e curva exponencial"
        style={{ width: '100%', height, display: 'block' }}
      >
        <defs>
          <linearGradient id="obsBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#091128" />
            <stop offset="100%" stopColor="#162140" />
          </linearGradient>
        </defs>
        <rect width="600" height="180" fill="url(#obsBg)" />
        {/* Enchanted Ceiling Arches */}
        <path d="M30 180 L30 50 Q150 5 300 5 Q450 5 570 50 L570 180" fill="none" stroke="#3c4f82" strokeWidth="2" opacity="0.6" />
        {/* Floating Candles */}
        {[85, 160, 235, 365, 440, 515].map((cx, i) => {
          const cy = 36 + (i % 3) * 14;
          return (
            <g key={i}>
              <rect x={cx - 3} y={cy} width="6" height="22" rx="2" fill="#f5ebd4" />
              <ellipse cx={cx} cy={cy - 5} rx="3.5" ry="6" fill="#fde047" />
              <circle cx={cx} cy={cy - 5} r="14" fill="#f5db8c" opacity="0.16" />
            </g>
          );
        })}
        {/* Glowing Exponential Orb / Chart Arc */}
        <circle cx="300" cy="108" r="56" fill="rgba(212,175,55,0.08)" stroke="#d4af37" strokeWidth="1.5" strokeDasharray="4 4" />
        <path d="M250 140 Q296 136 318 112 T346 58" fill="none" stroke="#f5db8c" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="346" cy="58" r="5" fill="#fde047" />
        <text x="300" y="165" textAnchor="middle" fill="#f5db8c" fontFamily="JetBrains Mono, monospace" fontSize="13" fontWeight="700">
          f(x) = a · bˣ
        </text>
      </svg>
    );
  }

  // Dark Sanctum / Battle
  return (
    <svg
      viewBox="0 0 600 180"
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label="Esconderijo das Trevas com vórtice mágico esmeralda"
      style={{ width: '100%', height, display: 'block' }}
    >
      <defs>
        <radialGradient id="darkVortex" cx="50%" cy="52%" r="50%">
          <stop offset="0%" stopColor="#34d399" stopOpacity="0.6" />
          <stop offset="45%" stopColor="#065f46" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#040b0d" stopOpacity="1" />
        </radialGradient>
      </defs>
      <rect width="600" height="180" fill="#040b0d" />
      <rect width="600" height="180" fill="url(#darkVortex)" />
      {/* Pillars */}
      <rect x="55" y="10" width="28" height="170" fill="#0c181a" stroke="#1e3c36" />
      <rect x="517" y="10" width="28" height="170" fill="#0c181a" stroke="#1e3c36" />
      {/* Arcane Rings */}
      <circle cx="300" cy="92" r="54" fill="none" stroke="#34d399" strokeWidth="2" strokeDasharray="8 6" opacity="0.7" />
      <circle cx="300" cy="92" r="34" fill="none" stroke="#f5db8c" strokeWidth="1.5" opacity="0.6" />
      {/* Lightning Cracks */}
      <polyline points="200,32 232,68 218,74 252,110" fill="none" stroke="#34d399" strokeWidth="2.2" opacity="0.8" />
      <polyline points="402,28 370,64 384,72 350,108" fill="none" stroke="#34d399" strokeWidth="2.2" opacity="0.8" />
      <text x="300" y="98" textAnchor="middle" fill="#d1fae5" fontFamily="Cinzel, serif" fontSize="14" fontWeight="700">
        DUELO FINAL
      </text>
    </svg>
  );
}
