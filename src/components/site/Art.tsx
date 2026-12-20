import { useId } from 'react';

/** Home hero: teal wall + desk props (books, pen cup, lamp) – original illustration. */
export function DeskScene({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 1440 700" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <defs>
        <linearGradient id="dw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#0a7b95" /><stop offset=".55" stopColor="#0b4f6e" /><stop offset="1" stopColor="#082f48" /></linearGradient>
        <radialGradient id="dg" cx=".62" cy=".15" r=".7"><stop offset="0" stopColor="#35c4d8" stopOpacity=".45" /><stop offset="1" stopColor="#35c4d8" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="1440" height="700" fill="url(#dw)" /><rect width="1440" height="700" fill="url(#dg)" />
      {/* desk */}<rect y="610" width="1440" height="90" fill="#071f33" />
      {/* books left */}
      <g transform="translate(0 70)"><rect x="95" y="410" width="150" height="205" rx="4" fill="#b8324d" /><rect x="95" y="410" width="18" height="205" fill="#8f2339" /><rect x="0" y="540" width="260" height="34" fill="#d9d4cc" /><rect x="0" y="574" width="270" height="34" fill="#a42a43" /></g>
      <circle cx="30" cy="540" r="30" fill="#1a1f2a" opacity=".75" />
      {/* pen cup */}
      <g transform="translate(940 450)"><rect x="40" y="95" width="110" height="140" rx="10" fill="#10252f" />{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={55 + i * 18} y={-10 - (i % 3) * 22} width="6" height={105 + (i % 3) * 22} fill={['#e4c9a0', '#c9d3d8', '#bf6a7a', '#e9e3d6', '#d2a37a'][i]} transform={`rotate(${(i - 2) * 7} ${58 + i * 18} 110)`} />)}</g>
      {/* lamp + pen cup right */}
      <g transform="translate(1250 430)"><rect x="0" y="40" width="190" height="210" fill="#0f3a47" /><rect x="40" y="60" width="90" height="120" fill="#1c5a68" opacity=".6" />{[0, 1, 2, 3].map((i) => <rect key={i} x={105 + i * 15} y={-20 + (i % 2) * 18} width="7" height="130" fill={['#c4506b', '#e7c3a3', '#d65c76', '#b9c4cc'][i]} transform={`rotate(${(i - 1.5) * 9} 110 110)`} />)}</g>
      <path d="M1340 400 q70 -30 100 20 l-95 40z" fill="#b66a4e" opacity=".85" />
      <rect x="600" y="590" width="120" height="16" fill="#0c2c40" opacity=".8" /><rect x="820" y="598" width="190" height="10" fill="#8a5b49" opacity=".7" />
    </svg>
  );
}

/** Dark "photo" band used behind the "Tired of paying…" section. */
export function DarkBand({ className = '' }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 1440 480" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <defs>
        <linearGradient id={id + 'a'} x1="0" x2="1"><stop offset="0" stopColor="#4a3a2e" /><stop offset=".55" stopColor="#2b2420" /><stop offset="1" stopColor="#050505" /></linearGradient>
        <pattern id={id + 'p'} width="90" height="60" patternUnits="userSpaceOnUse"><rect width="90" height="60" fill="none" /><path d="M0 30h90M45 0v30M0 30v30" stroke="#000" strokeOpacity=".22" strokeWidth="2" /></pattern>
      </defs>
      <rect width="1440" height="480" fill={`url(#${id}a)`} /><rect width="1440" height="480" fill={`url(#${id}p)`} />
      <g fill="none" stroke="#0d0d0d" strokeWidth="9" opacity=".92">{Array.from({ length: 9 }).map((_, i) => <path key={i} d={`M${i * 160 - 20} 380 q40 -70 80 0 t80 0`} />)}<path d="M0 395H1440M0 330H1440" strokeWidth="12" /></g>
      <circle cx="180" cy="270" r="22" fill="#111" />
      <ellipse cx="1010" cy="470" rx="320" ry="140" fill="#000" opacity=".6" />
    </svg>
  );
}

/** Product-page hero: deep-space gradient with stars + glowing hand-like swoosh, and curved white bottom. */
export function SpaceHero({ className = '' }: { className?: string }) {
  const id = useId();
  const stars = Array.from({ length: 90 }, (_, i) => ({ x: (i * 977) % 1440, y: (i * 389) % 520, r: ((i * 7) % 3) * 0.6 + 0.5, o: 0.3 + ((i * 13) % 7) / 10 }));
  return (
    <svg viewBox="0 0 1440 640" preserveAspectRatio="xMidYMid slice" className={className} aria-hidden>
      <defs>
        <linearGradient id={id + 'g'} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#030617" /><stop offset=".5" stopColor="#0b1a3b" /><stop offset="1" stopColor="#10264a" /></linearGradient>
        <radialGradient id={id + 'h'} cx=".3" cy=".55" r=".5"><stop offset="0" stopColor="#4fb7e8" stopOpacity=".55" /><stop offset="1" stopColor="#4fb7e8" stopOpacity="0" /></radialGradient>
        <filter id={id + 'b'}><feGaussianBlur stdDeviation="14" /></filter>
      </defs>
      <rect width="1440" height="640" fill={`url(#${id}g)`} /><rect width="1440" height="640" fill={`url(#${id}h)`} />
      {stars.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#cfe8ff" opacity={s.o} />)}
      <path d="M-60 470 C 120 300, 330 250, 560 330 S 700 330, 640 270" fill="none" stroke="#5cc6f5" strokeWidth="46" strokeLinecap="round" opacity=".28" filter={`url(#${id}b)`} />
      <path d="M-60 470 C 120 300, 330 250, 560 330" fill="none" stroke="#9fdcff" strokeWidth="3" opacity=".7" />
      {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${420 + i * 18} ${320 + i * 6} l${150 + i * 10} ${-20 - i * 6}`} stroke="#b9e6ff" strokeWidth="2" opacity=".5" />)}
    </svg>
  );
}
export const Wave = ({ fill = '#fff', className = '' }: { fill?: string; className?: string }) => (
  <svg viewBox="0 0 1440 90" preserveAspectRatio="none" className={className} aria-hidden><path d="M0 90 V35 C 300 110, 520 0, 760 30 S 1220 100, 1440 20 V90Z" fill={fill} /></svg>
);

/** Pricing hero splash (blue/teal burst). */
export function Splash({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 600 560" className={className} aria-hidden>
      <defs><linearGradient id="sp" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7de7e6" /><stop offset=".5" stopColor="#1b8fe0" /><stop offset="1" stopColor="#0b3aa8" /></linearGradient></defs>
      {Array.from({ length: 22 }).map((_, i) => { const a = (i / 22) * Math.PI * 1.15 + 1.9, l = 210 + ((i * 53) % 130); return <path key={i} d={`M420 300 L${420 + Math.cos(a) * l} ${300 + Math.sin(a) * l} L${420 + Math.cos(a + 0.12) * (l * 0.55)} ${300 + Math.sin(a + 0.12) * (l * 0.55)}Z`} fill="url(#sp)" opacity={0.55 + (i % 4) * 0.1} />; })}
      <circle cx="430" cy="300" r="70" fill="#0a2f8a" /><circle cx="470" cy="250" r="26" fill="#79e2e0" />
      {Array.from({ length: 26 }).map((_, i) => <circle key={i} cx={150 + ((i * 97) % 380)} cy={40 + ((i * 61) % 460)} r={2 + (i % 5)} fill="#1b8fe0" opacity=".7" />)}
    </svg>
  );
}

/** Blog thumbnail art: dark teal isometric-ish cards + glowing connectors (4 variants). */
export function PostArt({ seed = 0 }: { seed?: number }) {
  const id = useId();
  const v = seed % 4;
  return (
    <svg viewBox="0 0 440 200" preserveAspectRatio="xMidYMid slice" className="w-full h-full block" aria-hidden>
      <defs><linearGradient id={id} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#071a3a" /><stop offset=".6" stopColor="#08425f" /><stop offset="1" stopColor="#0a7a8f" /></linearGradient></defs>
      <rect width="440" height="200" fill={`url(#${id})`} />
      {v === 0 && <g><rect x="120" y="45" width="140" height="105" rx="8" fill="#10304a" stroke="#f2a65a" strokeOpacity=".6" /><path d="M136 130 l25 -28 20 14 30 -38 28 20" stroke="#2fe0c8" strokeWidth="3" fill="none" /><circle cx="236" cy="80" r="16" fill="none" stroke="#36d6e8" strokeWidth="5" />{[50, 92, 134].map((y) => <g key={y}><rect x="40" y={y - 12} width="52" height="26" rx="5" fill="#123a55" stroke="#f2a65a" strokeOpacity=".5" /><rect x="320" y={y - 14} width="34" height="40" rx="4" fill="#dbe8f2" /><circle cx="360" cy={y - 8} r="7" fill="#1ed3a3" /><path d={`M92 ${y} H120 M260 ${y} H320`} stroke="#36d6e8" strokeWidth="1.5" /></g>)}</g>}
      {v === 1 && <g><rect x="30" y="30" width="110" height="140" rx="8" fill="#10304a" stroke="#f2a65a" strokeOpacity=".5" /><rect x="42" y="64" width="86" height="22" rx="4" fill="#27d3e6" opacity=".8" />{[100, 124].map((y) => <rect key={y} x="42" y={y} width="86" height="14" rx="3" fill="#1b4b69" />)}<rect x="170" y="50" width="100" height="100" rx="8" fill="#10304a" stroke="#f2a65a" strokeOpacity=".5" />{[66, 92, 118].map((y) => <rect key={y} x="182" y={y} width="76" height="16" rx="3" fill="#1b4b69" />)}<rect x="305" y="60" width="100" height="80" rx="8" fill="#0f4259" stroke="#36d6e8" /><path d="M140 100 H170 M270 100 H305" stroke="#36d6e8" strokeWidth="2" /></g>}
      {v === 2 && <g><path d="M30 150 C120 150 140 110 220 110 S 340 70 410 40" stroke="#36d6e8" strokeWidth="3" fill="none" strokeDasharray="2 6" />{[[60, 140], [160, 118], [270, 92], [370, 52]].map(([x, y], i) => <g key={i}><ellipse cx={x} cy={y + 16} rx="30" ry="9" fill="#05202f" /><rect x={x - 18} y={y - 22} width="36" height="38" rx="8" fill={i === 3 ? '#dbe8f2' : '#0f4a66'} stroke="#36d6e8" /><circle cx={x} cy={y - 3} r="8" fill={i === 3 ? '#1ed3a3' : '#36d6e8'} /></g>)}</g>}
      {v === 3 && <g>{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={70 + i * 62} y={140 - (i + 1) * 18} width="40" height={(i + 1) * 18} rx="4" fill="#36d6e8" opacity={0.35 + i * 0.13} />)}<path d="M60 120 L140 96 L210 100 L290 62 L380 40" stroke="#f2a65a" strokeWidth="3" fill="none" /></g>}
    </svg>
  );
}
