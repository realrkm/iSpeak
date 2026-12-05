"use client";

import React, { useEffect, useRef } from "react";

interface PitchCanvasProps {
  referenceContour: number[];
  userContour?: number[];
  accentHex?: string;
  label?: string;
}

export function PitchCanvas({
  referenceContour,
  userContour = [],
  accentHex = "#0B7285",
  label = "F0 Pitch & Tone Contour",
}: PitchCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderPlot = () => {
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const width = canvas.clientWidth || 420;
      const height = canvas.clientHeight || 116;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);

      ctx.clearRect(0, 0, width, height);

      // Subtle High / Mid / Low pitch guide bands
      ctx.strokeStyle = "rgba(100, 116, 139, 0.18)";
      ctx.lineWidth = 1;
      [0.2, 0.5, 0.8].forEach((yFrac) => {
        ctx.beginPath();
        ctx.moveTo(14, height * yFrac);
        ctx.lineTo(width - 14, height * yFrac);
        ctx.stroke();
      });

      const drawCurve = (
        pts: number[],
        stroke: string,
        dashed: boolean,
        lineWidth: number
      ) => {
        if (!pts || pts.length < 2) return;
        ctx.save();
        ctx.beginPath();
        ctx.setLineDash(dashed ? [6, 5] : []);
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        const padX = 18;
        const padY = 16;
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

      // Native Reference Contour
      drawCurve(referenceContour, "rgba(100, 116, 139, 0.68)", true, 2.2);

      // Learner F0 Contour
      if (userContour.length >= 2) {
        drawCurve(userContour, accentHex, false, 3.4);
      }
    };

    renderPlot();
    const ro = new ResizeObserver(() => renderPlot());
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [referenceContour, userContour, accentHex]);

  return (
    <div className="m3-card rounded-2xl p-4">
      <div className="text-studio-muted mb-2 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
        <span className="tracking-wider uppercase">{label}</span>
        <div className="flex items-center gap-3.5">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 border-t-2 border-dashed border-slate-400" />
            Native Target
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="inline-block h-1.5 w-4 rounded-full"
              style={{ backgroundColor: accentHex }}
            />
            Your Voice
          </span>
        </div>
      </div>
      <canvas ref={canvasRef} className="h-[116px] w-full" />
    </div>
  );
}
