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
  const sparksRef = useRef([]);
  const signalsRef = useRef([]);
  const beamsRef = useRef([]);
  const cometsRef = useRef([]);
  const pointerRef = useRef({ x: -999, y: -999, active: false });
  const prevStatusRef = useRef(status);
  const prevActiveKeyRef = useRef('');

  useEffect(() => {
    stateRef.current = { theme, status, streak, multiplier, gridSize, mistakeFlash };
  }, [theme, status, streak, multiplier, gridSize, mistakeFlash]);

  // Burst ripples & 24 celebratory starlight sparks on round success
  useEffect(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const cx = w * 0.5;
    const cy = h * 0.5;

    if (status === 'countdown' && prevStatusRef.current !== 'countdown') {
      ripplesRef.current.push({
        x: cx,
        y: cy,
        radius: 140,
        maxRadius: Math.max(w, h) * 0.45,
        speed: 4.5,
        alpha: 0.45,
        color: theme.primary,
        lineWidth: 1.8
      });
    }

    if (status === 'roundSuccess' && prevStatusRef.current !== 'roundSuccess') {
      ripplesRef.current.push(
        {
          x: cx,
          y: cy,
          radius: 18,
          maxRadius: Math.max(w, h) * 0.72,
          speed: 9,
          alpha: 0.72,
          color: theme.secondary,
          lineWidth: 2.5
        },
        {
          x: cx,
          y: cy,
          radius: 4,
          maxRadius: Math.max(w, h) * 0.55,
          speed: 6.5,
          alpha: 0.52,
          color: theme.primary,
          lineWidth: 2
        }
      );

      const palette = [theme.primary, theme.secondary, theme.accent];
      for (let i = 0; i < 24; i++) {
        const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5) * 0.2;
        const speed = 2.4 + Math.random() * 3.8;
        sparksRef.current.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 1.8 + Math.random() * 2.2,
          alpha: 0.9,
          decay: 0.96,
          color: palette[i % palette.length]
        });
      }
    }
    prevStatusRef.current = status;
  }, [status, theme.primary, theme.secondary, theme.accent]);

  // Disruption shockwave & red scatter sparks on mistake
  useEffect(() => {
    if (!mistakeFlash) return;
    const cx = window.innerWidth * 0.5;
    const cy = window.innerHeight * 0.5;

    ripplesRef.current.push({
      x: cx,
      y: cy,
      radius: 22,
      maxRadius: Math.max(window.innerWidth, window.innerHeight) * 0.6,
      speed: 9.5,
      alpha: 0.65,
      color: '#ef4444',
      lineWidth: 2.6
    });

    for (let i = 0; i < 14; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2 + Math.random() * 3.4;
      sparksRef.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        size: 1.6 + Math.random() * 2,
        alpha: 0.85,
        decay: 0.94,
        color: '#ef4444'
      });
    }
  }, [mistakeFlash]);

  // Echo ripple + micro-sparks aligned with activated tile position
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

    activeTiles.slice(0, 5).forEach((tileIndex) => {
      const col = tileIndex % cols;
      const row = Math.floor(tileIndex / cols);
      const normX = cols > 1 ? col / (cols - 1) - 0.5 : 0;
      const normY = cols > 1 ? row / (cols - 1) - 0.5 : 0;
      const px = w * 0.5 + normX * boardSpread;
      const py = h * 0.5 + normY * boardSpread;

      beamsRef.current.push({
        x1: w * 0.5,
        y1: h * 0.5,
        x2: px,
        y2: py,
        alpha: 0.55,
        color: theme.secondary
      });

      ripplesRef.current.push({
        x: px,
        y: py,
        radius: 12,
        maxRadius: 210,
        speed: 4.4,
        alpha: 0.52,
        color: theme.primary,
        lineWidth: 1.9
      });

      for (let s = 0; s < 6; s++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.3 + Math.random() * 2.4;
        sparksRef.current.push({
          x: px,
          y: py,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 1.3 + Math.random() * 1.7,
          alpha: 0.82,
          decay: 0.94,
          color: s % 2 === 0 ? theme.secondary : theme.primary
        });
      }
    });
  }, [activeTiles, gridSize, theme.primary, theme.secondary]);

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

    const onPointerMove = (e) => {
      pointerRef.current = { x: e.clientX, y: e.clientY, active: true };
    };
    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave);

    const nodeCount = Math.min(54, Math.max(28, Math.floor((width * height) / 22000)));
    const nodes = Array.from({ length: nodeCount }, (_, i) => ({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.48,
      vy: (Math.random() - 0.5) * 0.48,
      baseRadius: 1.6 + Math.random() * 2.2,
      phase: Math.random() * Math.PI * 2,
      isAccent: i % 3 === 0
    }));

    let animId = 0;
    let time = 0;
    let frameCount = 0;

    const render = () => {
      const {
        theme: curTheme,
        status: curStatus,
        streak: curStreak,
        multiplier: curMult,
        mistakeFlash: curMistake
      } = stateRef.current;

      time += 0.016;
      frameCount += 1;
      ctx.clearRect(0, 0, width, height);

      let speedFactor = 0.8;
      if (curStatus === 'countdown') speedFactor = 1.5;
      else if (curStatus === 'demonstrating') speedFactor = 1.35;
      else if (curStatus === 'userTurn') speedFactor = 1.15 + Math.min(1.2, curStreak * 0.065);
      else if (curStatus === 'roundSuccess') speedFactor = 2.2;
      else if (curStatus === 'paused') speedFactor = 0.18;

      if (prefersReducedMotion) speedFactor = 0.15;

      const linkDistance = Math.min(175, Math.max(120, width * 0.17));
      const ptr = pointerRef.current;

      // Subtle interactive pointer aura
      if (ptr.active && !prefersReducedMotion) {
        const grad = ctx.createRadialGradient(ptr.x, ptr.y, 0, ptr.x, ptr.y, 150);
        grad.addColorStop(0, hexToRgba(curTheme.primary, 0.14));
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(ptr.x, ptr.y, 150, 0, Math.PI * 2);
        ctx.fill();
      }

      // Rotating segmented neural mandala around board center
      if (!prefersReducedMotion) {
        const cx = width * 0.5;
        const cy = height * 0.5;
        const ringBase = Math.min(width, height) * 0.34;
        const ringAlpha = curStatus === 'userTurn' || curStatus === 'demonstrating' ? 0.14 : 0.08;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(time * (curStatus === 'roundSuccess' ? 0.55 : 0.14));
        ctx.setLineDash([16, 22, 6, 22]);
        ctx.beginPath();
        ctx.strokeStyle = hexToRgba(curTheme.primary, ringAlpha);
        ctx.lineWidth = 1.25;
        ctx.arc(0, 0, ringBase, 0, Math.PI * 2);
        ctx.stroke();

        ctx.rotate(-time * 0.24);
        ctx.setLineDash([10, 26]);
        ctx.beginPath();
        ctx.strokeStyle = hexToRgba(curTheme.secondary, ringAlpha * 0.9);
        ctx.lineWidth = 1;
        ctx.arc(0, 0, ringBase * 1.18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Update nodes (with subtle pointer repulsion)
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        n.x += n.vx * speedFactor;
        n.y += n.vy * speedFactor;
        n.phase += 0.032 * speedFactor;

        if (ptr.active && !prefersReducedMotion) {
          const pdx = n.x - ptr.x;
          const pdy = n.y - ptr.y;
          const pdist = Math.hypot(pdx, pdy);
          if (pdist > 1 && pdist < 130) {
            const push = ((130 - pdist) / 130) * 0.45;
            n.x += (pdx / pdist) * push;
            n.y += (pdy / pdist) * push;
          }
        }

        if (n.x < -20) n.x = width + 20;
        if (n.x > width + 20) n.x = -20;
        if (n.y < -20) n.y = height + 20;
        if (n.y > height + 20) n.y = -20;
      }

      // Draw synapse edges & occasionally spawn data-packet signals along edges
      const spawnInterval = Math.max(8, 26 - curMult * 4);
      const shouldSpawnSignal =
        !prefersReducedMotion &&
        curStatus !== 'paused' &&
        frameCount % spawnInterval === 0 &&
        signalsRef.current.length < 18;
      let spawnedThisFrame = false;

      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.hypot(dx, dy);

          if (dist < linkDistance) {
            const strength = 1 - dist / linkDistance;
            const baseOpacity = curStatus === 'userTurn' ? 0.24 : 0.15;
            const boost = Math.min(0.14, (curMult - 1) * 0.045);
            const lineColor = curMistake
              ? `rgba(239, 68, 68, ${strength * 0.3})`
              : hexToRgba(a.isAccent ? curTheme.secondary : curTheme.primary, strength * (baseOpacity + boost));

            ctx.beginPath();
            ctx.strokeStyle = lineColor;
            ctx.lineWidth = 1;
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();

            if (shouldSpawnSignal && !spawnedThisFrame && Math.random() < 0.08) {
              spawnedThisFrame = true;
              signalsRef.current.push({
                fromIdx: i,
                toIdx: j,
                t: 0,
                speed: 0.025 + Math.random() * 0.025,
                color: a.isAccent ? curTheme.secondary : curTheme.primary
              });
            }
          }
        }
      }

      // Render synapse signal packets
      if (signalsRef.current.length > 0) {
        const activeSignals = [];
        for (let i = 0; i < signalsRef.current.length; i++) {
          const sig = signalsRef.current[i];
          sig.t += sig.speed * speedFactor;
          if (sig.t < 1) {
            const a = nodes[sig.fromIdx];
            const b = nodes[sig.toIdx];
            const sx = a.x + (b.x - a.x) * sig.t;
            const sy = a.y + (b.y - a.y) * sig.t;

            ctx.beginPath();
            ctx.fillStyle = hexToRgba(sig.color, 0.85);
            ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
            ctx.fill();

            ctx.beginPath();
            ctx.fillStyle = hexToRgba(sig.color, 0.25);
            ctx.arc(sx, sy, 5.5, 0, Math.PI * 2);
            ctx.fill();

            activeSignals.push(sig);
          }
        }
        signalsRef.current = activeSignals;
      }

      // Draw glowing nodes (combo fever adds subtle accent halo)
      const isFever = curMult >= 3 && !curMistake;
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const pulse = 0.65 + 0.35 * Math.sin(n.phase + time);
        const nodeColor = curMistake
          ? '#ef4444'
          : isFever && i % 5 === 0
            ? curTheme.accent
            : n.isAccent
              ? curTheme.secondary
              : curTheme.primary;

        if (isFever && i % 5 === 0) {
          ctx.beginPath();
          ctx.fillStyle = hexToRgba(curTheme.accent, 0.16 * pulse);
          ctx.arc(n.x, n.y, n.baseRadius * 2.6, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.beginPath();
        ctx.fillStyle = hexToRgba(nodeColor, 0.36 * pulse + 0.16);
        ctx.arc(n.x, n.y, n.baseRadius * (0.9 + pulse * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }

      // Occasional sleek diagonal neural comets
      if (!prefersReducedMotion && curStatus !== 'paused' && frameCount % 160 === 40 && cometsRef.current.length < 3) {
        const fromLeft = Math.random() < 0.5;
        cometsRef.current.push({
          x: fromLeft ? -40 : width + 40,
          y: Math.random() * height * 0.65,
          vx: (fromLeft ? 1 : -1) * (3.6 + Math.random() * 2.2),
          vy: 1.4 + Math.random() * 1.4,
          alpha: 0.5,
          color: Math.random() < 0.5 ? curTheme.secondary : curTheme.primary
        });
      }

      if (cometsRef.current.length > 0) {
        const activeComets = [];
        for (let i = 0; i < cometsRef.current.length; i++) {
          const c = cometsRef.current[i];
          c.x += c.vx;
          c.y += c.vy;
          c.alpha *= 0.992;

          if (c.x > -80 && c.x < width + 80 && c.y < height + 80 && c.alpha > 0.04) {
            const tailX = c.x - c.vx * 11;
            const tailY = c.y - c.vy * 11;
            const grad = ctx.createLinearGradient(c.x, c.y, tailX, tailY);
            grad.addColorStop(0, hexToRgba(c.color, c.alpha));
            grad.addColorStop(1, hexToRgba(c.color, 0));
            ctx.beginPath();
            ctx.strokeStyle = grad;
            ctx.lineWidth = 1.8;
            ctx.moveTo(c.x, c.y);
            ctx.lineTo(tailX, tailY);
            ctx.stroke();
            activeComets.push(c);
          }
        }
        cometsRef.current = activeComets;
      }

      // Draw energy beams firing to activated tiles
      if (beamsRef.current.length > 0) {
        const nextBeams = [];
        for (let i = 0; i < beamsRef.current.length; i++) {
          const b = beamsRef.current[i];
          b.alpha *= 0.9;
          if (b.alpha > 0.03) {
            const grad = ctx.createLinearGradient(b.x1, b.y1, b.x2, b.y2);
            grad.addColorStop(0, hexToRgba(b.color, 0.05));
            grad.addColorStop(1, hexToRgba(b.color, b.alpha));
            ctx.beginPath();
            ctx.strokeStyle = grad;
            ctx.lineWidth = 2;
            ctx.moveTo(b.x1, b.y1);
            ctx.lineTo(b.x2, b.y2);
            ctx.stroke();
            nextBeams.push(b);
          }
        }
        beamsRef.current = nextBeams.slice(-16);
      }

      // Draw spark bursts
      if (sparksRef.current.length > 0) {
        const nextSparks = [];
        for (let i = 0; i < sparksRef.current.length; i++) {
          const sp = sparksRef.current[i];
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.vx *= 0.97;
          sp.vy *= 0.97;
          sp.alpha *= sp.decay;

          if (sp.alpha > 0.03) {
            ctx.beginPath();
            ctx.fillStyle = hexToRgba(sp.color, sp.alpha);
            ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
            ctx.fill();
            nextSparks.push(sp);
          }
        }
        sparksRef.current = nextSparks.slice(-70);
      }

      // Draw reactive echo ripples
      if (ripplesRef.current.length > 0) {
        const nextRipples = [];
        for (let i = 0; i < ripplesRef.current.length; i++) {
          const r = ripplesRef.current[i];
          r.radius += r.speed;
          r.alpha *= 0.964;

          if (r.radius < r.maxRadius && r.alpha > 0.015) {
            ctx.beginPath();
            ctx.strokeStyle = hexToRgba(r.color, r.alpha);
            ctx.lineWidth = r.lineWidth;
            ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
            ctx.stroke();
            nextRipples.push(r);
          }
        }
        ripplesRef.current = nextRipples.slice(-22);
      }

      animId = window.requestAnimationFrame(render);
    };

    animId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return <canvas ref={canvasRef} className="neural-bg-canvas" aria-hidden="true" />;
}
