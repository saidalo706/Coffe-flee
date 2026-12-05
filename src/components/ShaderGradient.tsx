"use client";
import { useEffect, useRef, useState } from "react";

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }`;
const FRAG = `
precision mediump float;
uniform vec2 r; uniform float t;
vec3 A = vec3(0.957, 0.635, 0.106); // янтарь
vec3 B = vec3(1.0, 0.824, 0.478);   // мёд
vec3 C = vec3(0.91, 0.54, 0.05);    // тёмный янтарь
void main(){
  vec2 uv = gl_FragCoord.xy / r;
  float k = r.x / r.y;
  vec2 q = vec2(uv.x * k, uv.y);
  float w = sin(q.x * 2.2 + t * 0.35) + sin(q.y * 3.1 - t * 0.28) + sin((q.x + q.y) * 1.7 + t * 0.2);
  w = w / 3.0 * 0.5 + 0.5;
  float v = sin(q.x * 4.0 - t * 0.22 + w * 3.0) * 0.5 + 0.5;
  vec3 col = mix(A, B, w);
  col = mix(col, C, v * 0.35);
  gl_FragColor = vec4(col, 1.0);
}`;

function weakDevice(): boolean {
  const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    (n.hardwareConcurrency ?? 8) <= 2 ||
    (n.deviceMemory ?? 8) <= 2 ||
    !!n.connection?.saveData
  );
}

/**
 * Шейдерный градиент на WebGL. Под ним всегда лежит статический CSS-градиент:
 * он остаётся на слабых устройствах, при reduced motion и если WebGL недоступен.
 */
export default function ShaderGradient({ className = "" }: { className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [mode, setMode] = useState<"fallback" | "on">("fallback");

  useEffect(() => {
    const cv = canvas.current;
    if (!cv || weakDevice()) return;
    const gl = cv.getContext("webgl", { antialias: false, powerPreference: "low-power" });
    if (!gl) return;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
    };
    const vs = compile(gl.VERTEX_SHADER, VERT);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "p");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(prog, "r");
    const uT = gl.getUniformLocation(prog, "t");

    // Рисуем в половинном разрешении: градиент мягкий, видеокарта не нагружается.
    const resize = () => {
      const w = Math.max(2, Math.floor(cv.clientWidth * 0.5));
      const h = Math.max(2, Math.floor(cv.clientHeight * 0.5));
      cv.width = w;
      cv.height = h;
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uR, w, h);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);

    let visible = true;
    let raf = 0;
    const start = performance.now();
    const frame = (now: number) => {
      if (visible) {
        gl.uniform1f(uT, (now - start) / 1000);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(cv);

    const lost = (e: Event) => {
      e.preventDefault();
      setMode("fallback");
    };
    cv.addEventListener("webglcontextlost", lost);
    setMode("on");

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      cv.removeEventListener("webglcontextlost", lost);
    };
  }, []);

  return (
    <div
      data-shader={mode}
      aria-hidden
      className={`absolute inset-0 -z-10 ${className}`}
      style={{ background: "linear-gradient(135deg, #f4a21b 0%, #ffd27a 55%, #f4a21b 100%)" }}
    >
      <canvas ref={canvas} className={`h-full w-full transition-opacity duration-700 ${mode === "on" ? "opacity-100" : "opacity-0"}`} />
    </div>
  );
}
