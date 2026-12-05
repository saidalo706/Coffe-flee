import { AbsoluteFill, Easing, interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { loadFont } from "@remotion/google-fonts/Geologica";

const { fontFamily } = loadFont("normal", { weights: ["800"], subsets: ["cyrillic", "latin"] });

const AMBER = "#f4a21b";
const HONEY = "#ffd27a";
const UMBER = "#2b1508";

// Стакан (форма) и его внутренний контур для маски жидкости.
const GLASS = "M300 360H780L725 990Q720 1030 680 1030H400Q360 1030 355 990Z";
const LEFT = 300, RIGHT = 780, TOP = 360, BOTTOM = 1030;

const Liquid: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const level = interpolate(frame, [0.4 * fps, 3.2 * fps], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.45, 0, 0.2, 1),
  });
  const surface = BOTTOM - level * (BOTTOM - TOP - 90);
  const amp = interpolate(level, [0, 0.2, 1], [0, 16, 9]);
  const points: string[] = [];
  for (let x = LEFT - 10; x <= RIGHT + 10; x += 12) {
    const y = surface + Math.sin(x / 38 + frame / 9) * amp + Math.sin(x / 17 - frame / 6) * (amp / 3);
    points.push(`${x},${y.toFixed(1)}`);
  }
  const d = `M${LEFT - 10},${BOTTOM + 10} L${points.join(" L")} L${RIGHT + 10},${BOTTOM + 10}Z`;

  return (
    <g clipPath="url(#glassClip)">
      <path d={d} fill="url(#amberGrad)" />
      <path d={`M${points.join(" L")}`} fill="none" stroke={HONEY} strokeWidth={5} opacity={0.9} />
      {Array.from({ length: 16 }, (_, i) => {
        const period = 110 + random(`p${i}`) * 80;
        const t = ((frame + random(`o${i}`) * period) % period) / period;
        const x = LEFT + 80 + random(`x${i}`) * (RIGHT - LEFT - 160) + Math.sin(frame / 14 + i) * 8;
        const y = BOTTOM - 20 - t * Math.max(0, BOTTOM - 20 - surface);
        const r = 4 + random(`r${i}`) * 9;
        return level > 0.15 ? <circle key={i} cx={x} cy={y} r={r} fill="none" stroke="#fff3d0" strokeWidth={2.5} opacity={0.75 * (1 - t * 0.6)} /> : null;
      })}
    </g>
  );
};

const Steam: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const appear = interpolate(frame, [2.8 * fps, 4 * fps], [0, 0.6], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <g fill="none" stroke="#fff6e2" strokeWidth={9} strokeLinecap="round" opacity={appear}>
      {[460, 540, 620].map((x, i) => {
        const sway = Math.sin(frame / 18 + i * 1.7) * 14;
        const rise = ((frame * 0.6 + i * 40) % 120) / 120;
        return (
          <path
            key={x}
            d={`M${x + sway} 330c-26-26 26-46 0-74s24-44 0-70`}
            style={{ translate: `0px ${-rise * 40}px`, opacity: 1 - rise * 0.8 }}
          />
        );
      })}
    </g>
  );
};

const Title: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const line = (start: number) =>
    interpolate(frame, [start * fps, (start + 0.9) * fps], [105, 0], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.bezier(0.16, 1, 0.3, 1),
    });
  const row = (text: string, start: number, size: number, color: string) => (
    <div style={{ overflow: "hidden", lineHeight: 1 }}>
      <div style={{ translate: `0 ${line(start)}%`, fontSize: size, color, fontFamily, fontWeight: 800, letterSpacing: "-0.03em" }}>{text}</div>
    </div>
  );
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 1000, textAlign: "center" }}>
      {row("AMBER", 3.0, 140, HONEY)}
      {row("COFFEE", 3.25, 140, "#fff8ea")}
    </div>
  );
};

export const AmberPour: React.FC = () => {
  const frame = useCurrentFrame();
  const glow = interpolate(frame, [0, 120], [0.25, 0.9], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: UMBER }}>
      <AbsoluteFill style={{ background: `radial-gradient(60% 45% at 50% 52%, rgba(244,162,27,${glow * 0.55}), transparent 70%)` }} />
      <svg width="1080" height="1350" viewBox="0 0 1080 1350" style={{ position: "absolute", inset: 0, translate: "0 -100px" }}>
        <defs>
          <clipPath id="glassClip">
            <path d={GLASS} />
          </clipPath>
          <linearGradient id="amberGrad" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={AMBER} />
            <stop offset="1" stopColor="#b5560a" />
          </linearGradient>
        </defs>
        <ellipse cx="540" cy="1048" rx="260" ry="22" fill="#000" opacity={0.35} />
        <path d={GLASS} fill="rgba(255,244,214,0.07)" />
        <Liquid />
        <path d={GLASS} fill="none" stroke="#fff3d0" strokeOpacity={0.85} strokeWidth={7} strokeLinejoin="round" />
        <path d="M340 420L385 940" stroke="#fff" strokeOpacity={0.35} strokeWidth={10} strokeLinecap="round" />
        <Steam />
      </svg>
      <Title />
    </AbsoluteFill>
  );
};
