import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Geologica";

const { fontFamily } = loadFont("normal", { weights: ["800"], subsets: ["cyrillic", "latin"] });

const HONEY = "#ffd27a";
const UMBER = "#2b1508";

// Носик портафильтра и стакан.
const CX = 540;
const SPOUT_Y = 322;
const TOP = 610;
const BOTTOM = 1030;
const GLASS = "M358 610H722L688 1000Q685 1030 652 1030H428Q395 1030 392 1000Z";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

const Machine: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  // Лёгкая вибрация группы во время экстракции.
  const shake = t > 0.7 && t < 3.6 ? Math.sin(frame * 2.1) * 0.7 : 0;
  return (
    <g style={{ translate: `${shake}px 0px` }}>
      <defs>
        <linearGradient id="chrome" x1="0" x2="1">
          <stop offset="0" stopColor="#8d979c" />
          <stop offset="0.25" stopColor="#f4f7f8" />
          <stop offset="0.55" stopColor="#b4bcc0" />
          <stop offset="0.85" stopColor="#eef2f3" />
          <stop offset="1" stopColor="#7e888d" />
        </linearGradient>
        <linearGradient id="steel" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#5a5a60" />
          <stop offset="1" stopColor="#1e1e21" />
        </linearGradient>
        <linearGradient id="brass" x1="0" x2="1">
          <stop offset="0" stopColor="#a8650b" />
          <stop offset="0.5" stopColor="#ffc24d" />
          <stop offset="1" stopColor="#a8650b" />
        </linearGradient>
      </defs>
      {/* Корпус группы */}
      <rect x="300" y="40" width="480" height="190" rx="30" fill="url(#chrome)" />
      <rect x="300" y="196" width="480" height="26" fill="url(#brass)" />
      <rect x="326" y="58" width="12" height="120" rx="6" fill="#fff" opacity="0.55" />
      {/* Корзина и носик портафильтра */}
      <rect x="430" y="222" width="220" height="56" rx="12" fill="url(#steel)" />
      <path d="M494 278H586L566 322H514Z" fill="url(#steel)" />
      <rect x="448" y="230" width="184" height="6" rx="3" fill="#fff" opacity="0.18" />
      {/* Ручка */}
      <rect x="640" y="236" width="300" height="38" rx="19" fill="#17171a" />
      <rect x="652" y="242" width="270" height="6" rx="3" fill="#fff" opacity="0.14" />
    </g>
  );
};

const Pour: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const level = interpolate(t, [1.0, 3.7], [0, 1], { ...clamp, easing: Easing.bezier(0.4, 0, 0.3, 1) });
  const surface = BOTTOM - level * (BOTTOM - TOP - 70);
  const pouring = t > 0.55 && t < 3.9;

  // Струя: падает вниз, потом обрывается сверху.
  const head = Math.min(surface, SPOUT_Y + Math.max(0, t - 0.55) * 2400);
  const tail = SPOUT_Y + interpolate(t, [3.6, 3.95], [0, Math.max(0, surface - SPOUT_Y)], clamp);
  const width = interpolate(t, [0.55, 1.0, 3.3, 3.9], [3, 17, 15, 5], clamp);
  const wobble = Math.sin(frame / 3) * 0.8;

  // Поверхность с волнами.
  const amp = interpolate(level, [0, 0.2, 1], [0, 12, 6]) * (pouring ? 1 : interpolate(t, [3.9, 5.5], [1, 0.3], clamp));
  const pts: [number, number][] = [];
  for (let x = 340; x <= 740; x += 10) {
    const near = Math.exp(-Math.pow((x - CX) / 60, 2)) * (pouring ? 7 : 0);
    pts.push([x, surface + Math.sin(x / 34 + frame / 8) * amp + Math.sin(x / 15 - frame / 5) * (amp / 3) - near]);
  }
  const wave = pts.map(([x, y]) => `${x},${y.toFixed(1)}`).join(" L");
  const body = `M340,1050 L${wave} L740,1050Z`;
  const crema = `M${wave} L740,${(pts[pts.length - 1][1] + 26).toFixed(1)} L${pts
    .slice()
    .reverse()
    .map(([x, y]) => `${x},${(y + 26).toFixed(1)}`)
    .join(" L")}Z`;
  const cremaOpacity = interpolate(t, [1.6, 3.9], [0, 1], clamp);

  return (
    <g>
      <g clipPath="url(#glassClip)">
        <path d={body} fill="url(#coffeeGrad)" />
        <path d={crema} fill="#e8b46a" opacity={cremaOpacity * 0.75} />
        <path d={`M${wave}`} fill="none" stroke="#ffe1a3" strokeWidth={4} opacity={0.9} />
        {/* Струя внутри стакана */}
        {pouring && head > TOP && <rect x={CX - width / 2 + wobble} y={Math.max(tail, TOP)} width={width} height={Math.max(0, head - Math.max(tail, TOP))} fill="url(#streamGrad)" />}
        {/* Пузырьки от удара струи */}
        {level > 0.02 &&
          Array.from({ length: 22 }, (_, i) => {
            const period = 60 + random(`bp${i}`) * 70;
            const phase = ((frame + random(`bo${i}`) * period) % period) / period;
            const x = CX + (random(`bx${i}`) - 0.5) * 150 * (pouring ? 1 : 2) + Math.sin(frame / 12 + i) * 6;
            const y = surface + 80 * (1 - phase) * (pouring ? 1 : 0.2) - phase * 12;
            const r = 3 + random(`br${i}`) * 7;
            const a = pouring ? 0.7 : 0.35;
            return <circle key={i} cx={x} cy={y} r={r} fill="none" stroke="#fff1cf" strokeWidth={2.2} opacity={a * (1 - phase)} />;
          })}
      </g>
      {/* Струя в воздухе */}
      {pouring && (
        <rect x={CX - width / 2 + wobble} y={tail} width={width} height={Math.max(0, Math.min(head, TOP) - tail)} rx={width / 2} fill="url(#streamGrad)" />
      )}
      {/* Капля перед струёй */}
      {t > 0.35 && t < 0.62 && <ellipse cx={CX} cy={SPOUT_Y + (t - 0.35) * 2000} rx={5} ry={8} fill="#7a3d10" />}
      {/* Кольца на поверхности от падающей струи */}
      {pouring &&
        [0, 1, 2].map((i) => {
          const p = ((frame / 28 + i / 3) % 1);
          return <ellipse key={i} cx={CX} cy={surface} rx={20 + p * 120} ry={4 + p * 10} fill="none" stroke="#ffe1a3" strokeWidth={3} opacity={(1 - p) * 0.7} />;
        })}
    </g>
  );
};

const Steam: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const appear = interpolate(frame / fps, [3.8, 5], [0, 0.55], clamp);
  return (
    <g fill="none" stroke="#fff6e2" strokeWidth={9} strokeLinecap="round" opacity={appear}>
      {[450, 540, 630].map((x, i) => {
        const sway = Math.sin(frame / 18 + i * 1.7) * 14;
        const rise = ((frame * 0.6 + i * 40) % 120) / 120;
        return <path key={x} d={`M${x + sway} 585c-24-24 24-42 0-68s22-40 0-64`} style={{ translate: `0px ${-rise * 36}px`, opacity: 1 - rise * 0.8 }} />;
      })}
    </g>
  );
};

const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const line = (start: number) => interpolate(frame, [start * fps, (start + 0.9) * fps], [105, 0], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  const row = (text: string, start: number, color: string) => (
    <div style={{ overflow: "hidden", lineHeight: 1 }}>
      <div style={{ translate: `0 ${line(start)}%`, fontSize: 124, color, fontFamily, fontWeight: 800, letterSpacing: "-0.03em" }}>{text}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1085, textAlign: "center" }}>
      {row("AMBER", 4.1, HONEY)}
      {row("COFFEE", 4.35, "#fff8ea")}
    </div>
  );
};

export const AmberPour: React.FC = () => {
  const frame = useCurrentFrame();
  const glow = interpolate(frame, [0, 130], [0.2, 0.85], clamp);
  return (
    <AbsoluteFill style={{ background: UMBER }}>
      <AbsoluteFill style={{ background: `radial-gradient(55% 40% at 50% 62%, rgba(244,162,27,${glow * 0.5}), transparent 70%)` }} />
      <svg width="1080" height="1350" viewBox="0 0 1080 1350" style={{ position: "absolute", inset: 0 }}>
        <defs>
          <clipPath id="glassClip">
            <path d={GLASS} />
          </clipPath>
          <linearGradient id="coffeeGrad" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#d98a24" />
            <stop offset="0.5" stopColor="#a65a12" />
            <stop offset="1" stopColor="#5e2a08" />
          </linearGradient>
          <linearGradient id="streamGrad" x1="0" x2="1">
            <stop offset="0" stopColor="#5a2a0a" />
            <stop offset="0.45" stopColor="#c47a22" />
            <stop offset="1" stopColor="#4a2008" />
          </linearGradient>
        </defs>
        <ellipse cx="540" cy="1046" rx="250" ry="20" fill="#000" opacity={0.4} />
        <path d={GLASS} fill="rgba(255,244,214,0.07)" />
        <Pour />
        <path d={GLASS} fill="none" stroke="#fff3d0" strokeOpacity={0.9} strokeWidth={6} strokeLinejoin="round" />
        <path d="M392 650L418 960" stroke="#fff" strokeOpacity={0.35} strokeWidth={9} strokeLinecap="round" />
        <Machine />
        <Steam />
      </svg>
      <Title />
    </AbsoluteFill>
  );
};
