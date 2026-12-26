import { useEffect, useRef } from 'react';

/**
 * Full-screen transparent HTML5 Canvas atmosphere layer:
 * - Warm volumetric light cone from the overhead pendant lamp
 * - Floating dust motes drifting slowly through the light beam
 * - Subtle rain-shadow ripples streaming down from an unseen window
 * - Organic bulb flicker & cinema film grain
 * - Supports diegetic boost (lamp brightens & chair light sharpens on menu hover)
 */
export default function AtmosphereCanvas({
  quality = 'high', // 'low' | 'medium' | 'high'
  filmGrain = true,
  lampBoost = 0, // 0..1 diegetic boost (e.g. hovering "Enter Room 14")
  tension = 0, // 0..1 room hostility
  lampXRatio = 0.5,
  lampYRatio = 0.34,
  showRainShadows = true,
}) {
  const canvasRef = useRef(null);
  const propsRef = useRef({ quality, filmGrain, lampBoost, tension, lampXRatio, lampYRatio, showRainShadows });

  useEffect(() => {
    propsRef.current = { quality, filmGrain, lampBoost, tension, lampXRatio, lampYRatio, showRainShadows };
  }, [quality, filmGrain, lampBoost, tension, lampXRatio, lampYRatio, showRainShadows]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = 0;
    let height = 0;
    let smoothBoost = 0;

    // Pre-generate offscreen grain tile for crisp, low-cost cinema film grain
    const grainCanvas = document.createElement('canvas');
    grainCanvas.width = 160;
    grainCanvas.height = 160;
    const gCtx = grainCanvas.getContext('2d');

    const updateGrainTile = () => {
      const imgData = gCtx.createImageData(160, 160);
      const buf = imgData.data;
      for (let i = 0; i < buf.length; i += 4) {
        const v = (Math.random() * 255) | 0;
        buf[i] = v;
        buf[i + 1] = Math.max(0, v - 6);
        buf[i + 2] = Math.max(0, v - 14);
        buf[i + 3] = 14;
      }
      gCtx.putImageData(imgData, 0, 0);
    };
    updateGrainTile();

    // Dust motes
    const MAX_MOTES = 70;
    const motes = Array.from({ length: MAX_MOTES }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.6 + Math.random() * 1.6,
      vx: (Math.random() - 0.5) * 0.00009,
      vy: -0.00003 - Math.random() * 0.00008,
      phase: Math.random() * Math.PI * 2,
      alpha: 0.15 + Math.random() * 0.45,
    }));

    // Rain shadow streaks (very subtle diagonal ripples near window/edges)
    const MAX_STREAKS = 16;
    const streaks = Array.from({ length: MAX_STREAKS }, () => ({
      x: 0.18 + Math.random() * 0.64,
      y: Math.random(),
      len: 0.08 + Math.random() * 0.16,
      speed: 0.0014 + Math.random() * 0.0022,
      width: 1 + Math.random() * 2.2,
      alpha: 0.025 + Math.random() * 0.04,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    let frameCount = 0;

    const render = (now) => {
      const t = now * 0.001;
      const {
        quality: q,
        filmGrain: grainOn,
        lampBoost: targetBoost,
        tension: roomTension,
        lampXRatio: lxR,
        lampYRatio: lyR,
        showRainShadows: rainOn,
      } = propsRef.current;

      smoothBoost += (targetBoost - smoothBoost) * 0.06;

      ctx.clearRect(0, 0, width, height);

      // Organic lamp flicker (slightly more nervous as tension rises)
      const flickerAmp = q === 'low' ? 0.008 : 0.018 + roomTension * 0.025;
      const flicker =
        1 +
        Math.sin(t * 2.7) * flickerAmp * 0.5 +
        Math.sin(t * 7.3) * flickerAmp * 0.3 +
        Math.sin(t * 19.1) * flickerAmp * 0.2;

      const lx = width * lxR;
      const ly = height * lyR;

      // 1. Volumetric overhead light cone
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const coneTopHalf = width * 0.028;
      const coneBotHalf = width * (0.27 + smoothBoost * 0.05);
      const coneBottomY = height * 0.94;

      const coneGrad = ctx.createLinearGradient(lx, ly, lx, coneBottomY);
      const baseAlpha = (0.085 + smoothBoost * 0.075) * flicker;
      coneGrad.addColorStop(0, `rgba(234, 212, 168, ${baseAlpha * 1.45})`);
      coneGrad.addColorStop(0.35, `rgba(218, 194, 150, ${baseAlpha * 0.72})`);
      coneGrad.addColorStop(0.75, `rgba(190, 168, 132, ${baseAlpha * 0.25})`);
      coneGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');

      ctx.beginPath();
      ctx.moveTo(lx - coneTopHalf, ly);
      ctx.lineTo(lx + coneTopHalf, ly);
      ctx.lineTo(lx + coneBotHalf, coneBottomY);
      ctx.lineTo(lx - coneBotHalf, coneBottomY);
      ctx.closePath();
      ctx.fillStyle = coneGrad;
      ctx.fill();

      // Soft radial glow around bulb & foreground chair highlight on diegetic hover
      const bulbRadius = Math.max(width, height) * (0.16 + smoothBoost * 0.06);
      const bulbGrad = ctx.createRadialGradient(lx, ly, 4, lx, ly, bulbRadius);
      bulbGrad.addColorStop(0, `rgba(245, 228, 190, ${(0.16 + smoothBoost * 0.14) * flicker})`);
      bulbGrad.addColorStop(0.45, `rgba(214, 186, 138, ${(0.05 + smoothBoost * 0.04) * flicker})`);
      bulbGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = bulbGrad;
      ctx.fillRect(0, 0, width, height);

      if (smoothBoost > 0.02) {
        // Subtle chair/table pool of light when hovering "Enter Room 14"
        const chairX = width * 0.46;
        const chairY = height * 0.67;
        const chairRad = width * 0.22;
        const chairGrad = ctx.createRadialGradient(chairX, chairY, 8, chairX, chairY, chairRad);
        chairGrad.addColorStop(0, `rgba(234, 216, 178, ${smoothBoost * 0.11 * flicker})`);
        chairGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = chairGrad;
        ctx.fillRect(0, 0, width, height);
      }
      ctx.restore();

      // 2. Rain shadow ripples drifting across wall & table edges
      if (rainOn && q !== 'low') {
        const streakCount = q === 'high' ? MAX_STREAKS : Math.floor(MAX_STREAKS * 0.55);
        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 0; i < streakCount; i++) {
          const s = streaks[i];
          s.y += s.speed;
          if (s.y - s.len > 1) {
            s.y = -0.05;
            s.x = 0.12 + Math.random() * 0.76;
          }
          const sx = s.x * width + Math.sin(t * 1.4 + i) * 3;
          const sy = s.y * height;
          const ey = sy + s.len * height;

          const grad = ctx.createLinearGradient(sx, sy, sx - 6, ey);
          grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
          grad.addColorStop(0.5, `rgba(7, 6, 6, ${s.alpha * (1.2 + smoothBoost * 0.4)})`);
          grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

          ctx.strokeStyle = grad;
          ctx.lineWidth = s.width;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx - 6, ey);
          ctx.stroke();
        }
        ctx.restore();
      }

      // 3. Dust motes illuminated inside the volumetric cone
      const moteCount = q === 'high' ? MAX_MOTES : q === 'medium' ? 38 : 16;
      ctx.save();
      for (let i = 0; i < moteCount; i++) {
        const m = motes[i];
        m.x += m.vx + Math.sin(t * 0.55 + m.phase) * 0.00004;
        m.y += m.vy;
        if (m.y < 0.05) {
          m.y = 0.95;
          m.x = 0.15 + Math.random() * 0.7;
        }
        if (m.x < 0.02) m.x = 0.98;
        if (m.x > 0.98) m.x = 0.02;

        const px = m.x * width;
        const py = m.y * height;

        // Only glow brightly when inside/near the lamp's light cone
        const distFromAxis = Math.abs(px - lx);
        const coneSpanAtY = py > ly ? coneTopHalf + ((py - ly) / (coneBottomY - ly)) * (coneBotHalf - coneTopHalf) : coneTopHalf;
        const inCone = py > ly * 0.85 ? Math.max(0, 1 - distFromAxis / (coneSpanAtY * 1.25)) : 0.1;

        const shimmer = 0.65 + 0.35 * Math.sin(t * 1.8 + m.phase);
        const alpha = m.alpha * inCone * shimmer * (0.75 + smoothBoost * 0.45);
        if (alpha > 0.015) {
          ctx.fillStyle = `rgba(234, 224, 200, ${alpha})`;
          ctx.beginPath();
          ctx.arc(px, py, m.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // 4. Deep room vignette (#070606 -> #000000 edges)
      const vig = ctx.createRadialGradient(
        width * 0.5,
        height * 0.45,
        width * (0.24 - roomTension * 0.04),
        width * 0.5,
        height * 0.5,
        width * 0.76
      );
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(0.7, `rgba(7, 6, 6, ${0.38 + roomTension * 0.16})`);
      vig.addColorStop(1, 'rgba(0, 0, 0, 0.84)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);

      // 5. Subtle cinema film grain
      if (grainOn) {
        frameCount++;
        if (frameCount % 4 === 0 && q !== 'low') {
          updateGrainTile();
        }
        ctx.save();
        ctx.globalAlpha = q === 'high' ? 0.55 : 0.35;
        const pat = ctx.createPattern(grainCanvas, 'repeat');
        if (pat) {
          ctx.fillStyle = pat;
          ctx.fillRect(0, 0, width, height);
        }
        ctx.restore();
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-10 h-full w-full"
      aria-hidden="true"
    />
  );
}
