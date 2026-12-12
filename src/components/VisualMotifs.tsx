import React from 'react';
import { CommodityId, OriginCountry } from '../engine/types';

export const ArthaDrishtiLogo: React.FC<{ className?: string }> = ({ className = 'w-11 h-11' }) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="wheatGold" x1="32" y1="6" x2="32" y2="58" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#fde68a" />
        <stop offset="50%" stopColor="#f59e0b" />
        <stop offset="100%" stopColor="#d97706" />
      </linearGradient>
    </defs>
    {/* Central stem */}
    <path d="M32 56V12" stroke="url(#wheatGold)" strokeWidth="2.4" strokeLinecap="round" />
    {/* Top grain */}
    <path d="M32 7C34.5 11 35 15 32 18C29 15 29.5 11 32 7Z" fill="url(#wheatGold)" />
    {/* Left grains */}
    <path d="M29 22C23 20 19 16 19 13C24 14 28 17 29 22Z" fill="url(#wheatGold)" />
    <path d="M29 31C22 29 17 25 17 21C23 22 28 26 29 31Z" fill="url(#wheatGold)" />
    <path d="M29 40C22 38 18 34 18 30C24 31 28 35 29 40Z" fill="url(#wheatGold)" />
    <path d="M29 48C23 47 20 44 20 40C25 41 28 44 29 48Z" fill="url(#wheatGold)" />
    {/* Right grains */}
    <path d="M35 22C41 20 45 16 45 13C40 14 36 17 35 22Z" fill="url(#wheatGold)" />
    <path d="M35 31C42 29 47 25 47 21C41 22 36 26 35 31Z" fill="url(#wheatGold)" />
    <path d="M35 40C42 38 46 34 46 30C40 31 36 35 35 40Z" fill="url(#wheatGold)" />
    <path d="M35 48C41 47 44 44 44 40C39 41 36 44 35 48Z" fill="url(#wheatGold)" />
  </svg>
);

export const IndiaGateWireframe: React.FC<{ className?: string }> = ({ className = 'w-full h-32' }) => (
  <svg viewBox="0 0 200 130" fill="none" className={className} aria-hidden="true">
    <defs>
      <linearGradient id="gateGlow" x1="100" y1="10" x2="100" y2="120" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#60a5fa" stopOpacity="0.95" />
        <stop offset="60%" stopColor="#38bdf8" stopOpacity="0.7" />
        <stop offset="100%" stopColor="#818cf8" stopOpacity="0.2" />
      </linearGradient>
      <radialGradient id="baseLight" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.35" />
        <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
      </radialGradient>
    </defs>
    {/* Ground glow */}
    <ellipse cx="100" cy="116" rx="84" ry="11" fill="url(#baseLight)" />
    <line x1="18" y1="114" x2="182" y2="114" stroke="#38bdf8" strokeOpacity="0.45" strokeWidth="1" />
    <line x1="34" y1="119" x2="166" y2="119" stroke="#6366f1" strokeOpacity="0.3" strokeWidth="1" />
    {/* Top crown */}
    <rect x="66" y="18" width="68" height="8" rx="1" stroke="url(#gateGlow)" strokeWidth="1.2" />
    <rect x="58" y="26" width="84" height="9" rx="1" stroke="url(#gateGlow)" strokeWidth="1.2" />
    <rect x="52" y="35" width="96" height="11" stroke="url(#gateGlow)" strokeWidth="1.2" />
    {/* Entablature details */}
    <line x1="60" y1="40.5" x2="140" y2="40.5" stroke="#7dd3fc" strokeOpacity="0.55" strokeDasharray="3 3" />
    {/* Main piers */}
    <path
      d="M54 46 H146 V114 H124 V79 C124 64 114 56 100 56 C86 56 76 64 76 79 V114 H54 V46 Z"
      stroke="url(#gateGlow)"
      strokeWidth="1.4"
      fill="rgba(56,189,248,0.06)"
    />
    {/* Inner arch echo */}
    <path
      d="M80 114 V80 C80 68 88 61 100 61 C112 61 120 68 120 80 V114"
      stroke="#7dd3fc"
      strokeOpacity="0.65"
      strokeWidth="1"
    />
    {/* Side niches */}
    <rect x="60" y="64" width="10" height="22" rx="5" stroke="#38bdf8" strokeOpacity="0.5" strokeWidth="1" />
    <rect x="130" y="64" width="10" height="22" rx="5" stroke="#38bdf8" strokeOpacity="0.5" strokeWidth="1" />
    <rect x="60" y="94" width="10" height="14" stroke="#38bdf8" strokeOpacity="0.4" strokeWidth="1" />
    <rect x="130" y="94" width="10" height="14" stroke="#38bdf8" strokeOpacity="0.4" strokeWidth="1" />
    {/* Vertical perspective lines */}
    <line x1="48" y1="114" x2="54" y2="108" stroke="#38bdf8" strokeOpacity="0.4" />
    <line x1="152" y1="114" x2="146" y2="108" stroke="#38bdf8" strokeOpacity="0.4" />
  </svg>
);

interface IndiaMapProps {
  originCountry: OriginCountry;
  commodityShortName: string;
  tariffDeltaPp: number;
}

const INDIA_NODES = [
  { id: 'delhi', x: 146, y: 82, label: 'New Delhi (Policy HQ)', major: true },
  { id: 'kandla', x: 96, y: 125, label: 'Kandla Port', port: true },
  { id: 'jnpt', x: 112, y: 158, label: 'JNPT Mumbai', port: true },
  { id: 'indore', x: 136, y: 130, label: 'MP Oilseed Belt' },
  { id: 'jaipur', x: 126, y: 102, label: 'Rajasthan Mustard' },
  { id: 'chennai', x: 162, y: 205, label: 'Chennai Port', port: true },
  { id: 'haldia', x: 204, y: 138, label: 'Haldia Port', port: true },
  { id: 'hyderabad', x: 152, y: 173, label: 'Telangana Oil Palm' },
  { id: 'bengaluru', x: 142, y: 206, label: 'Karnataka Belt' },
  { id: 'kakinada', x: 175, y: 178, label: 'Kakinada Port', port: true },
  { id: 'srinagar', x: 135, y: 38, label: 'North' },
  { id: 'guwahati', x: 238, y: 108, label: 'NE Oil Palm Mission' },
];

const INDIA_EDGES: [number, number][] = [
  [0, 4], [0, 3], [0, 10], [0, 6],
  [4, 1], [4, 3], [1, 2], [2, 3],
  [3, 7], [2, 7], [2, 8], [7, 8],
  [7, 9], [7, 5], [8, 5], [9, 5],
  [9, 6], [3, 6], [6, 11], [0, 11],
];

export const IndiaConstellationMap: React.FC<IndiaMapProps> = ({
  originCountry,
  commodityShortName,
  tariffDeltaPp,
}) => {
  const isEastOrigin = originCountry === 'Indonesia' || originCountry === 'Malaysia';
  const tradeArcPath = isEastOrigin
    ? 'M 285 215 Q 235 190 175 178'
    : 'M 22 175 Q 60 150 96 125';

  return (
    <div className="relative flex items-center justify-center w-full h-full min-h-[168px] select-none">
      <svg
        viewBox="0 0 310 255"
        className="w-full max-w-[300px] h-auto drop-shadow-[0_0_24px_rgba(56,189,248,0.35)]"
        role="img"
        aria-label={`Interactive trade network map of India showing ${commodityShortName} route from ${originCountry}`}
      >
        <defs>
          <radialGradient id="mapHalo" cx="50%" cy="48%" r="50%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.45" />
            <stop offset="55%" stopColor="#6366f1" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#060a1d" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="indiaFill" x1="100" y1="20" x2="220" y2="235" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7dd3fc" stopOpacity="0.45" />
            <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#818cf8" stopOpacity="0.38" />
          </linearGradient>
          <linearGradient id="ringGrad" x1="50" y1="225" x2="260" y2="225" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#a855f7" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#a855f7" stopOpacity="0.1" />
          </linearGradient>
          <linearGradient id="tradeArc" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#a855f7" stopOpacity="0.25" />
            <stop offset="50%" stopColor="#38bdf8" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#34d399" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        {/* Ambient glow */}
        <circle cx="155" cy="126" r="112" fill="url(#mapHalo)" />

        {/* Orbital 3D hologram base rings */}
        <ellipse cx="155" cy="232" rx="116" ry="15" stroke="url(#ringGrad)" strokeWidth="1.2" fill="none" opacity="0.65" />
        <ellipse cx="155" cy="232" rx="84" ry="10" stroke="#7dd3fc" strokeWidth="1.4" fill="rgba(56,189,248,0.08)" opacity="0.8" />
        <ellipse cx="155" cy="232" rx="48" ry="5.5" stroke="#c084fc" strokeWidth="1.1" fill="none" opacity="0.7" />

        {/* Stylized accurate silhouette of India */}
        <path
          d="M127 24 L145 20 L158 31 L162 45 L154 56 L167 66 L181 79 L196 86 L216 90 L226 83 L244 85 L256 97 L251 112 L241 118 L234 130 L226 125 L220 111 L209 116 L212 136 L199 147 L186 160 L177 177 L166 194 L161 213 L149 230 L139 225 L132 206 L121 182 L111 162 L106 144 L91 140 L84 128 L94 119 L86 111 L97 100 L114 89 L123 72 L119 54 L125 38 Z"
          fill="url(#indiaFill)"
          stroke="#7dd3fc"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />

        {/* Constellation lattice edges */}
        {INDIA_EDGES.map(([a, b], idx) => (
          <line
            key={idx}
            x1={INDIA_NODES[a].x}
            y1={INDIA_NODES[a].y}
            x2={INDIA_NODES[b].x}
            y2={INDIA_NODES[b].y}
            stroke="#bae6fd"
            strokeOpacity="0.45"
            strokeWidth="0.9"
          />
        ))}

        {/* Dynamic Trade Vector Arc */}
        <path
          d={tradeArcPath}
          fill="none"
          stroke="url(#tradeArc)"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        <text
          x={isEastOrigin ? 248 : 16}
          y={isEastOrigin ? 205 : 168}
          fill="#bae6fd"
          fontSize="9"
          fontFamily="JetBrains Mono, monospace"
          fontWeight="600"
        >
          {originCountry}
        </text>
        <text
          x={isEastOrigin ? 244 : 16}
          y={isEastOrigin ? 217 : 180}
          fill={tariffDeltaPp >= 0 ? '#34d399' : '#fbbf24'}
          fontSize="8.5"
          fontFamily="JetBrains Mono, monospace"
        >
          {tariffDeltaPp >= 0 ? `+${tariffDeltaPp}pp` : `${tariffDeltaPp}pp`} duty
        </text>

        {/* Constellation Nodes */}
        {INDIA_NODES.map((node) => (
          <g key={node.id}>
            <circle
              cx={node.x}
              cy={node.y}
              r={node.major ? 4.2 : node.port ? 3.2 : 2.3}
              fill={node.major ? '#f0abfc' : node.port ? '#38bdf8' : '#e0f2fe'}
            />
            {(node.major || node.port) && (
              <circle
                cx={node.x}
                cy={node.y}
                r={node.major ? 8 : 6}
                fill="none"
                stroke={node.major ? '#c084fc' : '#38bdf8'}
                strokeOpacity="0.45"
                strokeWidth="1"
              />
            )}
          </g>
        ))}
      </svg>
    </div>
  );
};

export const CommodityEmblem: React.FC<{ commodityId: CommodityId; className?: string }> = ({
  commodityId,
  className = 'w-12 h-12',
}) => {
  if (commodityId.includes('palm')) {
    return (
      <svg viewBox="0 0 56 56" className={className} aria-hidden="true">
        <defs>
          <radialGradient id="palmBg" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#7c2d12" />
            <stop offset="100%" stopColor="#1e1b4b" />
          </radialGradient>
          <radialGradient id="palmFruit" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#fb923c" />
            <stop offset="55%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#7f1d1d" />
          </radialGradient>
        </defs>
        <rect width="56" height="56" rx="10" fill="url(#palmBg)" />
        <ellipse cx="22" cy="28" rx="11" ry="12" fill="url(#palmFruit)" />
        <ellipse cx="35" cy="31" rx="10" ry="11" fill="#ea580c" />
        <circle cx="35" cy="31" r="6" fill="#fde047" />
        <circle cx="35" cy="31" r="3" fill="#7c2d12" />
        <path d="M16 18 C24 14 34 15 41 20" stroke="#4ade80" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      </svg>
    );
  }
  if (commodityId.includes('soybean')) {
    return (
      <svg viewBox="0 0 56 56" className={className} aria-hidden="true">
        <defs>
          <radialGradient id="soyBg" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#365314" />
            <stop offset="100%" stopColor="#0f172a" />
          </radialGradient>
        </defs>
        <rect width="56" height="56" rx="10" fill="url(#soyBg)" />
        <path d="M12 36 C16 18 32 13 44 20 C40 36 25 43 12 36 Z" fill="#65a30d" stroke="#bef264" strokeWidth="1.4" />
        <circle cx="22" cy="30" r="4.5" fill="#fde68a" />
        <circle cx="31" cy="26" r="4.5" fill="#fcd34d" />
        <circle cx="38" cy="22" r="3.5" fill="#fef08a" />
      </svg>
    );
  }
  if (commodityId.includes('sunflower')) {
    return (
      <svg viewBox="0 0 56 56" className={className} aria-hidden="true">
        <defs>
          <radialGradient id="sunBg" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#713f12" />
            <stop offset="100%" stopColor="#1e1b4b" />
          </radialGradient>
        </defs>
        <rect width="56" height="56" rx="10" fill="url(#sunBg)" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <ellipse
            key={deg}
            cx="28"
            cy="14"
            rx="4.2"
            ry="8"
            fill="#facc15"
            transform={`rotate(${deg} 28 28)`}
          />
        ))}
        <circle cx="28" cy="28" r="9.5" fill="#451a03" stroke="#f59e0b" strokeWidth="1.5" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 56 56" className={className} aria-hidden="true">
      <rect width="56" height="56" rx="10" fill="#1e293b" />
      <circle cx="28" cy="28" r="14" stroke="#94a3b8" strokeWidth="2" strokeDasharray="4 4" fill="none" />
      <text x="28" y="33" textAnchor="middle" fill="#cbd5e1" fontSize="14" fontWeight="700">
        ?
      </text>
    </svg>
  );
};
