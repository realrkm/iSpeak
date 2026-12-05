"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import {
  ArrowLeftRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Gamepad2,
  Gauge,
  RotateCw,
  Volume2,
} from "lucide-react";
import type { GlossToken, LessonItem } from "@/lib/types";

interface FlashcardDeck3DProps {
  items: LessonItem[];
  accentHex?: string;
  showPhonetics: boolean;
  onPlayAudio: (text: string, speed: number) => void;
  onSelectToken?: (token: GlossToken) => void;
  onStartQuiz?: () => void;
  onStartGames?: () => void;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.includes(" ") ? text.split(" ") : Array.from(text);
  const joiner = text.includes(" ") ? " " : "";
  const lines: string[] = [];
  let current = "";
  for (const w of words) {
    const candidate = current ? `${current}${joiner}${w}` : w;
    if (ctx.measureText(candidate).width > maxWidth && current) {
      lines.push(current);
      current = w;
    } else {
      current = candidate;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 4);
}

/** next/font renames families (e.g. "__Manrope_a1b2c3"), so canvas must read them from the CSS variables. */
function canvasFamilies() {
  const css = getComputedStyle(document.documentElement);
  const display = css.getPropertyValue("--font-manrope").trim() || "Manrope";
  const text = css.getPropertyValue("--font-inter").trim() || "Inter";
  const cjk = '"Noto Sans JP", "Noto Sans SC", "Microsoft YaHei", sans-serif';
  return { display: `${display}, ${text}, ${cjk}`, text: `${text}, ${cjk}` };
}

function createCardFaceTexture(opts: {
  badge: string;
  headline: string;
  subline?: string;
  footer: string;
  accentHex: string;
  isBack: boolean;
}): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 600;
  const ctx = canvas.getContext("2d")!;
  const fam = canvasFamilies();

  // Deep petrol studio card face
  const grad = ctx.createLinearGradient(0, 0, 1024, 600);
  if (opts.isBack) {
    grad.addColorStop(0, "#0F2928");
    grad.addColorStop(1, "#0B192C");
  } else {
    grad.addColorStop(0, "#07202A");
    grad.addColorStop(1, "#0F172A");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 1024, 600);

  // Ambient corner glow
  const glow = ctx.createRadialGradient(
    opts.isBack ? 860 : 160,
    120,
    20,
    opts.isBack ? 860 : 160,
    120,
    430
  );
  glow.addColorStop(0, opts.isBack ? "rgba(22, 163, 74, 0.32)" : "rgba(124, 58, 237, 0.32)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1024, 600);

  // Crisp inner frame
  ctx.strokeStyle = opts.isBack ? "rgba(52, 211, 153, 0.55)" : "rgba(94, 234, 212, 0.5)";
  ctx.lineWidth = 5;
  ctx.strokeRect(22, 22, 980, 556);

  // Top badge
  ctx.fillStyle = opts.isBack ? "#6EE7B7" : "#99F6E4";
  ctx.font = `700 23px ${fam.display}`;
  ctx.textAlign = "left";
  ctx.fillText(opts.badge.toUpperCase(), 56, 74);

  // Center headline (supports Spanish, Japanese, Chinese, Kiswahili, French)
  ctx.fillStyle = opts.isBack ? "#ECFDF5" : "#FFFFFF";
  const baseFontSize = opts.headline.length > 36 ? 38 : opts.headline.length > 22 ? 46 : 56;
  ctx.font = `700 ${baseFontSize}px ${fam.display}`;
  ctx.textAlign = "center";
  const lines = wrapLines(ctx, opts.headline, 890);
  const lineH = baseFontSize * 1.32;
  const startY = 288 - ((lines.length - 1) * lineH) / 2;
  lines.forEach((line, i) => {
    ctx.fillText(line, 512, startY + i * lineH);
  });

  // Phonetic / subtitle
  if (opts.subline) {
    ctx.fillStyle = opts.isBack ? "#A7F3D0" : "#5EEAD4";
    ctx.font =
      `500 26px ${fam.text}`;
    const subLines = wrapLines(ctx, opts.subline, 880).slice(0, 2);
    subLines.forEach((sl, i) => {
      ctx.fillText(sl, 512, startY + lines.length * lineH + 28 + i * 36);
    });
  }

  // Footer prompt
  ctx.fillStyle = "#CBD5E1";
  ctx.font = `500 21px ${fam.text}`;
  ctx.textAlign = "center";
  ctx.fillText(opts.footer, 512, 545);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

export function FlashcardDeck3D({
  items,
  accentHex = "#0B7285",
  showPhonetics,
  onPlayAudio,
  onSelectToken,
  onStartQuiz,
  onStartGames,
}: FlashcardDeck3DProps) {
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [reverseMode, setReverseMode] = useState(false);
  const [known, setKnown] = useState<Record<number, boolean>>({});
  const [pulseTick, setPulseTick] = useState(0);

  const mountRef = useRef<HTMLDivElement | null>(null);
  const flippedRef = useRef(flipped);
  const hoverRef = useRef({ x: 0, y: 0 });
  const pulseRef = useRef(0);

  const cardMeshRef = useRef<THREE.Mesh | null>(null);
  const frontMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const backMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const edgeMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  useEffect(() => {
    flippedRef.current = flipped;
  }, [flipped]);

  useEffect(() => {
    if (pulseTick > 0) pulseRef.current = 1.0;
  }, [pulseTick]);

  // Initialize Three.js WebGL 3D Scene
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 640;
    const height = 320;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0, 6.4);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    container.innerHTML = "";
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
    keyLight.position.set(3, 4, 6);
    scene.add(keyLight);

    const accentLight = new THREE.PointLight(new THREE.Color("#38B9CF"), 3.2, 18);
    accentLight.position.set(-3.5, 2.2, 4.5);
    scene.add(accentLight);

    const edgeMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(accentHex),
      metalness: 0.65,
      roughness: 0.25,
    });
    const frontMat = new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.1 });
    const backMat = new THREE.MeshStandardMaterial({ roughness: 0.35, metalness: 0.1 });
    edgeMatRef.current = edgeMat;
    frontMatRef.current = frontMat;
    backMatRef.current = backMat;

    const geom = new THREE.BoxGeometry(4.8, 2.82, 0.14);
    const materials = [edgeMat, edgeMat, edgeMat, edgeMat, frontMat, backMat];
    const cardMesh = new THREE.Mesh(geom, materials);
    scene.add(cardMesh);
    cardMeshRef.current = cardMesh;

    const pCount = 65;
    const pPositions = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPositions[i * 3] = (Math.random() - 0.5) * 11;
      pPositions[i * 3 + 1] = (Math.random() - 0.5) * 6;
      pPositions[i * 3 + 2] = -1.5 - Math.random() * 4;
    }
    const pGeom = new THREE.BufferGeometry();
    pGeom.setAttribute("position", new THREE.BufferAttribute(pPositions, 3));
    const pMat = new THREE.PointsMaterial({
      color: new THREE.Color("#5EEAD4"),
      size: 0.06,
      transparent: true,
      opacity: 0.55,
    });
    const particles = new THREE.Points(pGeom, pMat);
    scene.add(particles);

    const ro = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth || 640;
      camera.aspect = w / height;
      camera.updateProjectionMatrix();
      renderer.setSize(w, height);
    });
    ro.observe(container);

    let animId = 0;
    let currentRotY = 0;
    let currentRotX = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      const targetRotY = (flippedRef.current ? Math.PI : 0) + hoverRef.current.x * 0.22;
      const targetRotX = -hoverRef.current.y * 0.14;

      currentRotY += (targetRotY - currentRotY) * 0.12;
      currentRotX += (targetRotX - currentRotX) * 0.12;

      cardMesh.rotation.y = currentRotY;
      cardMesh.rotation.x = currentRotX;
      cardMesh.position.y = Math.sin(t * 1.8) * 0.06;

      if (pulseRef.current > 0.01) {
        const s = 1 + Math.sin(pulseRef.current * Math.PI) * 0.09;
        cardMesh.scale.set(s, s, s);
        pulseRef.current *= 0.9;
      } else {
        cardMesh.scale.set(1, 1, 1);
      }

      accentLight.position.x = Math.cos(t * 0.7) * 4.2;
      accentLight.position.y = Math.sin(t * 0.9) * 2.1;
      particles.rotation.y = t * 0.04;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
      geom.dispose();
      pGeom.dispose();
      pMat.dispose();
      edgeMat.dispose();
      frontMat.map?.dispose();
      backMat.map?.dispose();
      frontMat.dispose();
      backMat.dispose();
      renderer.dispose();
    };
  }, [accentHex]);

  const item = items[idx] || items[0];
  useEffect(() => {
    if (!item || !frontMatRef.current || !backMatRef.current) return;

    const frontTex = createCardFaceTexture({
      badge: reverseMode ? "3D Card · English Prompt" : "3D Card · Target Phrase",
      headline: reverseMode ? item.english : item.target,
      subline: !reverseMode && showPhonetics ? item.phonetic : undefined,
      footer: "Click 3D Card or Press Space to Flip ↻",
      accentHex,
      isBack: false,
    });
    const backTex = createCardFaceTexture({
      badge: reverseMode ? "Target Script & Phonetics" : "English Meaning & Pronunciation",
      headline: reverseMode ? item.target : item.english,
      subline: item.phonetic,
      footer: "Click Card to Flip Back ↻",
      accentHex,
      isBack: true,
    });

    frontMatRef.current.map?.dispose();
    backMatRef.current.map?.dispose();
    frontMatRef.current.map = frontTex;
    backMatRef.current.map = backTex;
    frontMatRef.current.needsUpdate = true;
    backMatRef.current.needsUpdate = true;
    if (edgeMatRef.current) {
      edgeMatRef.current.color = new THREE.Color(accentHex);
    }
  }, [item, reverseMode, showPhonetics, accentHex]);

  if (!items || items.length === 0) return null;
  const knownCount = Object.values(known).filter(Boolean).length;
  const progressPct = Math.round((knownCount / items.length) * 100);

  const goTo = (nextIdx: number) => {
    setFlipped(false);
    setIdx((nextIdx + items.length) % items.length);
  };

  const markCard = (isKnown: boolean) => {
    setKnown((prev) => ({ ...prev, [idx]: isKnown }));
    if (isKnown) setPulseTick((p) => p + 1);
    setFlipped(false);
    if (idx + 1 < items.length) {
      setTimeout(() => setIdx(idx + 1), 220);
    }
  };

  return (
    <div className="space-y-4">
      {/* Header Progress & Reverse Toggle */}
      <div className="m3-card flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3 text-xs">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-studio-primary font-bold">
            3D Card {idx + 1} of {items.length}
          </span>
          <div className="h-2 w-28 overflow-hidden rounded-full bg-brand-500/15">
            <div
              className="h-full rounded-full bg-(--primary) transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="font-bold text-emerald-600 dark:text-emerald-400">
            {knownCount} mastered
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setReverseMode((r) => !r);
            setFlipped(false);
          }}
          className="m3-subcard text-studio-primary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-bold hover:border-brand-400"
        >
          <ArrowLeftRight className="h-3.5 w-3.5 text-(--primary-text) dark:text-brand-300" />
          {reverseMode ? "English → Target" : "Target → English"}
        </button>
      </div>

      {/* Three.js Interactive WebGL Stage */}
      <div
        role="button"
        tabIndex={0}
        aria-label="Flip 3D Flashcard"
        onClick={() => setFlipped((f) => !f)}
        onKeyDown={(e) => {
          if (e.key === " " || e.key === "Enter") {
            e.preventDefault();
            setFlipped((f) => !f);
          }
        }}
        onMouseMove={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
          hoverRef.current = { x: nx, y: ny };
        }}
        onMouseLeave={() => {
          hoverRef.current = { x: 0, y: 0 };
        }}
        className="relative mx-auto w-full max-w-3xl cursor-pointer overflow-hidden rounded-3xl border border-brand-500/25 bg-gradient-to-br from-[#07202A] via-[#0A2530] to-[#0B3B4A] shadow-xl focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-500/35"
      >
        <div ref={mountRef} className="h-[310px] w-full sm:h-[320px]" />
        <div className="pointer-events-none absolute top-3 right-4 rounded-full bg-white/12 px-2.5 py-1 text-[10px] font-semibold tracking-wider text-brand-100 uppercase backdrop-blur-xs">
          3D Interactive · Tap to Flip
        </div>
      </div>

      {/* Audio & Mastery Action Bar */}
      <div className="m3-card mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 rounded-2xl p-3.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onPlayAudio(item.target, 1.0)}
            className="m3-subcard text-studio-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold hover:border-brand-400"
          >
            <Volume2 className="h-4 w-4 text-(--primary-text) dark:text-brand-300" /> Listen 1.0x
          </button>
          <button
            type="button"
            onClick={() => onPlayAudio(item.target, 0.7)}
            className="m3-subcard inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-amber-600 hover:border-amber-400 dark:text-amber-300"
          >
            <Gauge className="h-4 w-4" /> 0.7x Slow
          </button>
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="m3-subcard text-studio-secondary hover:text-studio-primary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold"
          >
            <RotateCw className="h-3.5 w-3.5" /> Flip Card
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => markCard(false)}
            className="rounded-xl border border-amber-500/35 bg-amber-500/12 px-3.5 py-2 text-xs font-semibold text-amber-700 transition hover:bg-amber-500/20 dark:text-amber-300"
          >
            Practice Again
          </button>
          <button
            type="button"
            onClick={() => markCard(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-500"
          >
            <CheckCircle2 className="h-4 w-4" /> Mastered!
          </button>
        </div>
      </div>

      {/* Clickable Word-by-Word Gloss Chips */}
      {item.tokens && item.tokens.length > 0 && (
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-2">
          <span className="text-studio-muted text-[11px] font-semibold tracking-wider uppercase">
            Word Breakdown:
          </span>
          {item.tokens.map((tok, ti) => (
            <button
              key={ti}
              type="button"
              onClick={() => {
                onSelectToken?.(tok);
                onPlayAudio(tok.text, 0.85);
              }}
              className="m3-card text-studio-primary rounded-xl px-3 py-1.5 text-xs font-medium transition hover:border-(--primary)"
            >
              <span className="font-bold">{tok.text}</span>
              <span className="text-studio-muted ml-1.5">· {tok.meaning}</span>
            </button>
          ))}
        </div>
      )}

      {/* Navigation & Next Activity Buttons */}
      <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={() => goTo(idx - 1)}
          className="m3-card text-studio-primary inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-semibold hover:border-brand-400"
        >
          <ChevronLeft className="h-4 w-4" /> Previous
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {onStartGames && (
            <button
              type="button"
              onClick={onStartGames}
              className="m3-btn-tonal inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
            >
              <Gamepad2 className="h-4 w-4" /> Play Games
            </button>
          )}
          {onStartQuiz && (
            <button
              type="button"
              onClick={onStartQuiz}
              className="m3-btn-primary rounded-xl px-4 py-2 text-xs font-semibold text-white"
            >
              Take Lesson Quiz →
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={() => goTo(idx + 1)}
          className="m3-card text-studio-primary inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-semibold hover:border-brand-400"
        >
          Next <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
