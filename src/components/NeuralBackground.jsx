import { useEffect, useRef } from 'react';

function hexToRgba(hex, alpha) {
  if (!hex || !hex.startsWith('#')) return `rgba(56, 189, 248, ${alpha})`;
  const clean = hex.slice(1);
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export default function NeuralBackground({
  theme,
  status,
  streak,
  multiplier,
  activeTiles,
  gridSize,
  mistakeFlash
}) {
  const canvasRef = useRef(null);
  const stateRef = useRef({
    theme,
    status,
    streak,
    multiplier,
    gridSize,
    mistakeFlash
  });
  const ripplesRef = useRef([]);
  const prevStatusRef = useRef(status);
  const prevActiveKeyRef = useRef('');

  useEffect(() => {
    stateRef.current = { theme, status, streak, multiplier, gridSize, mistakeFlash };
  }, [theme, status, streak, multiplier, gridSize, mistakeFlash]);

  // Spawn center echo wave on round success or mistake
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const w = window.innerWidth;
    const h = window.innerHeight;

    if (status === 'roundSuccess' && prevStatusRef.current !== 'roundSuccess') {
      ripplesRef.current.push({
        x: w * 0.5,
        y: h * 0.5,
        radius: 20,
        maxRadius: Math.max(w, h) * 0.65,
        speed: 8,
        alpha: 0.65,
        color: theme.secondary,
        lineWidth: 2.5
      });
      ripplesRef.current.push({
        x: w * 0.5,
        y: h * 0.5,
        radius: 5,
        maxRadius: Math.max(w, h) * 0.5,
        speed: 6,
        alpha: 0.45,
        color: theme.primary,
        lineWidth: 2
      });
    }
    prevStatusRef.current = status;
  }, [status, theme.primary, theme.secondary]);

  useEffect(() => {
    if (!mistakeFlash) return;
    const w = window.innerWidth;
    const h = window.innerHeight;
    ripplesRef.current.push({
      x: w * 0.5,
      y: h * 0.5,
      radius: 24,
      maxRadius: Math.max(w, h) * 0.55,
      speed: 9,
      alpha: 0.6,
      color: '#ef4444',
      lineWidth: 2.5
    });
  }, [mistakeFlash]);

  // Spawn subtle echo pulse aligned with activated tile position
  useEffect(() => {
    const key = activeTiles?.join(',') || '';
    if (!key || key === prevActiveKeyRef.current) {
      prevActiveKeyRef.current = key;
      return;
    }
    prevActiveKeyRef.current = key;

    const w = window.innerWidth;
    const h = window.innerHeight;
    const cols = gridSize || 3;
    const boardSpread = Math.min(w, h) * 0.34;

    activeTiles.slice(0, 4).forEach((tileIndex) => {
      const col = tileIndex % cols;
      const row = Math.floor(tileIndex / cols);
      const normX = cols > 1 ? col / (cols - 1) - 0.5 : 0;
      const normY = cols > 1 ? row / (cols - 1) - 0.5 : 0;

      ripplesRef.current.push({
        x: w * 0.5 + normX * boardSpread,
        y: h * 0.5 + normY * boardSpread,
        radius: 14,
        maxRadius: 170,
        speed: 3.8,
        alpha: 0.42,
        color: theme.primary,
        lineWidth: 1.6
      });
    });
  }, [activeTiles, gridSize, theme.primary]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const nodeCount = Math.min(46, Math.max(24, Math.floor((width * height) / 26000)));
    const nodes = Array.from({ length: nodeCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      baseRadius: 1.6 + Math.random() * 2.1,
      phase: Math.random() * Math.PI * 2,
      isAccent: i % 4 === 0
    }));

    let animId = 0;
    let time = 0;

    const render = () => {
      const {
        theme: curTheme,
        status: curStatus,
        streak: curStreak,
        multiplier: curMult,
        mistakeFlash: curMistake
      } = stateRef.current;

      time += 0.016;
      ctx.clearRect(0, 0, width, height);

      // Speed scales gently with game state & streak multiplier
      let speedFactor = 0.75;
      if (curStatus === 'countdown') speedFactor = 1.4;
      else if (curStatus === 'demonstrating') speedFactor = 1.25;
      else if (curStatus === 'userTurn') speedFactor = 1.1 + Math.min(1.1, curStreak * 0.06);
      else if (curStatus === 'roundSuccess') speedFactor = 2.0;
      else if (curStatus === 'paused') speedFactor = 0.2;

      if (prefersReducedMotion) speedFactor = 0.15;

      const linkDistance = Math.min(165, Math.max(115, width * 0.16));

      // Update & draw neural nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx * speedFactor;
        n.y += n.vy * speedFactor;
        n.phase += 0.03 * speedFactor;

        if (n.x < -20) n.x = width + 20;
        if (n.x > width + 20) n.x = -20;
        if (n.y < -20) n.y = height + 20;
        if (n.y > height + 20) n.y = -20;
      }

      // Draw synapse connections
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);

          if (dist < linkDistance) {
            const strength = 1 - dist / linkDistance;
            const baseOpacity = curStatus === 'userTurn' ? 0.22 : 0.14;
            const boost = Math.min(0.12, (curMult - 1) * 0.04);
            const lineColor = curMistake
              ? `rgba(239, 68, 68, ${strength * 0.28})`
              : hexToRgba(a.isAccent ? curTheme.secondary : curTheme.primary, strength * (baseOpacity + boost));

            ctx.beginPath();
            ctx.strokeStyle = lineColor;
            ctx.lineWidth = 1;
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw glowing nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const pulse = 0.65 + 0.35 * Math.sin(n.phase + time);
        const nodeColor = curMistake
          ? '#ef4444'
          : n.isAccent
            ? curTheme.secondary
            : curTheme.primary;

        ctx.beginPath();
        ctx.fillStyle = hexToRgba(nodeColor, 0.32 * pulse + 0.14);
        ctx.arc(n.x, n.y, n.baseRadius * (0.9 + pulse * 0.3), 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw reactive echo ripples
      if (ripplesRef.current.length > 0) {
        const nextRipples = [];
        for (let i = 0; i < ripplesRef.current.length; i++) {
          const r = ripplesRef.current[i];
          r.radius += r.speed;
          r.alpha *= 0.965;

          if (r.radius < r.maxRadius && r.alpha > 0.015) {
            ctx.beginPath();
            ctx.strokeStyle = hexToRgba(r.color, r.alpha);
            ctx.lineWidth = r.lineWidth;
            ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
            ctx.stroke();
            nextRipples.push(r);
          }
        }
        ripplesRef.current = nextRipples.slice(-18);
      }

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="neural-bg-canvas" aria-hidden="true" />;
}
