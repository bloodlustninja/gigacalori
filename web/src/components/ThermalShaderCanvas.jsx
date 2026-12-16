import React, { useEffect, useRef } from 'react';

const PALETTES = {
  GREEN: { bg: [0.012, 0.02, 0.039], c1: [0.0, 0.96, 0.63], c2: [0.0, 0.85, 0.96], c3: [0.42, 0.25, 0.96], light: 0.0 },
  PURPLE: { bg: [0.02, 0.012, 0.055], c1: [0.96, 0.45, 0.71], c2: [0.51, 0.55, 0.97], c3: [0.75, 0.52, 0.99], light: 0.0 },
  BEIGE: { bg: [0.929, 0.918, 0.886], c1: [1.0, 0.3, 0.18], c2: [0.15, 0.39, 0.92], c3: [0.49, 0.23, 0.93], light: 1.0 },
  GLASS: { bg: [0.016, 0.024, 0.047], c1: [1.0, 0.48, 0.24], c2: [0.22, 0.74, 0.97], c3: [0.98, 0.75, 0.14], light: 0.0 }
};

const VERT_SRC = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAG_SRC = `
  precision highp float;
  varying vec2 v_uv;
  uniform float u_time;
  uniform vec2 u_res;
  uniform vec2 u_mouse;
  uniform float u_energy;
  uniform vec3 u_bg;
  uniform vec3 u_c1;
  uniform vec3 u_c2;
  uniform vec3 u_c3;
  uniform float u_light;

  vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
  vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
  vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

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
    i = mod289(i);
    vec4 p = permute(permute(permute(
              i.z + vec4(0.0, i1.z, i2.z, 1.0))
            + i.y + vec4(0.0, i1.y, i2.y, 1.0))
            + i.x + vec4(0.0, i1.x, i2.x, 1.0));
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
    vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
    p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
    vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
    m = m * m;
    return 42.0 * dot(m * m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
  }

  void main() {
    vec2 aspect = vec2(u_res.x / max(u_res.y, 1.0), 1.0);
    vec2 uv = v_uv * aspect;
    vec2 mouse = u_mouse * aspect;

    float dMouse = length(uv - mouse);
    float cursorField = exp(-dMouse * 3.2);
    vec2 warp = (uv - mouse) * cursorField * 0.14;

    float t = u_time * (0.14 + u_energy * 0.08);
    float n1 = snoise(vec3((uv + warp) * 1.45, t));
    float n2 = snoise(vec3((uv - warp) * 2.3 + vec2(n1 * 0.45), t * 1.25));
    float f = smoothstep(-0.35, 0.85, n1 * 0.6 + n2 * 0.4);

    // Thermal caustic ribbons
    float ribbon = exp(-abs(n1 + n2 * 0.5) * 4.5);

    vec3 plasma = mix(u_c2, u_c1, f);
    plasma = mix(plasma, u_c3, smoothstep(0.2, 0.9, n2 * 0.5 + 0.5) * 0.65);

    float intensity = mix(0.24, 0.16, u_light) + ribbon * 0.18 + cursorField * 0.16;
    vec3 col = mix(u_bg, plasma, clamp(intensity, 0.0, 0.72));

    // Gentle radial vignette toward top/bottom edges
    float vig = smoothstep(1.35, 0.25, length(v_uv - vec2(0.5, 0.42)));
    col = mix(u_bg, col, 0.55 + 0.45 * vig);

    gl_FragColor = vec4(col, 1.0);
  }
`;

export const ThermalShaderCanvas = ({ theme, energyRatio }) => {
  const canvasRef = useRef(null);
  const mouseRef = useRef({ x: 0.5, y: 0.35, tx: 0.5, ty: 0.35 });
  const energyRef = useRef(energyRatio);
  const themeRef = useRef(theme);

  useEffect(() => {
    energyRef.current = Math.min(1.5, Math.max(0, energyRatio || 0));
  }, [energyRatio]);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const onPointerMove = (e) => {
      mouseRef.current.tx = e.clientX / Math.max(window.innerWidth, 1);
      mouseRef.current.ty = 1.0 - e.clientY / Math.max(window.innerHeight, 1);
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'high-performance' });
    if (!gl) return;

    const compile = (type, src) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      return sh;
    };

    const prog = gl.createProgram();
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, VERT_SRC));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, FRAG_SRC));
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uRes = gl.getUniformLocation(prog, 'u_res');
    const uMouse = gl.getUniformLocation(prog, 'u_mouse');
    const uEnergy = gl.getUniformLocation(prog, 'u_energy');
    const uBg = gl.getUniformLocation(prog, 'u_bg');
    const uC1 = gl.getUniformLocation(prog, 'u_c1');
    const uC2 = gl.getUniformLocation(prog, 'u_c2');
    const uC3 = gl.getUniformLocation(prog, 'u_c3');
    const uLight = gl.getUniformLocation(prog, 'u_light');

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener('resize', resize);

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let rafId;
    const start = performance.now();

    const render = (now) => {
      const t = (now - start) * 0.001;
      const m = mouseRef.current;
      m.x += (m.tx - m.x) * 0.08;
      m.y += (m.ty - m.y) * 0.08;

      const pal = PALETTES[themeRef.current] || PALETTES.GREEN;
      gl.uniform1f(uTime, prefersReduced ? 0.5 : t);
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform2f(uMouse, m.x, m.y);
      gl.uniform1f(uEnergy, energyRef.current);
      gl.uniform3fv(uBg, pal.bg);
      gl.uniform3fv(uC1, pal.c1);
      gl.uniform3fv(uC2, pal.c2);
      gl.uniform3fv(uC3, pal.c3);
      gl.uniform1f(uLight, pal.light);

      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (!prefersReduced) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0 h-full w-full" />;
};
