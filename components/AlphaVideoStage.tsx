"use client";

import { useEffect, useRef } from "react";

interface AlphaVideoStageProps {
  src: string;
  muted: boolean;
  onEnded: () => void;
  onError: () => void;
}

const VERT_SRC = `
attribute vec2 a_pos;
varying vec2 v_uv;
void main() {
  v_uv = vec2(a_pos.x * 0.5 + 0.5, 0.5 - a_pos.y * 0.5);
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision mediump float;
uniform sampler2D u_tex;
varying vec2 v_uv;
void main() {
  vec4 c = texture2D(u_tex, v_uv);
  float luma = max(c.r, max(c.g, c.b));
  // Key out pure/near-black background to true alpha = 0 while preserving rich gold/crimson/ice highlights
  float alpha = smoothstep(0.035, 0.19, luma);
  // Softly fade outer 10% border so no rectangular edge ever appears
  vec2 d = abs(v_uv - 0.5) * 2.0;
  float edgeX = 1.0 - smoothstep(0.84, 1.0, d.x);
  float edgeY = 1.0 - smoothstep(0.84, 1.0, d.y);
  float finalAlpha = alpha * edgeX * edgeY;
  // Un-premultiply slightly to keep dark crimson/metal crisp without black halo
  vec3 rgb = c.rgb / max(finalAlpha, 0.22);
  gl_FragColor = vec4(clamp(rgb, 0.0, 1.0) * finalAlpha, finalAlpha);
}
`;

export function AlphaVideoStage({ src, muted, onEnded, onError }: AlphaVideoStageProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    video.muted = muted;
  }, [muted]);

  useEffect(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    let rafId = 0;
    let stopped = false;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: true,
      antialias: true,
    });

    if (gl) {
      const compile = (type: number, source: string) => {
        const sh = gl.createShader(type);
        if (!sh) return null;
        gl.shaderSource(sh, source);
        gl.compileShader(sh);
        return sh;
      };

      const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
      const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
      const prog = gl.createProgram();
      if (vs && fs && prog) {
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        gl.useProgram(prog);

        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(
          gl.ARRAY_BUFFER,
          new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
          gl.STATIC_DRAW
        );
        const loc = gl.getAttribLocation(prog, "a_pos");
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);

        const render = () => {
          if (stopped) return;
          if (video.readyState >= 2 && video.videoWidth > 0) {
            if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
              canvas.width = video.videoWidth;
              canvas.height = video.videoHeight;
              gl.viewport(0, 0, canvas.width, canvas.height);
            }
            gl.clearColor(0, 0, 0, 0);
            gl.clear(gl.COLOR_BUFFER_BIT);
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          }
          rafId = window.requestAnimationFrame(render);
        };

        video.play().catch(() => {});
        rafId = window.requestAnimationFrame(render);
      }
    } else {
      // 2D Canvas fallback if WebGL is unavailable
      const ctx2d = canvas.getContext("2d");
      const render2d = () => {
        if (stopped) return;
        if (ctx2d && video.readyState >= 2 && video.videoWidth > 0) {
          if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
          }
          ctx2d.clearRect(0, 0, canvas.width, canvas.height);
          ctx2d.drawImage(video, 0, 0);
        }
        rafId = window.requestAnimationFrame(render2d);
      };
      video.play().catch(() => {});
      rafId = window.requestAnimationFrame(render2d);
    }

    return () => {
      stopped = true;
      window.cancelAnimationFrame(rafId);
      video.pause();
    };
  }, [src]);

  return (
    <>
      <video
        ref={videoRef}
        src={src}
        autoPlay
        playsInline
        muted={muted}
        crossOrigin="anonymous"
        onEnded={onEnded}
        onError={onError}
        className="pointer-events-none fixed h-px w-px opacity-0"
      />
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-10 m-auto max-h-[84vh] w-[94vw] max-w-[1080px] object-contain"
      />
    </>
  );
}
