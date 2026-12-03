"use client";

import React, { useEffect, useRef } from "react";

interface PitchCanvasProps {
  referenceContour: number[];
  userContour?: number[];
  accentHex: string;
  label?: string;
}

export function PitchCanvas({
  referenceContour,
  userContour = [],
  accentHex,
  label = "F0 Pitch & Tone Contour",
}: PitchCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const width = canvas.clientWidth || 420;
    const height = canvas.clientHeight || 110;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);

    ctx.clearRect(0, 0, width, height);

    // Subtle horizontal pitch guide bands (Low / Mid / High)
    ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
    ctx.lineWidth = 1;
    [0.2, 0.5, 0.8].forEach((yFrac) => {
      ctx.beginPath();
      ctx.moveTo(12, height * yFrac);
      ctx.lineTo(width - 12, height * yFrac);
      ctx.stroke();
    });

    const drawCurve = (pts: number[], stroke: string, dashed: boolean, lineWidth: number) => {
      if (!pts || pts.length < 2) return;
      ctx.save();
      ctx.beginPath();
      ctx.setLineDash(dashed ? [6, 5] : []);
      ctx.strokeStyle = stroke;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      const padX = 16;
      const padY = 14;
      const plotW = width - padX * 2;
      const plotH = height - padY * 2;

      pts.forEach((v, i) => {
        const x = padX + (i / (pts.length - 1)) * plotW;
        const y = padY + (1 - Math.max(0.05, Math.min(0.95, v))) * plotH;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.restore();
    };

    // Native Reference Contour (dashed slate/cyan)
    drawCurve(referenceContour, "rgba(148, 163, 184, 0.75)", true, 2.2);

    // Learner F0 Contour (glowing accent)
    if (userContour.length >= 2) {
      drawCurve(userContour, accentHex, false, 3.2);
    }
  }, [referenceContour, userContour, accentHex]);

  return (
    <div className="rounded-2xl border border-slate-800/70 bg-slate-950/60 p-3 dark:bg-slate-950/70">
      <div className="mb-1.5 flex items-center justify-between text-xs text-slate-400">
        <span className="font-medium tracking-wide uppercase">{label}</span>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-slate-400" />
            Native Target
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-1 w-4 rounded-full" style={{ backgroundColor: accentHex }} />
            Your Voice
          </span>
        </div>
      </div>
      <canvas ref={canvasRef} className="h-[104px] w-full" />
    </div>
  );
}
