// Multi-Theme 2D Flat Architectural Explainer Vector Kit (universalKit.js)
// Renders distinct technical schematics, animations, and cutaways per visual_theme
import { ctx, C, TAU, clamp, lerp, rr, circle, line, bigText } from './lib.js';
import { K } from './archKit.js';

function drawGear(cx, cy, r, teeth, rot, fill, stroke) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < teeth * 2; i++) {
    const a = (i * Math.PI) / teeth;
    const rad = i % 2 === 0 ? r : r * 0.78;
    const x = Math.cos(a) * rad, y = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = stroke;
  ctx.stroke();
  circle(0, 0, r * 0.34, '#0E1A2B', stroke, 4);
  ctx.restore();
}

export const UniversalKit = {
  /** Cut 1: Hero Architecture Overview tailored by theme */
  hero(cx, cy, theme, lt, metricStr = '100%') {
    K.blueprintFrame(cx, cy, 820, 620, 32, '#101D30', C.cyan);
    ctx.save();
    ctx.translate(cx, cy);
    const pulse = 0.5 + 0.5 * Math.sin(lt * 3.5);

    if (theme === 'waves') {
      // Concentric emitter + live dual waveforms
      for (let i = 1; i <= 4; i++) {
        const rad = 60 + i * 52 + pulse * 12;
        ctx.beginPath();
        ctx.arc(0, -30, rad, -Math.PI * 0.85, -Math.PI * 0.15);
        ctx.strokeStyle = i % 2 === 0 ? C.yellow : C.cyan;
        ctx.lineWidth = 6;
        ctx.stroke();
      }
      circle(0, -30, 36, C.cyan, C.white, 4);
      // Carrier sine wave
      ctx.beginPath();
      for (let x = -320; x <= 320; x += 8) {
        const y = 120 + Math.sin(x * 0.03 + lt * 6) * 45;
        if (x === -320) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = C.cyan; ctx.lineWidth = 5; ctx.stroke();
      bigText(metricStr, 0, -30, 56, C.white);
    } else if (theme === 'fluid') {
      // Venturi chamber + animated streamlines
      ctx.strokeStyle = C.cyan; ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(-340, -140); ctx.quadraticCurveTo(0, -50, 340, -140);
      ctx.moveTo(-340, 140); ctx.quadraticCurveTo(0, 50, 340, 140);
      ctx.stroke();
      for (let r = -2; r <= 2; r++) {
        ctx.beginPath();
        for (let x = -320; x <= 320; x += 12) {
          const squeeze = 1 - 0.55 * Math.exp(-(x * x) / 28000);
          const y = r * 42 * squeeze + Math.sin(x * 0.04 - lt * 7 + r) * 5;
          if (x === -320) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = r === 0 ? C.yellow : C.cyanLight;
        ctx.lineWidth = 4; ctx.stroke();
      }
      bigText(metricStr, 0, -170, 62, C.yellow);
    } else if (theme === 'optics') {
      // Optical prism / lens ray dispersion
      ctx.beginPath();
      ctx.moveTo(-120, 140); ctx.lineTo(0, -130); ctx.lineTo(120, 140); ctx.closePath();
      ctx.fillStyle = '#172A45'; ctx.fill();
      ctx.strokeStyle = C.cyan; ctx.lineWidth = 6; ctx.stroke();
      line([[-360, -10], [-65, -10]], C.white, 8);
      const colors = [C.red, C.yellow, C.green, C.cyan];
      for (let i = 0; i < 4; i++) {
        const dy = (i - 1.5) * 45;
        line([[65, -10], [360, dy * 1.6]], colors[i], 6);
      }
      bigText(metricStr, 0, -195, 58, C.yellow);
    } else if (theme === 'orbital') {
      // Planet curvature + satellite ring + target lock
      circle(0, 110, 160, '#0B2447', C.cyan, 5);
      const ang = lt * 0.9;
      const sx = Math.cos(ang) * 250, sy = -70 + Math.sin(ang) * 70;
      ctx.strokeStyle = 'rgba(56,189,248,0.35)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.ellipse(0, -70, 250, 70, 0, 0, TAU); ctx.stroke();
      line([[sx, sy], [0, 30]], C.yellow, 4, [8, 6]);
      rr(sx - 26, sy - 16, 52, 32, 6); ctx.fillStyle = C.yellow; ctx.fill();
      circle(0, 30, 12, C.green, C.white, 3);
      bigText(metricStr, 0, 100, 62, C.white);
    } else if (theme === 'thermal') {
      // Dual thermal chamber gradient + heat arrows
      rr(-320, -170, 280, 340, 20); ctx.fillStyle = '#3B0D16'; ctx.fill(); ctx.strokeStyle = C.red; ctx.lineWidth = 5; ctx.stroke();
      rr(40, -170, 280, 340, 20); ctx.fillStyle = '#0B2B40'; ctx.fill(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 5; ctx.stroke();
      for (let y = -100; y <= 100; y += 50) {
        const shift = ((lt * 120) % 80) - 40;
        line([[-60 + shift, y], [60 + shift, y]], C.yellow, 6);
      }
      bigText(metricStr, 0, -210, 60, C.yellow);
    } else if (theme === 'circuit') {
      // Silicon die + animated bus traces
      for (let i = -3; i <= 3; i++) {
        line([[-330, i * 48], [330, i * 48]], '#1E3A5F', 6);
        const px = ((lt * 260 + i * 90) % 640) - 320;
        circle(px, i * 48, 7, C.cyan);
      }
      rr(-140, -140, 280, 280, 24); ctx.fillStyle = '#14233C'; ctx.fill(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 6; ctx.stroke();
      bigText(metricStr, 0, 0, 64, C.yellow);
    } else {
      // Mechanical / Structural: meshed dual precision gears + load piston
      drawGear(-125, 0, 120, 12, lt * 1.1, '#1E3A5F', C.cyan);
      drawGear(115, 0, 100, 10, -lt * 1.32 + 0.2, '#2B2240', C.yellow);
      bigText(metricStr, 0, -200, 62, C.white);
    }
    ctx.restore();
  },

  /** Cut 2: Flawed Myth (Naive linear bar / assumption) */
  myth(cx, cy, theme, lt) {
    K.blueprintFrame(cx, cy, 800, 560, 28, '#0E192A', C.white);
    ctx.save();
    ctx.translate(cx, cy);
    const fill = clamp(lt / 3.0);
    rr(-300, -55, 600, 110, 18);
    ctx.strokeStyle = C.white; ctx.lineWidth = 5; ctx.stroke();
    rr(-290, -45, 580 * fill, 90, 12);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.55)'; ctx.fill();
    line([[-260, 130], [260, 130]], C.cyan, 4, [10, 8]);
    bigText('?', 0, -145, 96, C.yellow);
    ctx.restore();
  },

  /** Cut 3: Failure Point (Overload stress + Red Hazard X) */
  failure(cx, cy, theme, isRed, lt) {
    K.blueprintFrame(cx, cy, 820, 600, 28, isRed ? '#2A0B12' : '#0E192A', isRed ? C.red : C.cyan);
    ctx.save();
    ctx.translate(cx, cy);
    const shake = isRed ? Math.sin(lt * 40) * 8 : 0;
    ctx.translate(shake, 0);

    // Cracked stress lines
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6 + 0.3;
      line([[0, 0], [Math.cos(a) * 230, Math.sin(a) * 180]], isRed ? C.red : C.cyan, 5);
    }
    circle(0, 0, 110, isRed ? '#4A1019' : '#14233C', isRed ? C.red : C.cyan, 6);
    if (isRed) {
      K.redX(0, 0, 1.05, 0.9);
    } else {
      K.warning(0, -10, 1.0);
    }
    ctx.restore();
  },

  /** Cut 4: Architectural Secret (Dual-mode schematic cutaway) */
  secret(cx, cy, theme, isMode2, chipLabel, sysLabel) {
    K.blueprintFrame(cx, cy, 820, 600, 28, '#0B1728', C.cyan);
    ctx.save();
    ctx.translate(cx, cy);
    // Internal cutaway chamber
    rr(-320, -180, 640, 360, 22);
    ctx.fillStyle = '#07111F'; ctx.fill();
    ctx.strokeStyle = isMode2 ? C.yellow : C.cyan; ctx.lineWidth = 4; ctx.stroke();

    // Active core module
    rr(-160, -110, 320, 220, 18);
    ctx.fillStyle = isMode2 ? '#2B2410' : '#102A43'; ctx.fill();
    ctx.strokeStyle = isMode2 ? C.yellow : C.cyan; ctx.lineWidth = 5; ctx.stroke();

    // Pins / conduits
    for (let i = -2; i <= 2; i++) {
      line([[-310, i * 40], [-160, i * 40]], isMode2 ? C.yellow : C.cyan, 5);
      line([[160, i * 40], [310, i * 40]], isMode2 ? C.yellow : C.cyan, 5);
    }
    bigText(chipLabel || 'CORE ENGINE', 0, -22, 34, C.white);
    bigText(sysLabel || 'ACTIVE CUTAWAY', 0, 34, 24, isMode2 ? C.yellow : C.cyan);
    ctx.restore();
  },

  /** Cut 5: Flow / Dynamics (High-velocity particles / vectors) */
  dynamics(cx, cy, theme, lt) {
    K.blueprintFrame(cx, cy, 820, 600, 28, '#091423', C.cyan);
    ctx.save();
    ctx.translate(cx, cy);
    for (let lane = -2; lane <= 2; lane++) {
      const y = lane * 80;
      line([[-330, y], [330, y]], '#1E3A5F', 8);
      for (let p = 0; p < 5; p++) {
        const px = (((lt * 420 + p * 140 + Math.abs(lane) * 40) % 660) - 330);
        circle(px, y, 10, lane === 0 ? C.yellow : C.cyan);
      }
    }
    ctx.restore();
  },

  /** Cut 6: Closed-Loop Feedback Governor */
  governor(cx, cy, theme, stepped, lt) {
    K.blueprintFrame(cx, cy, 820, 600, 28, '#081220', stepped ? C.yellow : C.cyan);
    ctx.save();
    ctx.translate(cx, cy);
    // Dial arc
    ctx.beginPath();
    ctx.arc(0, 60, 210, Math.PI, 0);
    ctx.strokeStyle = '#1E3A5F'; ctx.lineWidth = 28; ctx.stroke();

    const sweep = stepped ? Math.PI * 0.72 : Math.PI * 0.38;
    ctx.beginPath();
    ctx.arc(0, 60, 210, Math.PI, Math.PI + sweep);
    ctx.strokeStyle = stepped ? C.green : C.yellow; ctx.lineWidth = 28; ctx.stroke();

    // Needle
    const ang = Math.PI + sweep + Math.sin(lt * 4) * 0.04;
    line([[0, 60], [Math.cos(ang) * 185, 60 + Math.sin(ang) * 185]], C.white, 8);
    circle(0, 60, 22, C.white, C.ink, 5);
    bigText(stepped ? 'BALANCED' : 'SAMPLING', 0, -50, 42, stepped ? C.green : C.yellow);
    ctx.restore();
  },

  /** Cut 7: High-Frequency Sensor / Telemetry Radar */
  telemetry(cx, cy, theme, lt) {
    K.blueprintFrame(cx, cy, 820, 600, 28, '#060E1A', C.cyan);
    ctx.save();
    ctx.translate(cx, cy);
    for (let r = 70; r <= 230; r += 55) {
      ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU);
      ctx.strokeStyle = 'rgba(56,189,248,0.35)'; ctx.lineWidth = 3; ctx.stroke();
    }
    line([[-240, 0], [240, 0]], 'rgba(56,189,248,0.25)', 2);
    line([[0, -240], [0, 240]], 'rgba(56,189,248,0.25)', 2);

    // Rotating radar sweep
    const ang = lt * 2.6;
    line([[0, 0], [Math.cos(ang) * 230, Math.sin(ang) * 230]], C.green, 5);
    circle(Math.cos(ang - 0.5) * 140, Math.sin(ang - 0.5) * 140, 10, C.yellow);
    circle(Math.cos(ang + 1.2) * 180, Math.sin(ang + 1.2) * 180, 8, C.cyan);
    ctx.restore();
  },

  /** Cut 8: Core Efficiency Metric Gauge */
  efficiency(cx, cy, metricStr = '99%', labelStr = 'EFFICIENCY', lt = 0) {
    K.blueprintFrame(cx, cy, 820, 600, 28, '#06111E', C.green);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.beginPath(); ctx.arc(0, 0, 200, 0, TAU);
    ctx.strokeStyle = '#1E293B'; ctx.lineWidth = 26; ctx.stroke();

    const pct = clamp(0.4 + lt * 0.4, 0, 0.92);
    ctx.beginPath(); ctx.arc(0, 0, 200, -Math.PI / 2, -Math.PI / 2 + TAU * pct);
    ctx.strokeStyle = C.green; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.stroke();

    bigText(metricStr, 0, -18, 72, C.white);
    bigText(labelStr, 0, 56, 26, C.green);
    ctx.restore();
  },

  /** Cut 9: System Verdict / Protective Shield */
  verdict(cx, cy, lt, metricStr = '100%') {
    K.blueprintFrame(cx, cy, 820, 600, 28, '#050D18', C.green);
    ctx.save();
    ctx.translate(cx, cy);
    const s = 1 + 0.04 * Math.sin(lt * 4);
    ctx.scale(s, s);
    ctx.beginPath();
    ctx.moveTo(0, -190);
    ctx.lineTo(160, -120);
    ctx.lineTo(140, 60);
    ctx.quadraticCurveTo(0, 195, 0, 200);
    ctx.quadraticCurveTo(0, 195, -140, 60);
    ctx.lineTo(-160, -120);
    ctx.closePath();
    ctx.fillStyle = '#0D2F27'; ctx.fill();
    ctx.strokeStyle = C.green; ctx.lineWidth = 8; ctx.stroke();
    bigText(metricStr, 0, -10, 68, C.white);
    bigText('VERIFIED', 0, 65, 28, C.green);
    ctx.restore();
  }
};
