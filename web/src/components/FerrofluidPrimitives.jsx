import React, { useContext, useEffect, useId, useRef, useState } from 'react';
import {
  motion,
  useSpring,
  useTransform,
  useMotionValue,
  useVelocity,
  animate,
  AnimatePresence
} from 'motion/react';
import { androidBridge } from '../engine/nutritionEngine';

export const ThemeContext = React.createContext('GREEN');
export const useThemeMode = () => useContext(ThemeContext);

// Exported below createWebGLQuadProgram so it shares the WebGL shader helpers clean of TDZ.

export const AnimatedNumber = ({ value, className = '', suffix = '' }) => {
  const spring = useSpring(Number(value) || 0, {
    stiffness: 160,
    damping: 22,
    mass: 0.65
  });
  const display = useTransform(spring, (v) => Math.round(v).toLocaleString());

  useEffect(() => {
    spring.set(Number(value) || 0);
  }, [value, spring]);

  return (
    <span className={`tabular ${className}`}>
      <motion.span>{display}</motion.span>
      {suffix}
    </span>
  );
};

const parseCssColor = (val, fallback = [0.06, 0.72, 0.5]) => {
  const s = (val || '').trim();
  if (s.startsWith('#') && (s.length === 7 || s.length === 4)) {
    const hex = s.length === 4 ? `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}` : s;
    const r = parseInt(hex.slice(1, 3), 16) / 255;
    const g = parseInt(hex.slice(3, 5), 16) / 255;
    const b = parseInt(hex.slice(5, 7), 16) / 255;
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) return [r, g, b];
  }
  return fallback;
};

const GLSL_NOISE_COMMON = `
precision highp float;

vec3 mod289_3(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289_4(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute_4(vec4 x) { return mod289_4(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt_4(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289_3(i);
  vec4 p = permute_4(
    permute_4(
      permute_4(i.z + vec4(0.0, i1.z, i2.z, 1.0)) + i.y + vec4(0.0, i1.y, i2.y, 1.0)
    ) + i.x + vec4(0.0, i1.x, i2.x, 1.0)
  );
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt_4(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

// Studio HDRI softbox environment map for authentic wet liquid black chrome / mercury reflections
vec3 sampleStudioEnv(vec3 R, vec3 accent) {
  // Primary crisp overhead-left studio softbox strip
  vec3 l1 = normalize(vec3(-0.38, 0.72, 0.58));
  float sb1 = smoothstep(0.74, 0.91, dot(R, l1));
  float sb1Broad = smoothstep(0.32, 0.85, dot(R, l1));

  // Signature curved liquid-chrome studio horizon strip across mid-body
  float ribbonCoord = R.y - 0.14 + 0.22 * R.x;
  float ribbon = exp(-(ribbonCoord * ribbonCoord) * 24.0) * smoothstep(-0.3, 0.5, R.z);

  // Secondary lower-right accent bounce light
  vec3 l2 = normalize(vec3(0.66, -0.52, 0.54));
  float sb2 = smoothstep(0.45, 0.88, dot(R, l2));

  // Studio environment slate gradient so curved chrome never collapses into flat matte black
  vec3 env = mix(vec3(0.018, 0.022, 0.032), vec3(0.11, 0.14, 0.20), smoothstep(-0.2, 0.85, R.y));
  env += vec3(0.95, 0.98, 1.0) * (sb1 * 1.15 + sb1Broad * 0.26 + ribbon * 0.42);
  env += accent * (sb2 * 0.55);
  return env;
}

float sminExp(float a, float b, float k) {
  float res = exp2(-k * a) + exp2(-k * b);
  return -log2(max(res, 0.00001)) / k;
}

// Tapered liquid-cone metaball spike with constant edge sharpness from molten base to wet bead tip
float taperedSpikeGaussian(vec2 p, vec2 a, vec2 b, float rBase, float rTip, float heightBoost) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float ba2 = max(dot(ba, ba), 0.00001);
  float t = clamp(dot(pa, ba) / ba2, 0.0, 1.0);
  float localR = mix(rBase, rTip, pow(t, 0.68));
  vec2 d = p - (a + ba * t);
  float q = dot(d, d) / max(localR * localR, 0.00001);
  return heightBoost * exp(1.25 * (1.0 - q));
}
`;

const createWebGLQuadProgram = (canvas, fragmentSource) => {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: true
  });
  if (!gl) return null;

  const compile = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  };

  const vs = compile(
    gl.VERTEX_SHADER,
    `attribute vec2 a_pos; void main() { gl_Position = vec4(a_pos, 0.0, 1.0); }`
  );
  const fs = compile(gl.FRAGMENT_SHADER, fragmentSource);
  if (!vs || !fs) return null;

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    gl.deleteProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
    gl.STATIC_DRAW
  );

  const posLoc = gl.getAttribLocation(prog, 'a_pos');
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);

  return {
    gl,
    prog,
    cleanup: () => {
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    }
  };
};

/**
 * Full-Viewport WebGL Venom Symbiote Backdrop:
 * Moving glossy viscous symbiote lumps, stretched elastic goo bridges, and branching ridge-noise webs
 * crawling behind the translucent Liquid Glass UI!
 */
const VenomSymbioteCanvas = ({ mode = 'VENOM' }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const isMercury = mode === 'MERCURY';
    const isHive = mode === 'HIVE';

    const fsSrc = `
      ${GLSL_NOISE_COMMON}
      uniform vec2 u_res;
      uniform float u_time;
      uniform vec3 u_accent;
      uniform vec2 u_ptr; // normalized pointer [-1..1]
      uniform float u_ptrActive;
      uniform vec4 u_nodes[7]; // xy = pos in aspect-space, z = radius/weight, w = wobble phase

      float elasticBridge(vec2 p, vec2 a, vec2 b, float rRoot, float maxDist) {
        vec2 ba = b - a;
        float dist = length(ba);
        if (dist > maxDist || dist < 0.001) return 0.0;
        float stretch = 1.0 - smoothstep(maxDist * 0.35, maxDist, dist);
        vec2 pa = p - a;
        float t = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);
        float pinch = 1.0 - 0.72 * sin(t * 3.14159265);
        float wNoise = snoise(vec3(p * 3.5, u_time * 0.45 + t * 2.0)) * 0.012;
        float localR = max(0.012, rRoot * pinch * stretch + wNoise);
        vec2 d = p - (a + ba * t);
        float q = dot(d, d) / (localR * localR);
        return (1.12 * stretch) * exp(1.35 * (1.0 - q));
      }

      float symbioteField(vec2 st) {
        float f = 0.0;
        float aspect = u_res.x / u_res.y;

        float lumpProximity = 0.0;
        vec2 warp = vec2(
          snoise(vec3(st * 1.9, u_time * 0.28)),
          snoise(vec3(st * 1.9 + vec2(4.7, -2.3), u_time * 0.28))
        ) * ${isMercury ? '0.07' : '0.12'};

        for (int i = 0; i < 7; i++) {
          vec4 nd = u_nodes[i];
          vec2 d = (st + warp * 0.52) - nd.xy;
          float r2 = dot(d, d);
          float rad = nd.z * ${isMercury ? '1.15' : '1.0'};
          float q = r2 / max(rad * rad, 0.0001);
          f += 1.25 * exp(2.2 * (1.0 - q));
          lumpProximity += exp(-r2 * 4.2);

          if (!${isMercury ? 'true' : 'false'} && u_ptrActive > 0.01) {
            f += elasticBridge(st, nd.xy, u_ptr, 0.052, 0.72) * u_ptrActive;
          }
        }

        if (${isMercury ? 'true' : 'false'}) {
          return f;
        }

        for (int i = 0; i < 6; i++) {
          vec4 a = u_nodes[i];
          vec4 b = u_nodes[i + 1];
          f += elasticBridge(st, a.xy, b.xy, ${isHive ? '0.074' : '0.068'}, ${isHive ? '1.24' : '1.15'});
          float slide = 0.5 + 0.36 * sin(u_time * (0.82 + float(i) * 0.21) + a.w);
          vec2 beadPos = mix(a.xy, b.xy, slide);
          if (distance(a.xy, b.xy) < 1.14) {
            vec2 bd = st - beadPos;
            f += 1.25 * exp(2.2 * (1.0 - dot(bd, bd) / 0.0028));
          }
        }
        f += elasticBridge(st, u_nodes[0].xy, u_nodes[3].xy, 0.064, 1.20);
        f += elasticBridge(st, u_nodes[2].xy, u_nodes[5].xy, 0.062, 1.20);
        f += elasticBridge(st, u_nodes[1].xy, u_nodes[6].xy, 0.064, 1.16);

        vec2 webWarp = vec2(
          snoise(vec3(st * 1.45, u_time * 0.22)),
          snoise(vec3(st * 1.45 + vec2(5.1, 1.9), u_time * 0.22))
        ) * 0.48;
        float r1 = 1.0 - abs(snoise(vec3((st + webWarp) * 2.2, u_time * 0.25)));
        float r2 = 1.0 - abs(snoise(vec3((st - webWarp * 0.65) * 3.9 + vec2(2.4, -3.1), u_time * 0.32)));
        float r3 = 1.0 - abs(snoise(vec3((st + webWarp * 0.85) * 6.6 + vec2(-1.8, 4.2), u_time * 0.38)));

        float veinsA = pow(clamp(r1, 0.0, 1.0), ${isHive ? '7.8' : '8.6'});
        float veinsB = pow(clamp(r2, 0.0, 1.0), 11.8);
        float veinsC = pow(clamp(r3, 0.0, 1.0), 15.0);

        float edgeMask = smoothstep(0.14, 0.72, length(st * vec2(0.82 / max(aspect, 0.4), 0.70)));
        float ptrMask = u_ptrActive * exp(-dot(st - u_ptr, st - u_ptr) * 3.2) * 0.85;
        float webEnv = clamp(edgeMask * 0.88 + lumpProximity * 0.62 + ptrMask, 0.0, ${isHive ? '1.52' : '1.38'});

        f += (veinsA * 1.28 + veinsB * 0.98 + veinsC * 0.85) * webEnv;
        return f;
      }

      float symbioteHeight(vec2 st, float f) {
        float dome = sqrt(max(0.0, log(max(f, 1.0)) * 0.36));
        float fold = snoise(vec3(st * 4.8, u_time * 0.42)) * ${isMercury ? '0.014' : '0.038'};
        return dome + fold * smoothstep(1.0, 1.35, f);
      }

      void main() {
        float aspect = u_res.x / u_res.y;
        vec2 st = vec2((gl_FragCoord.x / u_res.x - 0.5) * 2.0 * aspect, (gl_FragCoord.y / u_res.y - 0.5) * 2.0);

        float f = symbioteField(st);
        float alpha = smoothstep(0.92, 1.06, f);
        if (alpha < 0.008) {
          gl_FragColor = vec4(0.0);
          return;
        }

        float eps = 0.014;
        float h = symbioteHeight(st, f);
        float hx = symbioteHeight(st + vec2(eps, 0.0), symbioteField(st + vec2(eps, 0.0)));
        float hy = symbioteHeight(st + vec2(0.0, eps), symbioteField(st + vec2(0.0, eps)));
        vec2 grad = vec2(hx - h, hy - h) / eps;
        vec3 N = normalize(vec3(-grad * 0.92, 1.0));
        vec3 V = vec3(0.0, 0.0, 1.0);
        vec3 R = reflect(-V, N);

        vec3 env = sampleStudioEnv(R, u_accent);
        float fresnel = mix(${isMercury ? '0.52' : '0.28'}, 1.0, pow(max(1.0 - max(dot(V, N), 0.0), 0.0001), 2.3));
        vec3 base = ${isMercury ? 'vec3(0.05, 0.08, 0.14)' : 'vec3(0.008, 0.010, 0.016)'};
        vec3 color = mix(base, env, fresnel);

        vec3 halfV = normalize(normalize(vec3(-0.35, 0.75, 0.65)) + V);
        float glint = pow(max(dot(N, halfV), 0.0001), 54.0);
        float rimGlow = pow(max(1.0 - max(dot(V, N), 0.0), 0.0001), 3.2);
        color += vec3(0.95, 0.98, 1.0) * (glint * 0.92) + u_accent * (rimGlow * ${isHive ? '0.68' : '0.45'});

        color = clamp(color, 0.0, 1.0);
        float outAlpha = alpha * ${isMercury ? '0.68' : '0.92'};
        gl_FragColor = vec4(color * outAlpha, outAlpha);
      }
    `;

    const runner = createWebGLQuadProgram(canvas, fsSrc);
    if (!runner) return;

    const { gl, prog, cleanup } = runner;
    const locRes = gl.getUniformLocation(prog, 'u_res');
    const locTime = gl.getUniformLocation(prog, 'u_time');
    const locAccent = gl.getUniformLocation(prog, 'u_accent');
    const locPtr = gl.getUniformLocation(prog, 'u_ptr');
    const locPtrActive = gl.getUniformLocation(prog, 'u_ptrActive');
    const locNodes = Array.from({ length: 7 }, (_, i) => gl.getUniformLocation(prog, `u_nodes[${i}]`));

    const syncSize = () => {
      const w = Math.max(280, Math.round((canvas.clientWidth || window.innerWidth) * 0.65));
      const h = Math.max(420, Math.round((canvas.clientHeight || window.innerHeight) * 0.65));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    };
    syncSize();
    window.addEventListener('resize', syncSize);

    const ptrState = { x: 0.3, y: 0.4, sx: 0.3, sy: 0.4, active: 0 };
    const onPtr = (e) => {
      const aspect = (canvas.width || 1) / Math.max(canvas.height, 1);
      ptrState.x = ((e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1) * aspect;
      ptrState.y = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
      ptrState.active = 1;
    };
    window.addEventListener('pointermove', onPtr, { passive: true });

    // Sweep lumps visibly through header gap, right/left edge channels, and inter-card horizontal seams
    const lumpConfigs = [
      { ax: -0.45, ay: 0.82, fx: 0.34, fy: 0.25, rx: 0.52, ry: 0.16, r: 0.138, p: 0.0 },
      { ax: 0.56, ay: 0.62, fx: 0.27, fy: 0.36, rx: 0.44, ry: 0.26, r: 0.145, p: 1.3 },
      { ax: -0.58, ay: 0.14, fx: 0.31, fy: 0.28, rx: 0.46, ry: 0.32, r: 0.142, p: 2.5 },
      { ax: 0.60, ay: -0.10, fx: 0.25, fy: 0.31, rx: 0.44, ry: 0.30, r: 0.148, p: 3.7 },
      { ax: -0.52, ay: -0.62, fx: 0.29, fy: 0.24, rx: 0.50, ry: 0.22, r: 0.140, p: 4.9 },
      { ax: 0.54, ay: -0.74, fx: 0.33, fy: 0.28, rx: 0.46, ry: 0.18, r: 0.136, p: 0.8 },
      { ax: 0.04, ay: 0.22, fx: 0.24, fy: 0.36, rx: 0.72, ry: 0.58, r: 0.128, p: 2.1 }
    ];

    let rafId;
    let time = 0;
    let smoothPtrActive = 0;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const draw = () => {
      syncSize();
      const style = getComputedStyle(document.documentElement);
      const accentRgb = parseCssColor(style.getPropertyValue('--accent'), [0.06, 0.72, 0.5]);

      ptrState.sx += (ptrState.x - ptrState.sx) * 0.09;
      ptrState.sy += (ptrState.y - ptrState.sy) * 0.09;
      smoothPtrActive += (ptrState.active - smoothPtrActive) * 0.08;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);

      gl.uniform2f(locRes, canvas.width, canvas.height);
      gl.uniform1f(locTime, time);
      gl.uniform3f(locAccent, accentRgb[0], accentRgb[1], accentRgb[2]);
      gl.uniform2f(locPtr, ptrState.sx, ptrState.sy);
      gl.uniform1f(locPtrActive, smoothPtrActive);

      const aspect = canvas.width / Math.max(canvas.height, 1);
      lumpConfigs.forEach((c, i) => {
        const bx = c.ax * aspect + Math.sin(time * c.fx + c.p) * c.rx * aspect;
        const by = c.ay + Math.cos(time * c.fy + c.p * 1.4) * c.ry;
        // Symbiote lumps lean subtly toward cursor proximity when pointer is active
        const dx = ptrState.sx - bx;
        const dy = ptrState.sy - by;
        const d = Math.hypot(dx, dy) + 0.001;
        const attract = smoothPtrActive * Math.exp(-d * d * 1.6) * 0.18;
        const nx = bx + (dx / d) * attract;
        const ny = by + (dy / d) * attract;
        gl.uniform4f(locNodes[i], nx, ny, c.r, c.p);
      });

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!prefersReduced) {
        time += 0.028;
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      window.removeEventListener('resize', syncSize);
      window.removeEventListener('pointermove', onPtr);
      if (rafId) cancelAnimationFrame(rafId);
      cleanup();
    };
  }, [mode]);

  return <canvas ref={canvasRef} width={430} height={860} className="h-full w-full opacity-95" />;
};

/**
 * Peanuts Comic Strip Living Backdrop (for SNOOPY theme):
 * Drifting Schulz hand-inked puffy clouds, fluttering canary-yellow Woodstocks with dashed flight trails,
 * comic sky tint, and bottom meadow ink grass tufts!
 */
const PeanutsWoodstockFlight = ({ top, delay, duration, flip = false }) => (
  <motion.div
    initial={{ x: flip ? '110vw' : '-16vw', y: 0 }}
    animate={{
      x: flip ? ['110vw', '45vw', '-18vw'] : ['-16vw', '48vw', '112vw'],
      y: [0, -14, 8, -10, 0]
    }}
    transition={{ duration, delay, repeat: Infinity, ease: 'linear' }}
    className="pointer-events-none fixed left-0 z-0"
    style={{ top }}
  >
    <svg width="64" height="36" viewBox="0 0 64 36" className={flip ? '-scale-x-100' : ''}>
      {/* Dashed comic flight trail */}
      <path d="M 2 22 Q 14 14, 24 22" fill="none" stroke="#18181b" strokeWidth="1.6" strokeDasharray="4 4" strokeLinecap="round" />
      {/* Woodstock canary body + Schulz spiky crest */}
      <g transform="translate(26, 6)">
        <path d="M 10 2 L 13 7 L 17 3 L 16 9 L 21 7 L 18 11 C 23 12, 26 16, 25 21 C 23 25, 16 26, 11 23 C 7 21, 7 15, 10 11 L 7 6 Z" fill="#facc15" stroke="#18181b" strokeWidth="2.1" strokeLinejoin="round" />
        {/* Beak */}
        <path d="M 24 15 L 31 13 L 25 18 Z" fill="#facc15" stroke="#18181b" strokeWidth="1.8" strokeLinejoin="round" />
        {/* Flapping Wing */}
        <motion.path
          d="M 12 16 Q 4 8, 2 14 Q 6 19, 13 18"
          fill="#fde047"
          stroke="#18181b"
          strokeWidth="1.8"
          animate={{ rotate: [-14, 22, -14] }}
          transition={{ duration: 0.38, repeat: Infinity, ease: 'easeInOut' }}
          style={{ originX: '12px', originY: '16px' }}
        />
        <circle cx="21" cy="14" r="1.4" fill="#18181b" />
      </g>
    </svg>
  </motion.div>
);

const PeanutsSkyBackdrop = () => (
  <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
    {/* Sunny Peanuts Sunday Sky wash */}
    <div
      className="absolute inset-x-0 top-0 h-[44vh]"
      style={{
        background: 'linear-gradient(180deg, rgba(125, 211, 252, 0.38) 0%, rgba(250, 204, 21, 0.10) 68%, transparent 100%)'
      }}
    />

    {/* Hand-inked drifting Schulz Clouds positioned clear of masthead lettering */}
    <motion.svg
      width="116"
      height="52"
      viewBox="0 0 168 74"
      animate={{ x: [-12, 24, -12] }}
      transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute top-3 left-[48%] opacity-85"
    >
      <path
        d="M 24 54 C 12 54, 6 44, 14 35 C 12 22, 26 14, 38 22 C 48 10, 74 10, 84 24 C 98 16, 118 22, 118 36 C 132 36, 138 50, 124 54 Z"
        fill="#faf5e8"
        stroke="#1d1b18"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    </motion.svg>

    <motion.svg
      width="132"
      height="58"
      viewBox="0 0 148 66"
      animate={{ x: [18, -28, 18] }}
      transition={{ duration: 28, repeat: Infinity, ease: 'easeInOut' }}
      className="absolute top-44 -right-8 opacity-75"
    >
      <path
        d="M 20 50 C 8 50, 6 38, 16 32 C 18 18, 38 14, 48 24 C 60 12, 86 14, 94 28 C 110 26, 122 40, 110 50 Z"
        fill="#faf5e8"
        stroke="#1d1b18"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
    </motion.svg>

    {/* Fluttering Woodstocks gliding across screen margins & gaps */}
    <PeanutsWoodstockFlight top="11vh" delay={0} duration={15} />
    <PeanutsWoodstockFlight top="43vh" delay={4} duration={19} flip />
    <PeanutsWoodstockFlight top="78vh" delay={2} duration={17} />

    {/* Bottom Meadow Grass & Iconic Charlie Brown Zig-Zag Horizon Accent */}
    <div
      className="absolute inset-x-0 bottom-0 h-20"
      style={{
        background: 'linear-gradient(180deg, transparent 0%, rgba(163, 230, 53, 0.24) 65%, rgba(101, 163, 13, 0.28) 100%)'
      }}
    />
    <svg className="absolute inset-x-0 bottom-0 h-8 w-full opacity-45" preserveAspectRatio="none" viewBox="0 0 400 32">
      <path
        d="M0,32 L12,18 L20,32 L36,16 L46,32 L74,20 L84,32 L120,14 L132,32 L180,19 L190,32 L245,15 L258,32 L310,18 L322,32 L366,14 L380,32 L400,22"
        fill="none"
        stroke="#18181b"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </div>
);

// Theme-Reactive Living Backdrop (Each theme fundamentally changes the visual universe!)
export const LiquidMeshBackdrop = () => {
  const theme = useThemeMode();

  if (theme === 'SNOOPY') {
    return <PeanutsSkyBackdrop />;
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <motion.div
        animate={{ x: [-20, 30, -10, -20], y: [-15, 25, 0, -15], scale: [1, 1.12, 0.96, 1] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-32 left-1/2 -translate-x-1/2 h-[420px] w-[520px] rounded-full blur-[95px]"
        style={{ background: 'var(--mesh-a)' }}
      />
      <motion.div
        animate={{ x: [25, -30, 15, 25], y: [15, -20, 10, 15], scale: [1.05, 0.94, 1.1, 1.05] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute top-1/3 -right-24 h-[380px] w-[380px] rounded-full blur-[100px]"
        style={{ background: 'var(--mesh-b)' }}
      />
      <motion.div
        animate={{ x: [-20, 20, -20], y: [20, -15, 20] }}
        transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-24 -left-20 h-[360px] w-[360px] rounded-full blur-[95px]"
        style={{ background: 'var(--mesh-c)' }}
      />
      {theme !== 'BEIGE' && (
        <div className="absolute inset-0">
          <VenomSymbioteCanvas
            mode={theme === 'GLASS' ? 'MERCURY' : theme === 'PURPLE' ? 'HIVE' : 'VENOM'}
          />
        </div>
      )}
    </div>
  );
};

/**
 * Authentic Charles Schulz Side-Profile Snoopy + 3/4 Peanuts Red Doghouse + Woodstock (for SNOOPY theme)
 */
const SnoopyDoghouseHero = ({ isOver, impulseKey }) => {
  const [excited, setExcited] = useState(false);

  useEffect(() => {
    if (impulseKey > 0) {
      setExcited(true);
      const timer = setTimeout(() => setExcited(false), 1100);
      return () => clearTimeout(timer);
    }
  }, [impulseKey]);

  return (
    <motion.div
      onPointerEnter={() => setExcited(true)}
      onPointerLeave={() => setExcited(false)}
      onClick={(e) => {
        e.stopPropagation();
        androidBridge.haptic('confirm');
        setExcited((v) => !v);
      }}
      whileTap={{ scale: 0.95 }}
      className="relative h-[138px] w-[164px] shrink-0 cursor-pointer select-none flex items-center justify-center"
    >
      {/* Vintage Comic Speech Balloon with Ink Tail */}
      <AnimatePresence>
        {(excited || isOver) && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.78 }}
            animate={{ opacity: 1, y: -2, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.82 }}
            transition={{ type: 'spring', stiffness: 420, damping: 20 }}
            className="absolute -top-2 right-1 z-20 rounded-[8px] bg-[#faf5e8] px-2.5 py-0.5 text-[10px] font-bold tracking-wider text-[#1d1b18]"
            style={{ border: '2px solid #1d1b18', boxShadow: '2px 2px 0 #1d1b18' }}
          >
            {isOver ? 'GOOD GRIEF!' : 'SUPPER! ♪'}
            <span
              className="absolute -bottom-1.5 left-5 h-2.5 w-2.5 rotate-45 bg-[#faf5e8]"
              style={{ borderRight: '2px solid #1d1b18', borderBottom: '2px solid #1d1b18' }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <svg viewBox="0 0 180 144" className="h-full w-full overflow-visible">
        {/* Hand-Inked Ground Tuft Line */}
        <path
          d="M 12 132 L 170 132 M 18 132 L 15 126 M 22 132 L 24 127 M 158 132 L 161 126 M 164 132 L 167 128"
          fill="none"
          stroke="#1d1b18"
          strokeWidth="2.2"
          strokeLinecap="round"
        />

        {/* Classic 3/4 Side-Perspective Red Peanuts Doghouse */}
        <g>
          {/* Left Front Shadowed Gable Wall */}
          <path d="M 28 84 L 48 62 L 68 84 L 68 132 L 28 132 Z" fill="#b91c1c" stroke="#1d1b18" strokeWidth="2.4" strokeLinejoin="round" />
          {/* Dark Arched Front Doorway */}
          <path d="M 39 132 L 39 106 C 39 95, 57 95, 57 106 L 57 132 Z" fill="#1d1b18" />
          {/* Side Planked Crimson Wall */}
          <rect x="68" y="84" width="88" height="48" fill="#d9381e" stroke="#1d1b18" strokeWidth="2.4" strokeLinejoin="round" />
          {/* Horizontal Schulz Siding Ink Seams */}
          <line x1="68" y1="96" x2="156" y2="96" stroke="#1d1b18" strokeWidth="1.5" strokeOpacity="0.6" />
          <line x1="68" y1="108" x2="156" y2="108" stroke="#1d1b18" strokeWidth="1.5" strokeOpacity="0.6" />
          <line x1="68" y1="120" x2="156" y2="120" stroke="#1d1b18" strokeWidth="1.5" strokeOpacity="0.6" />
          {/* Sloped Roof Side Plane */}
          <path d="M 46 58 L 144 58 L 163 84 L 66 84 Z" fill="#e0482e" stroke="#1d1b18" strokeWidth="2.4" strokeLinejoin="round" />
          {/* Front Roof Trim Edge */}
          <path d="M 21 86 L 46 58 L 66 84 L 59 88 L 46 70 L 27 89 Z" fill="#d9381e" stroke="#1d1b18" strokeWidth="2.2" strokeLinejoin="round" />
          {/* Roof Plank Lines */}
          <line x1="56" y1="71" x2="153" y2="71" stroke="#1d1b18" strokeWidth="1.4" strokeOpacity="0.5" />
        </g>

        {/* Authentic Side-Profile Roof-Top Snoopy lying horizontally */}
        <motion.g
          animate={
            excited
              ? { y: [0, -7, 0, -5, 0], rotate: [0, -1.5, 1.5, 0] }
              : { y: [0, -1.2, 0] }
          }
          transition={
            excited
              ? { duration: 0.72, repeat: Infinity, ease: 'easeInOut' }
              : { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
          }
          style={{ originX: '100px', originY: '56px' }}
        >
          {/* Tail Wag */}
          <motion.path
            d="M 60 54 Q 50 47, 52 40"
            fill="none"
            stroke="#1d1b18"
            strokeWidth="2.4"
            strokeLinecap="round"
            animate={{ rotate: excited ? [-16, 22, -16] : [-4, 8, -4] }}
            transition={{ duration: excited ? 0.32 : 2.0, repeat: Infinity }}
            style={{ originX: '60px', originY: '54px' }}
          />
          {/* Iconic Upright Big Snoopy Hind Foot on Left Edge of Roof */}
          <path
            d="M 55 57 C 48 56, 46 46, 52 42 C 58 38, 64 44, 64 56 Z"
            fill="#ffffff"
            stroke="#1d1b18"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Horizontal Beagle Torso + Belly Ridge */}
          <path
            d="M 62 57 C 66 47, 82 44, 96 47 C 106 49, 114 48, 120 49 L 120 57 Z"
            fill="#ffffff"
            stroke="#1d1b18"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          {/* Paw Folded Across Chest */}
          <ellipse cx="92" cy="49" rx="7" ry="4" fill="#ffffff" stroke="#1d1b18" strokeWidth="2.2" />
          {/* Classic Red Dog Collar */}
          <path d="M 118 47 L 122 57" stroke="#d9381e" strokeWidth="4.2" strokeLinecap="round" />

          {/* Iconic Two-Lobe Peanut Beagle Head Pointing Upward Toward the Sky */}
          <g transform="translate(115, 16)">
            <path
              d="M 4 38 C -2 34, 0 24, 9 22 C 13 14, 21 5, 32 7 C 41 9, 44 20, 36 29 C 31 35, 22 40, 12 41 Z"
              fill="#ffffff"
              stroke="#1d1b18"
              strokeWidth="2.4"
              strokeLinejoin="round"
            />
            {/* Big Round Glossy Beagle Nose on Sky-Facing Tip */}
            <circle cx="35" cy="9" r="4.5" fill="#1d1b18" />
            <circle cx="33.5" cy="7.5" r="1.2" fill="#ffffff" />
            {/* Content Closed Eye or Perked Eye on Hover + Smiling Snout Line */}
            {excited ? (
              <ellipse cx="21" cy="18" rx="1.8" ry="2.8" fill="#1d1b18" />
            ) : (
              <path d="M 18 19 Q 22 16, 25 19" fill="none" stroke="#1d1b18" strokeWidth="2.0" strokeLinecap="round" />
            )}
            <path d="M 28 28 Q 33 27, 36 22" fill="none" stroke="#1d1b18" strokeWidth="1.9" strokeLinecap="round" />
            {/* Signature Tear-Drop Black Ear Hanging Down Over Roof */}
            <motion.path
              d="M 8 28 C 1 30, -3 41, 2 46 C 7 50, 14 44, 13 34 C 12 30, 10 28, 8 28 Z"
              fill="#1d1b18"
              animate={{ rotate: excited ? [0, 22, -6, 18, 0] : [0, 4, 0] }}
              transition={{ duration: excited ? 0.52 : 3.0, repeat: Infinity }}
              style={{ originX: '9px', originY: '29px' }}
            />
          </g>

          {/* Tiny Canary-Yellow Woodstock standing proudly on Snoopy's belly! */}
          <g transform="translate(80, 22)">
            <motion.g
              animate={excited ? { y: [-1, -6, -1], rotate: [-5, 7, -5] } : { y: [0, -1.5, 0] }}
              transition={{ duration: excited ? 0.44 : 2.2, repeat: Infinity }}
              style={{ originX: '10px', originY: '20px' }}
            >
              {/* Little Bird Legs */}
              <path d="M 9 20 L 9 25 M 13 20 L 13 25" stroke="#1d1b18" strokeWidth="1.6" strokeLinecap="round" />
              <path
                d="M 6 2 L 9 6 L 13 2 L 12 7 L 16 6 L 13 10 C 17 11, 18 16, 15 19 C 12 21, 7 21, 5 18 C 3 15, 5 11, 7 8 L 4 3 Z"
                fill="#f2c94c"
                stroke="#1d1b18"
                strokeWidth="2.0"
                strokeLinejoin="round"
              />
              <path d="M 16 12 L 22 10 L 16 15 Z" fill="#f2c94c" stroke="#1d1b18" strokeWidth="1.6" />
              <circle cx="13.5" cy="11.5" r="1.2" fill="#1d1b18" />
            </motion.g>
          </g>
        </motion.g>
      </svg>
    </motion.div>
  );
};

export const FerrofluidOrb3D = (props) => {
  const theme = useThemeMode();
  return theme === 'SNOOPY' ? <SnoopyDoghouseHero {...props} /> : <FerrofluidOrb3DCanvas {...props} />;
};

/**
 * WebGL Real Flowy Ferrofluid Droplet Sphere:
 * Continuous organic metaball + simplex noise flow with studio specular normal shading (no sin sawteeth!)
 */
const FerrofluidOrb3DCanvas = ({ ratio, isOver, impulseKey, dragVelRef }) => {
  const canvasRef = useRef(null);
  const ptrRef = useRef({ px: 0.0, py: 0.0, pull: 0.0, burst: 0.0 });

  useEffect(() => {
    if (impulseKey > 0) ptrRef.current.burst = 1.0;
  }, [impulseKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const fsSrc = `
      ${GLSL_NOISE_COMMON}
      uniform vec2 u_res;
      uniform float u_time;
      uniform vec3 u_accent;
      uniform vec4 u_pull; // xy = cursor dir, z = pull intensity, w = scale
      uniform vec4 u_blobs[5]; // xy = offset, z = weight

      // Domain-warped organic Gaussian metaball core + tapered liquid Rosensweig spikes
      float orbField(vec2 st) {
        vec2 corePos = u_pull.xy * (0.06 * u_pull.z);
        vec2 dp = st - corePos;
        float dirAlign = max(dot(normalize(dp + vec2(0.0001)), u_pull.xy), 0.0);
        float stretch = 1.0 - 0.18 * u_pull.z * pow(dirAlign, 2.0);
        float d2 = dot(dp * stretch, dp * stretch);
        float rCore = 0.36 * u_pull.w;
        float f = exp(7.2 * (rCore * rCore - d2));

        // 8 asymmetric tapered Rosensweig liquid cones erupting organically outward
        for (int i = 0; i < 8; i++) {
          float fi = float(i);
          float baseAng = fi * 0.785398 + sin(fi * 2.13) * 0.22;
          float sway = snoise(vec3(fi * 1.7, u_time * 0.48, 0.3)) * 0.16;
          float ang = baseAng + sway;
          vec2 dir = vec2(cos(ang), sin(ang));
          float align = pow(max(dot(dir, u_pull.xy), 0.0), 1.6);

          // Restless gentle Rosensweig spikes at idle; dramatic flux-aligned peaks under hover/drag
          float noiseLen = 0.5 + 0.5 * snoise(vec3(fi * 2.41, u_time * 0.62, 1.7));
          float spikeLen = 0.105 + 0.065 * noiseLen + (0.08 + 0.15 * align) * u_pull.z;
          vec2 aimDir = normalize(mix(dir, u_pull.xy, 0.32 * u_pull.z * align));

          vec2 a = corePos + dir * (rCore * 0.76);
          vec2 b = a + aimDir * spikeLen;
          f += taperedSpikeGaussian(st, a, b, 0.072, 0.024, 1.04);
        }

        // Viscous orbiting fluid lobes merging seamlessly around base
        for (int i = 0; i < 5; i++) {
          vec4 b = u_blobs[i];
          vec2 bd = st - b.xy;
          f += (b.z * 0.65) * exp(-24.0 * dot(bd, bd));
        }

        float n1 = snoise(vec3(st * 2.8, u_time * 0.42));
        f += n1 * 0.12 * smoothstep(0.90, 0.15, length(st));
        return f;
      }

      float orbHeight(vec2 st, float f) {
        float dome = sqrt(max(0.0, log(max(f, 1.0)) * 0.30));
        vec2 w = vec2(
          snoise(vec3(st * 3.1, u_time * 0.4)),
          snoise(vec3(st * 3.1 + 4.1, u_time * 0.4))
        ) * 0.14;
        float ridges = snoise(vec3((st + w) * 5.0, u_time * 0.58)) * (0.028 + 0.020 * u_pull.z);
        return dome + ridges * smoothstep(1.0, 1.45, f);
      }

      void main() {
        vec2 st = (gl_FragCoord.xy * 2.0 - u_res.xy) / min(u_res.x, u_res.y);
        float f = orbField(st);
        float alpha = smoothstep(0.96, 1.06, f);
        if (alpha < 0.006) {
          gl_FragColor = vec4(0.0);
          return;
        }

        float eps = 0.012;
        float h = orbHeight(st, f);
        float hx = orbHeight(st + vec2(eps, 0.0), orbField(st + vec2(eps, 0.0)));
        float hy = orbHeight(st + vec2(0.0, eps), orbField(st + vec2(0.0, eps)));
        vec2 grad = vec2(hx - h, hy - h) / eps;
        vec3 N = normalize(vec3(-grad * 0.85, 1.0));
        vec3 V = vec3(0.0, 0.0, 1.0);
        vec3 R = reflect(-V, N);

        vec3 env = sampleStudioEnv(R, u_accent);
        float fresnel = mix(0.22, 0.96, pow(max(1.0 - max(dot(V, N), 0.0), 0.0001), 2.6));
        vec3 base = vec3(0.008, 0.010, 0.016);
        vec3 color = mix(base, env, fresnel);

        // Crisp specular highlight catch
        vec3 halfV = normalize(normalize(vec3(-0.38, 0.72, 0.65)) + V);
        float glint = pow(max(dot(N, halfV), 0.0001), 72.0);
        color += vec3(1.0) * (glint * 0.85);

        color = clamp(color, 0.0, 1.0);
        gl_FragColor = vec4(color * alpha, alpha);
      }
    `;

    const runner = createWebGLQuadProgram(canvas, fsSrc);
    if (!runner) return;

    const { gl, prog, cleanup } = runner;
    const locRes = gl.getUniformLocation(prog, 'u_res');
    const locTime = gl.getUniformLocation(prog, 'u_time');
    const locAccent = gl.getUniformLocation(prog, 'u_accent');
    const locPull = gl.getUniformLocation(prog, 'u_pull');
    const locBlobs = [0, 1, 2, 3, 4].map((i) => gl.getUniformLocation(prog, `u_blobs[${i}]`));

    const droplets = Array.from({ length: 5 }, (_, i) => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      phase: i * 1.47,
      speed: 0.7 + i * 0.23
    }));

    let rafId;
    let time = 0;
    let smoothPull = 0;
    let smoothPx = 0;
    let smoothPy = 0;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const draw = () => {
      const style = getComputedStyle(document.documentElement);
      const accentRgb = parseCssColor(
        style.getPropertyValue(isOver ? '--alert' : '--accent'),
        [0.06, 0.72, 0.5]
      );

      const p = ptrRef.current;
      const dVel = Math.min(1, Math.abs(dragVelRef?.current || 0) / 800);
      const targetPull = Math.max(p.pull, dVel * 0.85, p.burst * 0.95);
      smoothPull += (targetPull - smoothPull) * 0.14;
      p.burst *= 0.92;
      smoothPx += (p.px - smoothPx) * 0.16;
      smoothPy += (p.py - smoothPy) * 0.16;

      const scale = 1.0 + Math.min(0.14, ratio * 0.12);

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);

      gl.uniform2f(locRes, canvas.width, canvas.height);
      gl.uniform1f(locTime, time);
      gl.uniform3f(locAccent, accentRgb[0], accentRgb[1], accentRgb[2]);
      gl.uniform4f(locPull, smoothPx, -smoothPy, smoothPull, scale);

      droplets.forEach((d, i) => {
        const ang = d.phase + time * d.speed;
        const baseReach = i === 0 && smoothPull > 0.15 ? 0.34 * smoothPull : 0.18 + 0.11 * smoothPull;
        const tx =
          i === 0
            ? smoothPx * baseReach + Math.cos(ang) * 0.08
            : Math.cos(ang) * (0.14 + 0.06 * Math.sin(time * 0.9 + i));
        const ty =
          i === 0
            ? -smoothPy * baseReach + Math.sin(ang) * 0.08
            : Math.sin(ang * 1.2) * (0.14 + 0.06 * Math.cos(time * 0.8 + i));
        d.vx = (d.vx + (tx - d.x) * 0.12) * 0.82;
        d.vy = (d.vy + (ty - d.y) * 0.12) * 0.82;
        d.x += d.vx;
        d.y += d.vy;
        const r = i === 0 ? 0.52 + 0.35 * smoothPull : 0.26 + 0.10 * Math.sin(time + i);
        gl.uniform4f(locBlobs[i], d.x, d.y, r, 0);
      });

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!prefersReduced) {
        time += 0.018;
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      cleanup();
    };
  }, [ratio, isOver, dragVelRef]);

  return (
    <div
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1;
        const ny = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1;
        const len = Math.hypot(nx, ny) || 1;
        ptrRef.current.px = nx / len;
        ptrRef.current.py = ny / len;
        ptrRef.current.pull = 1.0;
      }}
      onPointerLeave={() => {
        ptrRef.current.pull = 0.0;
      }}
      onClick={(e) => {
        e.stopPropagation();
        androidBridge.haptic('tick');
        ptrRef.current.burst = 1.0;
      }}
      className="relative h-[136px] w-[136px] shrink-0 cursor-pointer select-none"
    >
      <canvas ref={canvasRef} width={272} height={272} className="h-full w-full" />
    </div>
  );
};

/**
 * Crisp Wide-Chevron Charlie Brown & Red Supper Bowl Progress Meter (for SNOOPY theme)
 */
const PeanutsSupperBar = ({ ratio, isOver, impulseKey }) => {
  const pct = Math.min(100, Math.max(6, Math.round(ratio * 100)));
  const uid = useId().replace(/:/g, '');
  const [bump, setBump] = useState(false);

  useEffect(() => {
    if (impulseKey > 0) {
      setBump(true);
      const t = setTimeout(() => setBump(false), 600);
      return () => clearTimeout(t);
    }
  }, [impulseKey]);

  return (
    <div
      onClick={() => setBump((b) => !b)}
      className="relative mt-2.5 h-8 w-full flex items-center cursor-pointer select-none"
    >
      <div
        className="relative h-5 w-full rounded-[4px] overflow-hidden bg-[#f4eedc]"
        style={{ border: '2px solid #1d1b18' }}
      >
        <motion.div
          animate={{ width: `${pct}%` }}
          transition={{ type: 'spring', stiffness: 180, damping: 20 }}
          className="relative h-full overflow-hidden"
          style={{
            background: isOver ? '#d9381e' : '#f2c94c',
            borderRight: '2px solid #1d1b18'
          }}
        >
          {/* Wide Bold Authentic Charlie Brown Chevron Stripe */}
          <svg className="h-full w-full" preserveAspectRatio="none" viewBox="0 0 288 20">
            <defs>
              <pattern id={`zigzag-${uid}`} width="36" height="20" patternUnits="userSpaceOnUse">
                <path
                  d="M0,15 L9,5 L18,15 L27,5 L36,15"
                  fill="none"
                  stroke="#1d1b18"
                  strokeWidth="3.2"
                  strokeLinejoin="miter"
                />
              </pattern>
            </defs>
            <rect width="288" height="20" fill={`url(#zigzag-${uid})`} />
          </svg>
        </motion.div>
      </div>

      {/* Inked Red "SUPPER" Dish Riding Smoothly at Fill Boundary */}
      <motion.div
        animate={{ left: `calc(${Math.min(93, Math.max(4, pct))}% - 13px)`, y: bump ? -4 : 0, rotate: bump ? [-6, 6, 0] : 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 18 }}
        className="pointer-events-none absolute top-1/2 -translate-y-1/2 z-10"
      >
        <svg width="26" height="18" viewBox="0 0 26 18">
          <path d="M 3 5 L 23 5 L 25 15 Q 13 17, 1 15 Z" fill="#d9381e" stroke="#1d1b18" strokeWidth="2.1" strokeLinejoin="round" />
          <ellipse cx="13" cy="5" rx="10" ry="2.6" fill="#fef08a" stroke="#1d1b18" strokeWidth="1.8" />
        </svg>
      </motion.div>
    </div>
  );
};

export const FerrofluidCapillaryBar = (props) => {
  const theme = useThemeMode();
  return theme === 'SNOOPY' ? <PeanutsSupperBar {...props} /> : <FerrofluidCapillaryBarCanvas {...props} />;
};

/**
 * Viscous Ferrofluid Capillary Bar (Smooth Organic Surface-Tension Liquid Meniscus)
 */
const FerrofluidCapillaryBarCanvas = ({ ratio, isOver, impulseKey }) => {
  const canvasRef = useRef(null);
  const hoverRef = useRef({ active: false, x: 0.5, burst: 0 });

  useEffect(() => {
    if (impulseKey > 0) hoverRef.current.burst = 1;
  }, [impulseKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const cy = H / 2;
    let rafId;
    let t = 0;
    let smoothPct = Math.min(1, Math.max(0.08, ratio));
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const draw = () => {
      ctx.clearRect(0, 0, W, H);
      const style = getComputedStyle(document.documentElement);
      const core = style.getPropertyValue('--ferro-core').trim() || '#05070c';
      const mid = style.getPropertyValue('--ferro-mid').trim() || '#1e293b';
      const rim = style.getPropertyValue('--ferro-rim').trim() || '#94a3b8';
      const accent = style.getPropertyValue('--accent').trim() || '#10b981';
      const alert = style.getPropertyValue('--alert').trim() || '#fb7185';

      const targetPct = Math.min(1, Math.max(0.08, ratio));
      smoothPct += (targetPct - smoothPct) * 0.12;
      hoverRef.current.burst *= 0.9;

      const fillW = Math.max(24, W * smoothPct);
      const h = hoverRef.current;
      const mx = h.x * W;

      const waveAt = (x, offset) => {
        const dist = Math.abs(x - mx);
        const swell = h.active ? Math.exp(-(dist * dist) / (2 * 44 * 44)) * 5.2 : 0;
        const ripple =
          Math.sin(x * 0.043 + t + offset) * 1.45 +
          Math.sin(x * 0.089 - t * 1.3 + offset * 0.7) * 0.85 +
          Math.sin(x * 0.021 + t * 0.6) * 0.9;
        const endTaper = Math.min(1, Math.max(0, (fillW - x) / 14));
        const tipBulge = Math.exp(-Math.pow((fillW - 10 - x) / 9, 2)) * (2.6 + h.burst * 2.5);
        return (5.8 + ripple * 0.85 + swell + tipBulge + h.burst * 2.2) * endTaper;
      };

      ctx.beginPath();
      ctx.moveTo(4, cy);
      for (let x = 4; x <= fillW; x += 3) {
        ctx.lineTo(x, cy - waveAt(x, 0));
      }
      ctx.quadraticCurveTo(fillW + 4, cy, fillW, cy + waveAt(fillW - 1, 1.6));
      for (let x = fillW; x >= 4; x -= 3) {
        ctx.lineTo(x, cy + waveAt(x, 1.6));
      }
      ctx.quadraticCurveTo(0, cy, 4, cy);
      ctx.closePath();

      const grad = ctx.createLinearGradient(0, cy - 11, 0, cy + 11);
      grad.addColorStop(0, rim);
      grad.addColorStop(0.28, mid);
      grad.addColorStop(0.65, core);
      grad.addColorStop(1, core);
      ctx.fillStyle = grad;
      ctx.fill();

      // Glossy top specular line inside the viscous slug
      ctx.beginPath();
      for (let x = 10; x <= Math.max(12, fillW - 10); x += 4) {
        const y = cy - waveAt(x, 0) * 0.42;
        if (x === 10) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(255,255,255,0.42)';
      ctx.lineWidth = 1.4;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.strokeStyle = isOver ? alert : accent;
      ctx.lineWidth = 0.9;
      ctx.globalAlpha = 0.55;
      ctx.stroke();
      ctx.globalAlpha = 1;

      if (!prefersReduced) {
        t += 0.045;
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [ratio, isOver]);

  return (
    <div
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        hoverRef.current.x = (e.clientX - rect.left) / Math.max(rect.width, 1);
        hoverRef.current.active = true;
      }}
      onPointerLeave={() => {
        hoverRef.current.active = false;
      }}
      className="relative mt-3 h-7 w-full flex items-center cursor-pointer"
    >
      <div
        className="h-3 w-full rounded-full"
        style={{
          background: 'linear-gradient(180deg, rgba(255,255,255,0.16), rgba(255,255,255,0.05))',
          border: '1px solid rgba(255,255,255,0.22)',
          boxShadow: 'inset 0 1px 2px rgba(255,255,255,0.4), 0 4px 12px rgba(0,0,0,0.22)'
        }}
      />
      <canvas
        ref={canvasRef}
        width={600}
        height={48}
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
    </div>
  );
};

/**
 * Peanuts Comic Stamp Badge for Macro Cards (Bone / Woodstock Crest / Comic Sun)
 */
const PeanutsMacroBadge = ({ color }) => {
  const [pop, setPop] = useState(false);
  const isSecondary = color.includes('secondary');
  const isWarm = color.includes('warm');

  return (
    <motion.div
      onPointerEnter={() => setPop(true)}
      onPointerLeave={() => setPop(false)}
      onClick={() => setPop((v) => !v)}
      animate={{ rotate: pop ? 14 : -4, scale: pop ? 1.18 : 1 }}
      transition={{ type: 'spring', stiffness: 420, damping: 16 }}
      className="flex h-7 w-7 items-center justify-center rounded-full cursor-pointer"
      style={{
        background: '#faf5e8',
        border: '1.8px solid #1d1b18',
        boxShadow: '1.5px 1.5px 0 #1d1b18'
      }}
    >
      {isSecondary ? (
        <svg width="16" height="16" viewBox="0 0 20 20">
          <path d="M 3 12 L 8 6 L 12 12 L 17 6" fill="none" stroke="#18181b" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : isWarm ? (
        <svg width="16" height="16" viewBox="0 0 20 20">
          <circle cx="10" cy="10" r="3.2" fill="#18181b" />
          <circle cx="6" cy="6.5" r="1.6" fill="#18181b" />
          <circle cx="10" cy="5" r="1.6" fill="#18181b" />
          <circle cx="14" cy="6.5" r="1.6" fill="#18181b" />
        </svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 24 24">
          <path
            d="M 6 9 C 4 9, 4 12, 6 12 C 4 12, 4 15, 6 15 L 8 14 L 16 14 L 18 15 C 20 15, 20 12, 18 12 C 20 12, 20 9, 18 9 L 16 10 L 8 10 Z"
            fill="#fffdf5"
            stroke="#18181b"
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </motion.div>
  );
};

export const MicroFerroBead = (props) => {
  const theme = useThemeMode();
  return theme === 'SNOOPY' ? <PeanutsMacroBadge {...props} /> : <MicroFerroBeadGoo {...props} />;
};

/**
 * Gooey SVG Metaball Micro-Droplet Indicator for Macro Cards
 */
const MicroFerroBeadGoo = ({ pct, color }) => {
  const [pulled, setPulled] = useState(false);
  const uid = useId().replace(/:/g, '');
  const scale = 0.88 + Math.min(1, pct / 100) * 0.22;
  const filterId = `ferro-goo-${uid}`;

  return (
    <motion.div
      onPointerEnter={() => setPulled(true)}
      onPointerLeave={() => setPulled(false)}
      onClick={() => setPulled((v) => !v)}
      animate={{ scale: pulled ? scale * 1.15 : scale }}
      transition={{ type: 'spring', stiffness: 360, damping: 20 }}
      className="relative h-7 w-7 flex items-center justify-center cursor-pointer"
    >
      <svg viewBox="0 0 36 36" className="h-full w-full overflow-visible">
        <defs>
          <filter id={filterId} x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="2.0" result="blur" />
            <feColorMatrix
              in="blur"
              mode="matrix"
              values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
              result="goo"
            />
          </filter>
          <radialGradient id={`${filterId}-grad`} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="var(--ferro-rim)" />
            <stop offset="45%" stopColor="var(--ferro-mid)" />
            <stop offset="100%" stopColor="var(--ferro-core)" />
          </radialGradient>
        </defs>
        <g filter={`url(#${filterId})`}>
          <circle cx={18} cy={18} r={7.5} fill={`url(#${filterId}-grad)`} />
          <motion.circle
            initial={false}
            cx={21}
            cy={14}
            r={3.5}
            fill={`url(#${filterId}-grad)`}
            animate={{ cx: pulled ? 24 : 21, cy: pulled ? 10.5 : 14 }}
            transition={{ type: 'spring', stiffness: 280, damping: 16 }}
          />
          <motion.circle
            initial={false}
            cx={14.5}
            cy={22}
            r={3.1}
            fill={`url(#${filterId}-grad)`}
            animate={{ cx: pulled ? 11.5 : 14.5, cy: pulled ? 25.5 : 22 }}
            transition={{ type: 'spring', stiffness: 260, damping: 16 }}
          />
        </g>
        <circle cx="15.5" cy="15" r="1.7" fill="rgba(255,255,255,0.45)" />
        <circle cx="18" cy="18" r="2.2" fill={color} />
      </svg>
    </motion.div>
  );
};

/**
 * Vintage 3-Panel Sunday Comic Strip Navigation Bar (for SNOOPY theme):
 * Crisp inked comic strip gutters across Supper | Scouts | Strip with spring-sliding canary highlight
 */
const PeanutsComicStripNav = ({ tabs, activePage, onSelect }) => {
  const barRef = useRef(null);
  const activeIdx = Math.max(0, tabs.findIndex((t) => t.id === activePage));
  const thumbX = useSpring((activeIdx / Math.max(tabs.length, 1)) * 100, {
    stiffness: 420,
    damping: 30
  });

  useEffect(() => {
    thumbX.set((activeIdx / Math.max(tabs.length, 1)) * 100);
  }, [activeIdx, tabs.length, thumbX]);

  const handlePointer = (clientX, commit = false) => {
    const el = barRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const rel = Math.max(0.02, Math.min(0.98, (clientX - rect.left) / Math.max(rect.width, 1)));
    const idx = Math.min(tabs.length - 1, Math.max(0, Math.floor(rel * tabs.length)));
    if (commit) {
      thumbX.set((idx / tabs.length) * 100);
      androidBridge.haptic('confirm');
    } else {
      const clampedLeft = Math.max(0, Math.min((tabs.length - 1) / tabs.length, rel - 0.5 / tabs.length));
      thumbX.set(clampedLeft * 100);
    }
    const targetTab = tabs[idx];
    if (targetTab && targetTab.id !== activePage) {
      androidBridge.haptic('tick');
      onSelect(targetTab.id);
    }
  };

  return (
    <nav className="fixed bottom-4 left-1/2 z-30 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[360px] select-none">
      <div
        ref={barRef}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          handlePointer(e.clientX, false);
        }}
        onPointerMove={(e) => {
          if (e.buttons > 0) handlePointer(e.clientX, false);
        }}
        onPointerUp={(e) => handlePointer(e.clientX, true)}
        className="relative h-[48px] w-full rounded-[6px] bg-[#faf5e8] overflow-visible cursor-grab active:cursor-grabbing touch-none"
        style={{
          border: '2px solid #1d1b18',
          boxShadow: '3px 3px 0 #1d1b18'
        }}
      >
        {/* Sliding Sunday-Yellow Active Strip Panel */}
        <motion.div
          style={{
            left: useTransform(thumbX, (v) => `${v}%`),
            width: `${100 / tabs.length}%`
          }}
          className="pointer-events-none absolute top-0 bottom-0 bg-[#f2c94c] rounded-[4px]"
        >
          {/* Crisp Red Roof Doghouse Stamp Bookmark */}
          <div
            className="absolute -top-3 left-1/2 -translate-x-1/2 flex h-4 px-2 items-center justify-center rounded-[3px] bg-[#d9381e]"
            style={{ border: '1.8px solid #1d1b18' }}
          >
            <svg width="10" height="8" viewBox="0 0 12 10">
              <path d="M 1 8 L 6 2 L 11 8" fill="none" stroke="#faf5e8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </motion.div>

        {/* Crisp Comic Strip Vertical Gutters Between Panels */}
        <div className="pointer-events-none relative z-10 grid h-full grid-cols-3 divide-x-2 divide-[#1d1b18]">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activePage === tab.id;
            return (
              <div
                key={tab.id}
                className="flex items-center justify-center gap-1.5 text-sm font-bold tracking-wide uppercase"
                style={{ color: active ? '#1d1b18' : '#575146', fontFamily: 'var(--font-mono)' }}
              >
                <Icon className="h-3.5 w-3.5" style={{ color: active ? '#d9381e' : undefined }} />
                <span>{tab.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export const FerrofluidTestTubeNav = (props) => {
  const theme = useThemeMode();
  return theme === 'SNOOPY' ? <PeanutsComicStripNav {...props} /> : <FerrofluidTestTubeNavCanvas {...props} />;
};

/**
 * Figma iOS 26 Floating Glassmorphic Bar + Compact (~25-30%) WebGL Flowy Ferrofluid:
 * - Unmistakable luminous frosted glassmorphic capsule floating at the bottom
 * - Invisible magnet inside slides across Fuel / Forge / Pulse on tap or drag
 * - ~25-30% compact glossy liquid ferrofluid mass hugs and flows viscously on the OUTSIDE of the glass bar
 */
const FerrofluidTestTubeNavCanvas = ({ tabs, activePage, onSelect }) => {
  const tubeRef = useRef(null);
  const canvasRef = useRef(null);
  const activeIdx = Math.max(0, tabs.findIndex((t) => t.id === activePage));

  const magnetStateRef = useRef({
    normX: (activeIdx + 0.5) / tabs.length,
    targetNormX: (activeIdx + 0.5) / tabs.length,
    dragging: false,
    vel: 0,
    burst: 0
  });

  useEffect(() => {
    if (!magnetStateRef.current.dragging) {
      magnetStateRef.current.targetNormX = (activeIdx + 0.5) / tabs.length;
      magnetStateRef.current.burst = 0.75;
    }
  }, [activeIdx, tabs.length]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const fsSrc = `
      ${GLSL_NOISE_COMMON}
      uniform vec2 u_res;
      uniform float u_time;
      uniform vec3 u_accent;
      uniform float u_magX;
      uniform float u_vel;
      uniform float u_surge;
      uniform vec4 u_balls[7]; // x = center along capsule, y = weight, z = spikeHeight, w = side (+top/-bottom)

      // Exact Inigo Quilez horizontal rounded capsule SDF:
      // 360x56px pill inside 428x116px canvas -> aspect=3.68966, barR=28/116=0.24138, barHalfW=180/116=1.55172, segHalfX=1.31034
      float sdGlassCapsule(vec2 p, out vec2 spine, out float barR) {
        barR = 0.2414;
        float segHalfX = 1.3103;
        spine = vec2(clamp(p.x, -segHalfX, segHalfX), 0.0);
        return length(p - spine) - barR;
      }

      float navFluidField(vec2 p, out float dSkin) {
        vec2 spine;
        float barR;
        dSkin = sdGlassCapsule(p, spine, barR);
        float segHalfX = 1.3103;

        vec2 outN = normalize(p - spine + vec2(0.0, 0.0001));
        vec2 skinPt = spine + outN * barR;

        vec2 magPos = vec2(clamp(u_magX, -segHalfX - 0.04, segHalfX + 0.04), 0.0);
        float distMag = length(skinPt - magPos);

        // Compact ~25-28% magnetic pool clinging flush onto curved glass perimeter + rounded corners
        float magEnv = exp(-(distMag * distMag) / 0.078);
        float flow = snoise(vec3(skinPt.x * 4.2 - u_vel * 0.14, skinPt.y * 4.0, u_time * 0.56));
        float fluidThickness = magEnv * (0.068 + 0.026 * flow);

        // Smooth continuous molten puddle clinging onto capsule rim (straight rails + curved corners)
        float outDist = max(dSkin - fluidThickness, 0.0);
        float skinCollar = exp(-310.0 * outDist * outDist) * smoothstep(0.05, 0.28, magEnv);

        float nearCap = clamp((abs(u_magX) - (segHalfX - 0.54)) / 0.36, 0.0, 1.0);
        float capArc = smoothstep(-0.20, 0.65, outN.x * sign(u_magX)) * nearCap;
        float capFilm = exp(-230.0 * pow(max(dSkin - 0.060 * (1.0 + 0.3 * flow), 0.0), 2.0)) * capArc;

        // 7 staggered tapered liquid Rosensweig cones erupting radially along capsule perimeter normal!
        float spikes = 0.0;
        for (int i = 0; i < 7; i++) {
          vec4 b = u_balls[i];
          vec2 bSpine = vec2(clamp(b.x, -segHalfX, segHalfX), 0.0);
          float cornerWeight = clamp((abs(b.x) - (segHalfX - 0.56)) / 0.44, 0.0, 1.0);
          float sideSign = b.w > 0.0 ? 1.0 : -1.0;
          vec2 bDir = normalize(vec2(sign(b.x) * cornerWeight * 0.88, sideSign * (1.0 - 0.30 * cornerWeight)));

          // Cohesive world-X velocity lag + subtle organic sway (same drag direction for top & bottom!)
          vec2 tang = vec2(-bDir.y, bDir.x);
          float sway = snoise(vec3(float(i) * 1.9, u_time * 0.68, 0.4)) * 0.04;
          vec2 dragLean = vec2(-clamp(u_vel * 0.022, -0.25, 0.25), 0.0);
          vec2 tipDir = normalize(bDir + tang * sway + dragLean);

          vec2 basePt = bSpine + bDir * (barR + 0.012);
          float reach = b.z + u_surge * 0.042 * b.y;
          vec2 tipPt = basePt + tipDir * reach;

          spikes += taperedSpikeGaussian(p, basePt, tipPt, 0.056 * b.y, 0.018, 1.05);
        }

        float f = max(skinCollar * 1.25, capFilm * 1.2) + spikes;
        float softClip = smoothstep(-0.048, -0.006, dSkin);
        return f * softClip;
      }

      float navHeight(vec2 p, float f) {
        float dome = sqrt(max(0.0, log(max(f, 1.0)) * 0.28));
        float ridges = snoise(vec3(p.x * 5.8, p.y * 5.8, u_time * 0.65)) * 0.024;
        return dome + ridges * smoothstep(1.0, 1.4, f);
      }

      void main() {
        float aspect = u_res.x / u_res.y;
        vec2 p = vec2((gl_FragCoord.x / u_res.x - 0.5) * aspect, gl_FragCoord.y / u_res.y - 0.5);

        float dSkin;
        float f = navFluidField(p, dSkin);
        float alpha = smoothstep(0.92, 1.05, f);

        if (alpha < 0.006) {
          gl_FragColor = vec4(0.0);
          return;
        }

        // Smooth wet meniscus lip wrapping over outer glass bevel without obscuring tab labels
        float edgeMask = mix(0.45, 0.98, smoothstep(-0.034, 0.004, dSkin));
        float outAlpha = alpha * edgeMask;

        float eps = 0.008;
        float dTmp;
        float h = navHeight(p, f);
        float hx = navHeight(p + vec2(eps, 0.0), navFluidField(p + vec2(eps, 0.0), dTmp));
        float hy = navHeight(p + vec2(0.0, eps), navFluidField(p + vec2(0.0, eps), dTmp));
        vec2 grad = vec2(hx - h, hy - h) / eps;
        vec3 N = normalize(vec3(-grad * 0.92, 1.0));
        vec3 V = vec3(0.0, 0.0, 1.0);
        vec3 R = reflect(-V, N);

        vec3 env = sampleStudioEnv(R, u_accent);
        float fresnel = mix(0.26, 0.98, pow(max(1.0 - max(dot(V, N), 0.0), 0.0001), 2.4));
        vec3 base = vec3(0.008, 0.010, 0.016);
        vec3 color = mix(base, env, fresnel);

        vec3 halfV = normalize(normalize(vec3(-0.34, 0.78, 0.62)) + V);
        float glint = pow(max(dot(N, halfV), 0.0001), 62.0);
        color += vec3(1.0) * (glint * 0.95);

        color = clamp(color, 0.0, 1.0);
        gl_FragColor = vec4(color * outAlpha, outAlpha);
      }
    `;

    const runner = createWebGLQuadProgram(canvas, fsSrc);
    if (!runner) return;

    const { gl, prog, cleanup } = runner;
    const locRes = gl.getUniformLocation(prog, 'u_res');
    const locTime = gl.getUniformLocation(prog, 'u_time');
    const locAccent = gl.getUniformLocation(prog, 'u_accent');
    const locMagX = gl.getUniformLocation(prog, 'u_magX');
    const locVel = gl.getUniformLocation(prog, 'u_vel');
    const locSurge = gl.getUniformLocation(prog, 'u_surge');
    const locBalls = Array.from({ length: 7 }, (_, i) => gl.getUniformLocation(prog, `u_balls[${i}]`));

    // Staggered organic Rosensweig liquid cones clustered in ~26% zone around invisible magnet
    const ballConfigs = [
      { ox: -0.05, side: 1, w: 1.0, reach: 0.135, stiff: 0.24, damp: 0.72 },
      { ox: 0.09, side: 1, w: 0.90, reach: 0.115, stiff: 0.19, damp: 0.75 },
      { ox: -0.20, side: 1, w: 0.80, reach: 0.095, stiff: 0.15, damp: 0.78 },
      { ox: 0.21, side: 1, w: 0.72, reach: 0.080, stiff: 0.13, damp: 0.80 },
      { ox: 0.0, side: -1, w: 1.02, reach: 0.145, stiff: 0.23, damp: 0.72 },
      { ox: -0.15, side: -1, w: 0.86, reach: 0.110, stiff: 0.16, damp: 0.78 },
      { ox: 0.15, side: -1, w: 0.80, reach: 0.095, stiff: 0.14, damp: 0.79 }
    ];
    const simBalls = ballConfigs.map(() => ({ x: 0, vx: 0 }));

    let rafId;
    let time = 0;
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const draw = () => {
      const style = getComputedStyle(document.documentElement);
      const accentRgb = parseCssColor(style.getPropertyValue('--accent'), [0.06, 0.72, 0.5]);

      const m = magnetStateRef.current;
      const prevX = m.normX;
      m.normX += (m.targetNormX - m.normX) * (m.dragging ? 0.34 : 0.15);
      m.vel = (m.normX - prevX) * 60.0;
      m.burst *= 0.91;

      // Map normX in [0..1] across the 360px bar ([-1.5517, +1.5517] with tab centers at -1.0345, 0.0, +1.0345)
      const magX = (m.normX - 0.5) * 3.1034;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);

      gl.uniform2f(locRes, canvas.width, canvas.height);
      gl.uniform1f(locTime, time);
      gl.uniform3f(locAccent, accentRgb[0], accentRgb[1], accentRgb[2]);
      gl.uniform1f(locMagX, magX);
      gl.uniform1f(locVel, m.vel);
      gl.uniform1f(locSurge, m.burst + (m.dragging ? 0.45 : 0.0));

      ballConfigs.forEach((c, i) => {
        const b = simBalls[i];
        const driftX = Math.sin(time * (1.1 + i * 0.29) + i * 2.1) * 0.028;
        const tx = magX + c.ox + driftX;

        b.vx = (b.vx + (tx - b.x) * c.stiff) * c.damp;
        b.x += b.vx;

        const breath = 0.018 * Math.sin(time * (1.6 + i * 0.31) + i * 1.4);
        gl.uniform4f(locBalls[i], b.x, c.w, Math.max(0.05, c.reach + breath), c.side);
      });

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!prefersReduced) {
        time += 0.022;
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      cleanup();
    };
  }, []);

  const handlePointer = (clientX, commit = false) => {
    const el = tubeRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const rel = Math.max(0.04, Math.min(0.96, (clientX - rect.left) / Math.max(rect.width, 1)));
    magnetStateRef.current.targetNormX = rel;

    const idx = Math.min(tabs.length - 1, Math.max(0, Math.floor(rel * tabs.length)));
    const targetTab = tabs[idx];
    if (targetTab && targetTab.id !== activePage) {
      androidBridge.haptic('tick');
      onSelect(targetTab.id);
    }
    if (commit) {
      magnetStateRef.current.targetNormX = (idx + 0.5) / tabs.length;
      magnetStateRef.current.burst = 0.85;
      androidBridge.haptic('confirm');
    }
  };

  return (
    <nav className="fixed bottom-8 left-1/2 z-30 -translate-x-1/2 w-[calc(100%-2rem)] max-w-[360px] select-none">
      {/* Subtle ambient backlight under the floating glassmorphic pill so glass edges visibly refract */}
      <div
        className="pointer-events-none absolute -inset-x-3 -inset-y-2 rounded-full blur-xl opacity-45"
        style={{
          background:
            'radial-gradient(ellipse at center, var(--mesh-a), var(--mesh-b) 55%, transparent 80%)'
        }}
      />

      <div
        ref={tubeRef}
        onPointerDown={(e) => {
          magnetStateRef.current.dragging = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          handlePointer(e.clientX, false);
        }}
        onPointerMove={(e) => {
          if (magnetStateRef.current.dragging) {
            handlePointer(e.clientX, false);
          }
        }}
        onPointerUp={(e) => {
          if (magnetStateRef.current.dragging) {
            magnetStateRef.current.dragging = false;
            handlePointer(e.clientX, true);
          }
        }}
        onPointerCancel={() => {
          magnetStateRef.current.dragging = false;
          magnetStateRef.current.targetNormX = (activeIdx + 0.5) / tabs.length;
        }}
        className="relative h-[56px] w-full cursor-grab active:cursor-grabbing touch-none"
      >
        {/* Figma iOS 26 Floating Glassmorphic Bar (Clear Frosted Glass, Invisible Magnet Inside) */}
        <div
          className="absolute inset-0 rounded-full overflow-hidden"
          style={{
            background:
              'linear-gradient(180deg, rgba(255,255,255,0.23) 0%, rgba(255,255,255,0.09) 45%, rgba(255,255,255,0.05) 75%, rgba(255,255,255,0.16) 100%)',
            border: '1.5px solid rgba(255, 255, 255, 0.44)',
            backdropFilter: 'blur(26px) saturate(210%)',
            WebkitBackdropFilter: 'blur(26px) saturate(210%)',
            boxShadow:
              'inset 0 1.5px 1px rgba(255,255,255,0.72), inset 0 -2px 4px rgba(255,255,255,0.20), 0 20px 40px -8px rgba(0,0,0,0.58), 0 4px 12px rgba(0,0,0,0.28)'
          }}
        >
          {/* Figma Top-Lit Curved Lens Specular Glint */}
          <div
            className="pointer-events-none absolute inset-x-4 top-[3px] h-[3px] rounded-full opacity-80"
            style={{
              background:
                'linear-gradient(90deg, transparent, rgba(255,255,255,0.88) 18%, rgba(255,255,255,0.88) 82%, transparent)'
            }}
          />
          {/* Subtle Lower Refraction Highlight */}
          <div
            className="pointer-events-none absolute inset-x-7 bottom-[3px] h-[2px] rounded-full opacity-45"
            style={{
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.65), transparent)'
            }}
          />
          {/* Minimalist Frosted Glass Calibration Ticks */}
          <div className="pointer-events-none absolute inset-x-10 top-2 flex justify-between opacity-25">
            {Array.from({ length: 13 }).map((_, i) => (
              <span
                key={i}
                className="w-[1px] rounded-full"
                style={{ height: i % 3 === 0 ? '5px' : '2.5px', background: 'var(--ink)' }}
              />
            ))}
          </div>
        </div>

        {/* Outside-the-bar (~25-28%) WebGL Tapered-Spike Ferrofluid Canvas */}
        <canvas
          ref={canvasRef}
          width={856}
          height={232}
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[428px] h-[116px] z-10"
        />

        <div className="pointer-events-none relative z-20 grid h-full grid-cols-3">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activePage === tab.id;
            return (
              <div
                key={tab.id}
                className="flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors"
                style={{
                  color: active ? '#f8fafc' : 'var(--ink-secondary)',
                  textShadow: active ? '0 1px 10px rgba(0,0,0,0.95)' : 'none'
                }}
              >
                <Icon className="h-3.5 w-3.5" style={{ color: active ? 'var(--accent)' : undefined }} />
                <span>{tab.label}</span>
              </div>
            );
          })}
        </div>
      </div>
    </nav>
  );
};

export const FerrofluidButton = (props) => {
  const theme = useThemeMode();
  if (theme === 'SNOOPY') {
    const { children, onClick, type = 'button', className = '', ariaLabel } = props;
    return (
      <motion.button
        type={type}
        aria-label={ariaLabel}
        whileTap={{ y: 2, boxShadow: '1px 1px 0 #18181b' }}
        onClick={(e) => {
          androidBridge.haptic('confirm');
          onClick?.(e);
        }}
        className={`inline-flex items-center justify-center gap-1.5 rounded-full bg-[#e11d48] px-4 py-2 text-xs font-bold tracking-wide text-white cursor-pointer select-none ${className}`}
        style={{
          border: '2px solid #18181b',
          boxShadow: '3px 3px 0 #18181b'
        }}
      >
        {children}
      </motion.button>
    );
  }
  return <FerrofluidButtonMagnet {...props} />;
};

/**
 * GSAP-Vault Ferrofluid Magnet Button:
 * Glossy dark metallic body that pulls toward cursor AND forms subtle Rosensweig perimeter peaks on hover
 */
const FerrofluidButtonMagnet = ({
  children,
  onClick,
  type = 'button',
  className = '',
  ariaLabel
}) => {
  const ref = useRef(null);
  const pathRef = useRef(null);
  const stateRef = useRef({ hover: false, px: 0.5, py: 0.5, pull: 0, burst: 0 });
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 320, damping: 18, mass: 0.45 });
  const sy = useSpring(my, { stiffness: 320, damping: 18, mass: 0.45 });

  useEffect(() => {
    let rafId;
    let phase = 0;
    const N = 48;
    const W = 120;
    const H = 44;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const tick = () => {
      const st = stateRef.current;
      st.pull += ((st.hover ? 1 : 0) - st.pull) * 0.18;
      st.burst *= 0.85;
      phase += 0.12;

      const cursorAngle = Math.atan2((st.py - 0.5) * H, (st.px - 0.5) * W);
      const pts = [];
      for (let i = 0; i < N; i++) {
        const a = (i / N) * Math.PI * 2;
        const cosA = Math.cos(a);
        const sinA = Math.sin(a);
        // Smooth stadium pill base
        const bx = W / 2 + Math.sign(cosA) * Math.pow(Math.abs(cosA), 0.72) * 52;
        const by = H / 2 + Math.sign(sinA) * Math.pow(Math.abs(sinA), 0.72) * 18;

        const diff = Math.atan2(Math.sin(a - cursorAngle), Math.cos(a - cursorAngle));
        const lobe = Math.exp(-(diff * diff) / 1.1);
        const spike =
          Math.pow(Math.max(0, Math.cos(diff * 8 + phase * 0.5)), 3.2) *
          (st.pull * 4.5 * lobe + st.burst * 5.0);
        const dr = st.pull * 3.5 * lobe + spike;
        pts.push({ x: bx + cosA * dr, y: by + sinA * dr });
      }

      if (pathRef.current) {
        let d = '';
        for (let i = 0; i < N; i++) {
          const p0 = pts[i];
          const p1 = pts[(i + 1) % N];
          const midX = (p0.x + p1.x) / 2;
          const midY = (p0.y + p1.y) / 2;
          if (i === 0) d += `M ${midX.toFixed(1)} ${midY.toFixed(1)}`;
          else d += ` Q ${p0.x.toFixed(1)} ${p0.y.toFixed(1)}, ${midX.toFixed(1)} ${midY.toFixed(1)}`;
        }
        pathRef.current.setAttribute('d', d + ' Z');
      }

      if (!prefersReduced && (st.hover || st.pull > 0.01 || st.burst > 0.02)) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const ensureLoop = () => {
      if (!rafId) rafId = requestAnimationFrame(tick);
    };
    tick();

    const el = ref.current;
    if (!el) return;
    const onMove = (e) => {
      const rect = el.getBoundingClientRect();
      const px = (e.clientX - rect.left) / Math.max(rect.width, 1);
      const py = (e.clientY - rect.top) / Math.max(rect.height, 1);
      stateRef.current.hover = true;
      stateRef.current.px = px;
      stateRef.current.py = py;
      mx.set((px - 0.5) * 14);
      my.set((py - 0.5) * 10);
      ensureLoop();
    };
    const onLeave = () => {
      stateRef.current.hover = false;
      mx.set(0);
      my.set(0);
      ensureLoop();
    };
    const onDown = () => {
      stateRef.current.burst = 1.0;
      ensureLoop();
    };

    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('pointerdown', onDown);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('pointerdown', onDown);
    };
  }, [mx, my]);

  return (
    <motion.button
      ref={ref}
      type={type}
      aria-label={ariaLabel}
      onClick={(e) => {
        androidBridge.haptic('confirm');
        onClick?.(e);
      }}
      style={{ x: sx, y: sy }}
      whileTap={{ scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 420, damping: 20 }}
      className={`relative inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-semibold tracking-tight select-none cursor-pointer ${className}`}
    >
      <svg
        viewBox="0 0 120 44"
        preserveAspectRatio="none"
        className="pointer-events-none absolute -inset-0.5 h-[calc(100%+4px)] w-[calc(100%+4px)] overflow-visible"
      >
        <defs>
          <radialGradient id="ferro-btn-3d" cx="30%" cy="25%" r="80%">
            <stop offset="0%" stopColor="var(--ferro-mid)" />
            <stop offset="70%" stopColor="var(--ferro-core)" />
            <stop offset="100%" stopColor="var(--ferro-core)" />
          </radialGradient>
        </defs>
        <path
          ref={pathRef}
          fill="url(#ferro-btn-3d)"
          stroke="rgba(255,255,255,0.22)"
          strokeWidth="0.9"
          d="M 112 22 Q 112 4, 60 4 Q 8 4, 8 22 Q 8 40, 60 40 Q 112 40, 112 22 Z"
        />
      </svg>
      <span className="relative z-10 flex items-center gap-1.5" style={{ color: '#f8fafc' }}>
        {children}
      </span>
    </motion.button>
  );
};

/**
 * Refined Liquid Glass & Ferrofluid Slider
 */
export const FerrofluidSlider = ({ min, max, step = 1, value, onChange, label, unit = '' }) => {
  const trackRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const pct = max > min ? ((value - min) / (max - min)) * 100 : 0;

  const updateFromClientX = (clientX) => {
    const el = trackRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const rel = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const raw = min + rel * (max - min);
    const snapped = Math.round(raw / step) * step;
    const clamped = Number(Math.max(min, Math.min(max, snapped)).toFixed(2));
    if (clamped !== value) {
      androidBridge.haptic('tick');
      onChange(clamped);
    }
  };

  const theme = useThemeMode();
  const isSnoopy = theme === 'SNOOPY';

  return (
    <div className="flex flex-col gap-2 select-none">
      {label && (
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium" style={{ color: 'var(--ink-secondary)' }}>{label}</span>
          <span className="font-mono-tech font-bold tabular">
            {value}{unit}
          </span>
        </div>
      )}

      <div
        ref={trackRef}
        onPointerDown={(e) => {
          setDragging(true);
          e.currentTarget.setPointerCapture(e.pointerId);
          updateFromClientX(e.clientX);
        }}
        onPointerMove={(e) => {
          if (dragging) updateFromClientX(e.clientX);
        }}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        className="relative h-6 w-full flex items-center cursor-pointer touch-none"
      >
        <div
          className="h-2.5 w-full rounded-full overflow-hidden"
          style={{
            background: 'var(--pill-bg)',
            border: isSnoopy ? '1.5px solid #18181b' : undefined
          }}
        >
          <motion.div
            animate={{ width: `${pct}%` }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            className="h-full rounded-full"
            style={{
              background: isSnoopy
                ? '#facc15'
                : 'linear-gradient(90deg, var(--accent), var(--secondary))'
            }}
          />
        </div>

        <motion.div
          animate={{
            left: `calc(${pct}% - 11px)`,
            scale: dragging ? 1.28 : 1
          }}
          transition={{ type: 'spring', stiffness: 450, damping: 24 }}
          className="pointer-events-none absolute h-[22px] w-[22px] rounded-full flex items-center justify-center"
          style={
            isSnoopy
              ? {
                  background: '#e11d48',
                  border: '2px solid #18181b',
                  boxShadow: '2px 2px 0 #18181b'
                }
              : {
                  background: 'radial-gradient(circle at 32% 28%, var(--ferro-rim), var(--ferro-core) 70%)',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.45), inset 0 1px 1px rgba(255,255,255,0.4)'
                }
          }
        >
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: isSnoopy ? '#fffdf5' : 'var(--accent)' }} />
        </motion.div>
      </div>
    </div>
  );
};

/**
 * Crisp Liquid Glass Segmented Toggle (adapts into Peanuts Yellow Stamp in SNOOPY mode)
 */
export const FerrofluidToggle = ({ options, value, onChange, layoutId = 'ferro-toggle' }) => {
  const theme = useThemeMode();
  const isSnoopy = theme === 'SNOOPY';

  return (
    <div
      className="relative grid rounded-full p-1"
      style={{
        gridTemplateColumns: `repeat(${options.length}, minmax(0, 1fr))`,
        background: 'var(--pill-bg)',
        border: isSnoopy ? '2px solid #18181b' : undefined
      }}
    >
      {options.map((opt) => {
        const active = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => {
              androidBridge.haptic('tick');
              onChange(opt.value);
            }}
            className="relative py-1.5 text-xs font-semibold tracking-tight"
            style={{
              color: active ? (isSnoopy ? '#18181b' : '#f8fafc') : 'var(--ink-secondary)'
            }}
          >
            {active && (
              <motion.div
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                className="absolute inset-0 rounded-full"
                style={
                  isSnoopy
                    ? {
                        background: '#facc15',
                        border: '2px solid #18181b',
                        boxShadow: '1.5px 1.5px 0 #18181b'
                      }
                    : {
                        background: 'radial-gradient(120% 140% at 30% 20%, var(--ferro-mid), var(--ferro-core) 70%)',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.35), inset 0 1px 1px rgba(255,255,255,0.28)'
                      }
                }
              />
            )}
            <span className="relative z-10">{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
};

/**
 * Movable / Draggable Magnetic Liquid Glass Module
 */
export const DraggableGlassModule = ({ children, className = '', dragVelRef }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const vx = useVelocity(x);
  const rotate = useTransform(vx, [-900, 0, 900], [-4.5, 0, 4.5]);

  useEffect(() => {
    if (!dragVelRef) return;
    return vx.on('change', (val) => {
      dragVelRef.current = val;
    });
  }, [vx, dragVelRef]);

  return (
    <motion.div
      drag
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.34}
      style={{ x, y, rotate, touchAction: 'pan-y' }}
      whileDrag={{ scale: 1.015, zIndex: 35 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className={`liquid-glass rounded-[28px] cursor-grab active:cursor-grabbing ${className}`}
    >
      {children}
    </motion.div>
  );
};

// 1:1 Finger-Tracking Liquid Glass Sheet
export const FluidSheet = ({ open, onClose, title, subtitle, children }) => {
  const y = useMotionValue(0);
  const backdropOpacity = useTransform(y, [0, 260], [1, 0]);

  useEffect(() => {
    if (open) y.set(0);
  }, [open, y]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ opacity: backdropOpacity }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-md"
          />

          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            drag="y"
            dragConstraints={{ top: 0 }}
            dragElastic={0.2}
            dragMomentum={false}
            style={{ y, touchAction: 'none' }}
            onDragEnd={(_, info) => {
              if (info.offset.y > 105 || info.velocity.y > 480) {
                androidBridge.haptic('tick');
                onClose();
              } else {
                animate(y, 0, { type: 'spring', duration: 0.4, bounce: 0.18, velocity: info.velocity.y });
              }
            }}
            onClick={(e) => e.stopPropagation()}
            className="liquid-glass-elevated relative z-10 w-full max-w-md rounded-t-[32px] sm:rounded-[32px] p-6 pb-8 max-h-[82vh] overflow-y-auto"
          >
            <div className="mx-auto mb-4 h-1 w-10 rounded-full opacity-30" style={{ background: 'var(--ink)' }} />
            {(title || subtitle) && (
              <div className="mb-4 flex items-baseline justify-between">
                <div className="text-lg font-bold tracking-tight">{title}</div>
                {subtitle && (
                  <span className="font-mono-tech text-[11px] font-semibold uppercase" style={{ color: 'var(--accent)' }}>
                    {subtitle}
                  </span>
                )}
              </div>
            )}
            <div data-swipe-ignore="true">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
