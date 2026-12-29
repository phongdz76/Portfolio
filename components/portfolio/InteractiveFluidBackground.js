"use client";

import { useEffect, useRef } from "react";

const VERTEX_SHADER = `
  attribute vec2 a_position;
  void main() {
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform vec2 u_mouse;
  uniform float u_mouseActive;
  uniform float u_isDark;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02;
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 st = gl_FragCoord.xy / u_resolution.xy;
    float aspect = u_resolution.x / u_resolution.y;
    vec2 p = (st - 0.5) * vec2(aspect, 1.0) * 1.85;

    vec2 m = (u_mouse - 0.5) * vec2(aspect, 1.0) * 1.85;
    vec2 diff = p - m;
    float dist = length(diff);

    // Smooth fluid swirl & push around cursor
    float pull = exp(-dist * 2.1) * u_mouseActive;
    vec2 swirl = vec2(-diff.y, diff.x) * pull * 0.45;
    p += normalize(diff + 0.0001) * pull * 0.25 + swirl;

    float t = u_time * 0.14;

    vec2 q = vec2(
      fbm(p + vec2(0.0, t * 0.7)),
      fbm(p + vec2(4.2, -t * 0.6))
    );

    vec2 r = vec2(
      fbm(p + 2.35 * q + vec2(1.7, 9.2) + t * 0.44),
      fbm(p + 2.35 * q + vec2(8.3, 2.8) - t * 0.36)
    );

    float f = fbm(p + 2.05 * r);
    float ridge = pow(clamp(f, 0.0, 1.0), 1.6);
    float highlight = smoothstep(0.3, 0.85, ridge);
    float cursorLight = exp(-dist * 2.25) * u_mouseActive;

    // Dark Mode: Obsidian silk & smoky silver folds
    vec3 darkBase = vec3(0.039, 0.043, 0.055);
    vec3 darkMid = vec3(0.115, 0.125, 0.155);
    vec3 darkSheen = vec3(0.245, 0.262, 0.305);
    vec3 darkCol = mix(darkBase, darkMid, smoothstep(0.18, 0.72, f));
    darkCol = mix(darkCol, darkSheen, highlight * 0.68);
    darkCol += vec3(0.11, 0.13, 0.155) * cursorLight;
    float darkVig = 1.0 - smoothstep(0.55, 1.45, length(st - 0.5) * 1.45);
    darkCol *= (0.72 + 0.28 * darkVig);

    // Light Mode: Warm ivory silk, soft sand waves & terracotta sunlight glow
    vec3 lightBase = vec3(0.965, 0.922, 0.867);
    vec3 lightMid = vec3(0.937, 0.855, 0.765);
    vec3 lightSheen = vec3(0.992, 0.968, 0.937);
    vec3 lightWarmAccent = vec3(0.945, 0.775, 0.675);
    vec3 lightCol = mix(lightBase, lightMid, smoothstep(0.22, 0.74, f));
    lightCol = mix(lightCol, lightWarmAccent, smoothstep(0.45, 0.85, q.x) * 0.22);
    lightCol = mix(lightCol, lightSheen, highlight * 0.52);
    lightCol = mix(lightCol, vec3(0.995, 0.96, 0.92), cursorLight * 0.45);

    vec3 col = mix(lightCol, darkCol, u_isDark);
    gl_FragColor = vec4(col, 1.0);
  }
`;

export default function InteractiveFluidBackground({ theme = "dark" }) {
  const canvasRef = useRef(null);
  const themeRef = useRef(theme);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      powerPreference: "low-power",
    });

    if (!gl) return;

    const compile = (type, source) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        gl.deleteShader(shader);
        return null;
      }
      return shader;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const resLoc = gl.getUniformLocation(program, "u_resolution");
    const timeLoc = gl.getUniformLocation(program, "u_time");
    const mouseLoc = gl.getUniformLocation(program, "u_mouse");
    const mouseActiveLoc = gl.getUniformLocation(program, "u_mouseActive");
    const isDarkLoc = gl.getUniformLocation(program, "u_isDark");

    let width = 0;
    let height = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      width = Math.max(1, Math.floor(window.innerWidth * dpr * 0.75));
      height = Math.max(1, Math.floor(window.innerHeight * dpr * 0.75));
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    };

    resize();
    window.addEventListener("resize", resize);

    const targetMouse = { x: 0.5, y: 0.5 };
    const currentMouse = { x: 0.5, y: 0.5 };
    let targetActive = 0;
    let currentActive = 0;
    let currentDark = themeRef.current === "dark" ? 1 : 0;

    const onPointerMove = (e) => {
      targetMouse.x = e.clientX / window.innerWidth;
      targetMouse.y = 1.0 - e.clientY / window.innerHeight;
      targetActive = 1;
    };

    const onPointerLeave = () => {
      targetActive = 0;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    let rafId = 0;
    const startTime = performance.now();

    const render = (now) => {
      const elapsed = prefersReducedMotion ? 1.5 : (now - startTime) * 0.001;
      const targetDark = themeRef.current === "dark" ? 1 : 0;

      currentMouse.x += (targetMouse.x - currentMouse.x) * 0.065;
      currentMouse.y += (targetMouse.y - currentMouse.y) * 0.065;
      currentActive += (targetActive - currentActive) * 0.05;
      currentDark += (targetDark - currentDark) * 0.08;

      gl.uniform2f(resLoc, width, height);
      gl.uniform1f(timeLoc, elapsed);
      gl.uniform2f(mouseLoc, currentMouse.x, currentMouse.y);
      gl.uniform1f(mouseActiveLoc, currentActive);
      gl.uniform1f(isDarkLoc, currentDark);

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onPointerLeave);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
    />
  );
}
