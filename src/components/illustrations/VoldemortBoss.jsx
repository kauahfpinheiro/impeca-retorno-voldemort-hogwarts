export default function VoldemortBoss({ bossState = 'idle', energyRatio = 1 }) {
  const defeated = energyRatio <= 0;
  const glowOpacity = defeated ? 0.12 : Math.max(0.28, energyRatio);

  return (
    <div className={`boss-visual-wrap ${bossState === 'hit' ? 'boss-hit' : ''} ${bossState === 'attack' ? 'boss-attack' : ''}`}>
      <svg
        viewBox="0 0 220 210"
        width="195"
        height="186"
        role="img"
        aria-label={
          defeated
            ? 'Voldemort enfraquecido após ter sua energia neutralizada'
            : 'Ilustração estilizada de Voldemort envolto em aura mágica esmeralda'
        }
      >
        <defs>
          <radialGradient id="voldAura" cx="50%" cy="46%" r="50%">
            <stop offset="0%" stopColor="#34d399" stopOpacity={glowOpacity} />
            <stop offset="60%" stopColor="#065f46" stopOpacity={glowOpacity * 0.4} />
            <stop offset="100%" stopColor="#040d0c" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="cloakGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#162124" />
            <stop offset="100%" stopColor="#05080a" />
          </linearGradient>
        </defs>

        {/* Dark Energy Aura */}
        <circle cx="110" cy="98" r="92" fill="url(#voldAura)" />

        {/* Rotating Serpentine Magic Ring */}
        {!defeated && (
          <circle
            cx="110"
            cy="98"
            r="76"
            fill="none"
            stroke="#34d399"
            strokeWidth="1.5"
            strokeDasharray="10 7"
            opacity="0.55"
          />
        )}

        {/* Flowing Dark Cloak */}
        <path
          d="M42 195 Q64 114 82 88 Q110 76 138 88 Q156 114 178 195 Z"
          fill="url(#cloakGrad)"
          stroke="#1f3b35"
          strokeWidth="2"
        />

        {/* Hood */}
        <path
          d="M72 90 Q74 34 110 26 Q146 34 148 90 Q132 102 110 104 Q88 102 72 90 Z"
          fill="#0b1214"
          stroke="#274c43"
          strokeWidth="2"
        />

        {/* Shadowed Pale Face inside Hood */}
        <ellipse cx="110" cy="68" rx="22" ry="26" fill={defeated ? '#64748b' : '#cbd5e1'} opacity={defeated ? 0.55 : 0.85} />
        <path d="M90 56 Q110 40 130 56 L130 42 Q110 30 90 42 Z" fill="#0b1214" />

        {/* Glowing Eyes */}
        {defeated ? (
          <>
            <line x1="97" y1="64" x2="105" y2="68" stroke="#0f172a" strokeWidth="2.5" />
            <line x1="123" y1="64" x2="115" y2="68" stroke="#0f172a" strokeWidth="2.5" />
          </>
        ) : (
          <>
            <ellipse cx="101" cy="66" rx="4.2" ry="2.6" fill="#34d399" />
            <ellipse cx="119" cy="66" rx="4.2" ry="2.6" fill="#34d399" />
            <circle cx="101" cy="66" r="1.4" fill="#ecfdf5" />
            <circle cx="119" cy="66" r="1.4" fill="#ecfdf5" />
          </>
        )}

        {/* Raised Wand & Emerald Spark */}
        <line x1="148" y1="138" x2="188" y2="82" stroke="#d6c8a8" strokeWidth="3.2" strokeLinecap="round" />
        {!defeated && (
          <g>
            <circle cx="190" cy="80" r="8" fill="#34d399" opacity="0.45" />
            <circle cx="190" cy="80" r="3.5" fill="#ecfdf5" />
          </g>
        )}

        {/* Serpent Energy Tendrils */}
        {!defeated && (
          <path
            d="M46 160 Q72 135 56 105 T72 60"
            fill="none"
            stroke="#10b981"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.65"
          />
        )}
      </svg>
    </div>
  );
}
