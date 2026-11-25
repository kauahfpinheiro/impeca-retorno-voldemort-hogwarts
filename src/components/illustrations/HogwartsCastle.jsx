export default function HogwartsCastle({ className = '' }) {
  return (
    <svg
      viewBox="0 0 800 290"
      role="img"
      aria-label="Ilustração do Castelo de Hogwarts sob um céu estrelado com lua crescente"
      className={className}
      style={{ width: '100%', height: 'auto', display: 'block', borderRadius: '14px' }}
    >
      <defs>
        <linearGradient id="skyGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#070d1f" />
          <stop offset="55%" stopColor="#121e3e" />
          <stop offset="100%" stopColor="#1c2748" />
        </linearGradient>
        <radialGradient id="moonGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef3c7" stopOpacity="0.65" />
          <stop offset="50%" stopColor="#d4af37" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#d4af37" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="lakeGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#0b152b" />
          <stop offset="100%" stopColor="#050812" />
        </linearGradient>
        <linearGradient id="castleSil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1a243d" />
          <stop offset="100%" stopColor="#090e1c" />
        </linearGradient>
      </defs>

      {/* Sky */}
      <rect width="800" height="290" fill="url(#skyGrad)" />

      {/* Stars */}
      {[
        [62, 34, 1.5], [124, 62, 1.1], [190, 28, 1.8], [260, 52, 1.2],
        [330, 24, 1.4], [470, 38, 1.6], [540, 22, 1.2], [610, 55, 1.7],
        [680, 30, 1.3], [742, 68, 1.5], [95, 102, 1.1], [712, 114, 1.2],
        [410, 48, 1.0], [505, 86, 1.3], [220, 88, 1.1],
      ].map(([cx, cy, r], idx) => (
        <circle key={idx} cx={cx} cy={cy} r={r} fill="#fef3c7" opacity={0.45 + (idx % 4) * 0.14} />
      ))}

      {/* Moon & Aura */}
      <circle cx="628" cy="74" r="68" fill="url(#moonGlow)" />
      <circle cx="628" cy="74" r="24" fill="#fef3c7" />
      <circle cx="638" cy="68" r="21" fill="#101b37" />

      {/* Distant mountains */}
      <path d="M0 220 Q110 155 230 198 T490 184 T800 205 L800 290 L0 290 Z" fill="#0d152a" opacity="0.85" />

      {/* Castle Cliff */}
      <path d="M165 235 L235 190 L565 186 L640 235 Z" fill="#0a0f1f" />

      {/* Castle Main Silhouette */}
      <g fill="url(#castleSil)" stroke="#2e3f69" strokeWidth="1">
        {/* Left Tower */}
        <rect x="236" y="135" width="34" height="65" />
        <polygon points="231,135 253,84 275,135" />
        {/* Inner Left Spire */}
        <rect x="282" y="110" width="38" height="90" />
        <polygon points="277,110 301,56 325,110" />
        {/* Great Hall & Central Keep */}
        <rect x="320" y="138" width="142" height="62" />
        <polygon points="320,138 391,116 462,138" />
        {/* Tallest Astronomy Tower */}
        <rect x="372" y="78" width="38" height="65" />
        <polygon points="366,78 391,26 416,78" />
        {/* Right Twin Turrets */}
        <rect x="462" y="106" width="42" height="94" />
        <polygon points="457,106 483,52 509,106" />
        <rect x="512" y="132" width="36" height="68" />
        <polygon points="507,132 530,86 553,132" />
        {/* Viaduct bridge */}
        <rect x="548" y="166" width="84" height="24" />
      </g>

      {/* Glowing Golden Windows */}
      <g fill="#f5db8c">
        {[
          [249, 152], [249, 170], [297, 128], [297, 148], [297, 168],
          [340, 156], [358, 156], [376, 156], [394, 156], [412, 156], [430, 156], [446, 156],
          [387, 94], [387, 112], [478, 126], [478, 146], [478, 166],
          [526, 150], [526, 168],
        ].map(([x, y], i) => (
          <rect key={i} x={x} y={y} width="7" height="11" rx="3" opacity={0.85} />
        ))}
      </g>

      {/* Subtle Magic Energy Arc around Astronomy Tower */}
      <path
        d="M352 104 Q391 70 430 104"
        fill="none"
        stroke="#d4af37"
        strokeWidth="1.6"
        strokeDasharray="4 4"
        opacity="0.7"
      />

      {/* Black Lake Reflection */}
      <rect x="0" y="226" width="800" height="64" fill="url(#lakeGrad)" />
      <g opacity="0.26" fill="#f5db8c">
        <ellipse cx="390" cy="248" rx="95" ry="3" />
        <ellipse cx="392" cy="260" rx="68" ry="2.2" />
        <ellipse cx="628" cy="246" rx="26" ry="2.5" />
        <ellipse cx="628" cy="258" rx="18" ry="1.8" />
      </g>

      {/* Flying Owls silhouettes */}
      <path d="M148 92 Q156 84 164 92 Q172 84 180 92" fill="none" stroke="#c8c2b4" strokeWidth="2" opacity="0.7" />
      <path d="M188 76 Q193 70 198 76 Q203 70 208 76" fill="none" stroke="#c8c2b4" strokeWidth="1.6" opacity="0.55" />
    </svg>
  );
}
