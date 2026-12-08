"use client";

import { Mic, MicOff, RotateCcw, Sparkles } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

interface BirthdayCake2DProps {
  recipientName: string;
  interactive?: boolean;
  onAllBlownOut?: () => void;
}

const CANDLE_COUNT = 5;
const CANDLE_X = [76, 108, 140, 172, 204];
const CANDLE_COLORS = ["#D86D92", "#E8C77B", "#8D6AA8", "#F5A7A0", "#D86D92"];

export function BirthdayCake2D({
  recipientName,
  interactive = true,
  onAllBlownOut,
}: BirthdayCake2DProps) {
  const [lit, setLit] = useState<boolean[]>(() => Array(CANDLE_COUNT).fill(true));
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const [celebrating, setCelebrating] = useState(false);

  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const triggeredRef = useRef(false);

  const stopMic = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setMicActive(false);
  }, []);

  useEffect(() => stopMic, [stopMic]);

  const remaining = lit.filter(Boolean).length;

  useEffect(() => {
    if (remaining === 0 && !triggeredRef.current) {
      triggeredRef.current = true;
      setCelebrating(true);
      stopMic();
      onAllBlownOut?.();
    }
  }, [remaining, stopMic, onAllBlownOut]);

  const blowCandle = (idx: number) => {
    if (!interactive) return;
    setLit((prev) => prev.map((v, i) => (i === idx ? false : v)));
  };

  const blowAll = () => {
    if (!interactive) return;
    setLit(Array(CANDLE_COUNT).fill(false));
  };

  const relight = () => {
    triggeredRef.current = false;
    setCelebrating(false);
    setLit(Array(CANDLE_COUNT).fill(true));
  };

  const startMic = async () => {
    if (!interactive) return;
    setMicError(null);
    if (micActive) {
      stopMic();
      return;
    }
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setMicError("Microphone not supported here—tap any candle to blow it out!");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      setMicActive(true);

      const tick = () => {
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / data.length);
        if (rms > 0.14) {
          // Blow out one lit candle per puff
          setLit((prev) => {
            const idx = prev.findIndex(Boolean);
            if (idx === -1) return prev;
            return prev.map((v, i) => (i === idx ? false : v));
          });
        }
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      setMicError("Microphone permission declined—no problem, just tap the candles!");
      stopMic();
    }
  };

  return (
    <div className="relative overflow-hidden rounded-[22px] border border-[#EBD5DF] bg-[#FFF6EA] p-5 text-center text-[#75435E] shadow-sm">
      {celebrating && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(232,199,123,0.35),transparent_35%),radial-gradient(circle_at_80%_25%,rgba(216,109,146,0.28),transparent_35%),radial-gradient(circle_at_50%_15%,rgba(216,184,232,0.35),transparent_40%)]"
        />
      )}

      <div className="relative z-10">
        <p className="text-xs font-bold tracking-wider text-[#D86D92] uppercase">
          {celebrating
            ? `Happy Birthday, ${recipientName}!`
            : `Interactive Birthday Cake · ${remaining} of ${CANDLE_COUNT} candles lit`}
        </p>

        <svg
          viewBox="0 0 280 210"
          className="mx-auto mt-2 h-auto w-full max-w-[280px]"
          role="img"
          aria-label={`Birthday cake for ${recipientName} with ${remaining} lit candles`}
        >
          {/* Plate shadow */}
          <ellipse cx="140" cy="190" rx="108" ry="12" fill="#EBD5DF" />
          <ellipse cx="140" cy="186" rx="102" ry="10" fill="#FFFFFF" stroke="#E8C77B" strokeWidth="2" />

          {/* Bottom Tier */}
          <rect x="48" y="132" width="184" height="52" rx="14" fill="#F6DCE8" stroke="#D86D92" strokeWidth="2" />
          {/* Champagne ribbon band */}
          <rect x="48" y="156" width="184" height="12" fill="#E8C77B" opacity="0.85" />

          {/* Top Tier */}
          <rect x="66" y="88" width="148" height="48" rx="12" fill="#FFF9ED" stroke="#D86D92" strokeWidth="2" />
          {/* Pink frosting drips */}
          <path
            d="M66 96 C78 112, 92 112, 102 98 C112 114, 126 114, 140 98 C154 114, 168 114, 178 98 C188 112, 202 112, 214 96 L214 88 L66 88 Z"
            fill="#D86D92"
          />

          {/* Decorative sprinkles */}
          <circle cx="92" cy="146" r="3" fill="#8D6AA8" />
          <circle cx="122" cy="144" r="3" fill="#D86D92" />
          <circle cx="158" cy="146" r="3" fill="#8D6AA8" />
          <circle cx="188" cy="144" r="3" fill="#F5A7A0" />

          {/* 5 Interactive Candles */}
          {CANDLE_X.map((cx, idx) => (
            <g
              key={cx}
              onClick={() => blowCandle(idx)}
              className={interactive ? "cursor-pointer" : ""}
              role={interactive ? "button" : undefined}
              aria-label={`Candle ${idx + 1}, ${lit[idx] ? "lit" : "blown out"}`}
            >
              {/* Invisible larger tap target */}
              <rect x={cx - 14} y={24} width={28} height={68} fill="transparent" />
              {/* Candle stick */}
              <rect
                x={cx - 5}
                y={52}
                width={10}
                height={36}
                rx={3}
                fill={CANDLE_COLORS[idx]}
                stroke="#75435E"
                strokeWidth="1.2"
              />
              {/* Wick */}
              <line x1={cx} y1={46} x2={cx} y2={52} stroke="#443B36" strokeWidth="1.8" />
              {/* Flame or smoke */}
              {lit[idx] ? (
                <g className="animate-pulse">
                  <path
                    d={`M${cx} 26 C${cx + 8} 36, ${cx + 7} 46, ${cx} 47 C${cx - 7} 46, ${cx - 8} 36, ${cx} 26 Z`}
                    fill="#F5A7A0"
                  />
                  <path
                    d={`M${cx} 32 C${cx + 4} 38, ${cx + 3.5} 45, ${cx} 46 C${cx - 3.5} 45, ${cx - 4} 38, ${cx} 32 Z`}
                    fill="#F2D58B"
                  />
                </g>
              ) : (
                <path
                  d={`M${cx} 44 Q${cx + 4} 36, ${cx - 2} 29`}
                  stroke="#85818A"
                  strokeWidth="1.5"
                  fill="none"
                  strokeLinecap="round"
                  opacity="0.65"
                />
              )}
            </g>
          ))}
        </svg>

        {interactive && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            {remaining > 0 ? (
              <>
                <button
                  type="button"
                  onClick={blowAll}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#F4B6C8] bg-gradient-to-b from-[#EC91AD] to-[#C9547D] px-4 py-2 text-xs font-bold text-white shadow-md transition hover:brightness-105"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Tap Candles or Blow All Out
                </button>
                <button
                  type="button"
                  onClick={startMic}
                  className="btn-secondary !min-h-11 !px-3.5 !text-xs"
                >
                  {micActive ? <MicOff className="h-3.5 w-3.5 text-[#B4233C]" /> : <Mic className="h-3.5 w-3.5" />}
                  {micActive ? "Stop Mic (Blow Now!)" : "Use Microphone"}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={relight}
                className="btn-secondary !min-h-10 !px-4 !text-xs"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Relight Candles
              </button>
            )}
          </div>
        )}

        {micError && <p className="mt-2 text-xs font-medium text-[#A96B16]">{micError}</p>}
      </div>
    </div>
  );
}
