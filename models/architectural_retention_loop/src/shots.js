// Inside Out: 2D Flat Architectural Explainer Engine (1080x1920)
// Follows the 9-Cut Viral Retention Loop, theme-dispatched vector kits, and upper safe zone anchoring
import { ctx, C, W, H, clamp, lerp, bigText } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
import { K } from './core/archKit.js';
import { BatteryKit } from './core/batteryKit.js';
import { UniversalKit } from './core/universalKit.js';

export function buildShots(script = {}) {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  const bp = script.blueprint || {};
  const theme = bp.visual_theme || (bp.cut1_badge && bp.cut1_badge.includes('BATTERY') ? 'battery' : 'mechanical');
  const BG1 = bp.bg_color || C.navy;
  const BG2 = bp.bg_color2 || '#0B1524';
  const ACC = bp.accent_color || C.cyan;

  function safeWord(word, lineIdx, defaultFraction = 0.45) {
    try {
      return Wd(word, lineIdx) - cut(lineIdx);
    } catch (e) {
      const dur = (Le(lineIdx) || 3.0) - (L(lineIdx) || 0);
      return Math.max(0.1, dur * defaultFraction);
    }
  }

  const DIAG_CX = 540, DIAG_CY = 760;

  // ── Cut 1: The Hook ──
  {
    const st = cut(0), tPoint1 = safeWord('eighty', 0, 0.4), tPoint2 = safeWord('forty', 0, 0.8);
    const badge = bp.cut1_badge || '[ARCHITECTURAL SYSTEM]';
    const tag1 = bp.cut1_tag1 || 'PRIMARY STAGE ACTIVE';
    const tag2 = bp.cut1_tag2 || 'HIDDEN LIMIT DETECTED';
    const metricStr = bp.cut1_metric || '100%';

    add({
      id: 'S01', at: st, cam: [DIAG_CX, DIAG_CY],
      draw(lt) {
        ctx.fillStyle = BG1; ctx.fillRect(0, 0, W, H);
        K.drawGrid(0.12, ACC);
        K.pill(badge, DIAG_CX, 280, 28, '#0E1A2B', ACC);

        if (theme === 'battery') {
          let pct = lt < tPoint1 ? lerp(0, 80, clamp(lt / (tPoint1 || 1))) : 80 + clamp((lt - tPoint1) / 2) * 3;
          BatteryKit.heroPhone(DIAG_CX, DIAG_CY, 0.95, pct, true, metricStr);
        } else {
          UniversalKit.hero(DIAG_CX, DIAG_CY, theme, lt, metricStr);
        }

        if (lt > 0.4) K.tag(tag1, DIAG_CX, 355, DIAG_CX, DIAG_CY - 250, 24, '#0E1A2B', ACC);
        if (lt > 1.2) K.tag(tag2, DIAG_CX, 1140, DIAG_CX, DIAG_CY + 250, 24, '#0E1A2B', C.yellow);
      }
    });
    cue(st, 'whoosh'); cue(st + 0.3, 'zip'); cue(st + tPoint1, 'tock');
  }

  // ── Cut 2: The Flawed Myth ──
  {
    const st = cut(1), tFlow = safeWord('water', 1, 0.35);
    const badge = bp.cut2_badge || '[THE FLAWED MYTH]';
    const sub = bp.cut2_sub || 'ASSUMPTION: SIMPLE LINEAR FLOW';

    add({
      id: 'S02', at: st, cam: [DIAG_CX, DIAG_CY],
      draw(lt) {
        ctx.fillStyle = BG2; ctx.fillRect(0, 0, W, H);
        K.drawGrid(0.10, ACC);
        K.pill(badge, DIAG_CX, 280, 28, BG1, C.white);
        if (theme === 'battery') {
          BatteryKit.linearSupplyMyth(DIAG_CX, DIAG_CY + 20, 0.95, clamp(lt / 3.6));
        } else {
          UniversalKit.myth(DIAG_CX, DIAG_CY, theme, lt);
        }
        K.pill(sub, DIAG_CX, 1140, 26, '#0E1A2B', ACC);
      }
    });
    cue(st, 'whoosh'); cue(st + tFlow, 'bubbles', { dur: 1.8 });
  }

  // ── Cut 3: The Failure Point ──
  {
    const st = cut(2), tHeat = safeWord('fail', 2, 0.42);
    const badge = bp.cut3_badge || '[CRITICAL FAILURE POINT]';
    const alert = bp.cut3_alert || 'SYSTEM OVERLOAD';
    const warning = bp.cut3_warning || 'DANGER: CATASTROPHIC BREAKDOWN';

    add({
      id: 'S03', at: st, cam: [DIAG_CX, DIAG_CY],
      draw(lt) {
        const isRed = lt > tHeat;
        ctx.fillStyle = isRed ? '#1E0B10' : '#0B1524'; ctx.fillRect(0, 0, W, H);
        K.drawGrid(isRed ? 0.22 : 0.10, isRed ? C.red : C.cyan);
        K.pill(badge, DIAG_CX, 280, 28, isRed ? '#3D0D14' : C.navy, C.red);

        if (theme === 'battery') {
          BatteryKit.anodeOverheatFailure(DIAG_CX, DIAG_CY, 0.95, isRed, lt);
        } else {
          UniversalKit.failure(DIAG_CX, DIAG_CY, theme, isRed, lt);
        }

        if (isRed) {
          bigText(alert, DIAG_CX, 760, 50, C.red);
          K.tag(warning, DIAG_CX, 1140, DIAG_CX, DIAG_CY + 180, 24, '#3D0D14', C.red);
        }
      }
    });
    cue(st, 'whoosh'); cue(st + tHeat, 'alarm', { dur: 1.8 }); cue(st + tHeat + 0.3, 'slam');
  }

  // ── Cut 4: The Architectural Secret ──
  {
    const st = cut(3), tSwitch = safeWord('inside', 3, 0.45);
    const badge = bp.cut4_badge || '[ARCHITECTURAL SCHEMATIC]';
    const mode1 = bp.cut4_mode1 || 'PRIMARY ARCHITECTURE';
    const mode2 = bp.cut4_mode2 || 'SECONDARY LOCK ACTIVE';

    add({
      id: 'S04', at: st, cam: [DIAG_CX, DIAG_CY],
      draw(lt) {
        ctx.fillStyle = C.blueprintNavy; ctx.fillRect(0, 0, W, H);
        K.drawGrid(0.18, C.cyan);
        K.pill(badge, DIAG_CX, 280, 26, C.navy, C.cyan);
        const isMode2 = lt > tSwitch;
        if (theme === 'battery') {
          BatteryKit.dualPhasePmicCutaway(DIAG_CX, DIAG_CY, 1.0, isMode2);
        } else {
          UniversalKit.secret(DIAG_CX, DIAG_CY, theme, isMode2, bp.cut4_chip, bp.cut4_label);
        }
        K.pill(isMode2 ? mode2 : mode1, DIAG_CX, 1140, 26, C.navy, isMode2 ? C.yellow : C.cyan);
      }
    });
    cue(st, 'whoosh'); cue(st + tSwitch, 'pop', { gain: 0.8 });
  }

  // ── Cut 5: Dynamics / Flow ──
  {
    const st = cut(4), tPoint = safeWord('force', 4, 0.4);
    const badge = bp.cut5_badge || '[DYNAMICS: HIGH-VELOCITY FLUX]';
    const metricStr = bp.cut5_metric || 'PEAK FLOW ACTIVE';

    add({
      id: 'S05', at: st, cam: [DIAG_CX, DIAG_CY],
      draw(lt) {
        ctx.fillStyle = '#0A1422'; ctx.fillRect(0, 0, W, H);
        K.drawGrid(0.14, C.cyan);
        K.pill(badge, DIAG_CX, 280, 28, C.navy, C.cyan);
        if (theme === 'battery') {
          BatteryKit.constantCurrentFlux(DIAG_CX, DIAG_CY, 1.0, lt);
        } else {
          UniversalKit.dynamics(DIAG_CX, DIAG_CY, theme, lt);
        }
        K.pill(metricStr, DIAG_CX, 1140, 28, C.navy, C.cyan);
      }
    });
    cue(st, 'whoosh'); cue(st + tPoint, 'laser');
  }

  // ── Cut 6: Self-Balancing Loop ──
  {
    const st = cut(5), tStep = safeWord('loop', 5, 0.45);
    const badge = bp.cut6_badge || '[CLOSED-LOOP GOVERNOR]';
    const tag1 = bp.cut6_tag || 'AUTO-STABILIZATION ACTIVE';

    add({
      id: 'S06', at: st, cam: [DIAG_CX, DIAG_CY],
      draw(lt) {
        ctx.fillStyle = '#081220'; ctx.fillRect(0, 0, W, H);
        K.drawGrid(0.16, C.cyan);
        K.pill(badge, DIAG_CX, 280, 26, C.navy, C.yellow);
        const stepped = lt > tStep;
        if (theme === 'battery') {
          BatteryKit.feedbackGovernorGauge(DIAG_CX, DIAG_CY, 1.0, stepped);
        } else {
          UniversalKit.governor(DIAG_CX, DIAG_CY, theme, stepped, lt);
        }
        K.pill(tag1, DIAG_CX, 1140, 24, C.navy, stepped ? C.yellow : C.cyan);
      }
    });
    cue(st, 'whoosh'); cue(st + tStep, 'tock');
  }

  // ── Cut 7: Engine X-Ray / Telemetry ──
  {
    const st = cut(6), tSixty = safeWord('every', 6, 0.45);
    const badge = bp.cut7_badge || '[HIGH-FREQUENCY SENSING GRID]';
    const freqStr = bp.cut7_freq || 'REAL-TIME TELEMETRY';
    const tempStr = bp.cut7_temp || 'SYSTEM STATUS [NOMINAL]';

    add({
      id: 'S07', at: st, cam: [DIAG_CX, DIAG_CY],
      draw(lt) {
        ctx.fillStyle = '#060E1A'; ctx.fillRect(0, 0, W, H);
        K.drawGrid(0.20, C.cyan);
        K.pill(badge, DIAG_CX, 280, 26, C.navy, C.cyan);
        if (theme === 'battery') {
          BatteryKit.microControllerTelemetry(DIAG_CX, DIAG_CY, 1.0, lt);
        } else {
          UniversalKit.telemetry(DIAG_CX, DIAG_CY, theme, lt);
        }
        K.pill(freqStr, DIAG_CX, 1080, 24, C.navy, C.cyan);
        K.pill(tempStr, DIAG_CX, 1150, 22, C.navy, C.white);
      }
    });
    cue(st, 'whoosh'); cue(st + tSixty, 'pop');
  }

  // ── Cut 8: Core Efficiency Metric ──
  {
    const st = cut(7), tCycles = safeWord('percent', 7, 0.45);
    const badge = bp.cut8_badge || '[CORE EFFICIENCY METRIC]';
    const metricStr = bp.cut8_metric || '99%';
    const labelStr = bp.cut8_label || 'PERFORMANCE GAIN';
    const lifespanStr = bp.cut8_lifespan || 'PEAK RELIABILITY ACHIEVED';

    add({
      id: 'S08', at: st, cam: [DIAG_CX, DIAG_CY],
      draw(lt) {
        ctx.fillStyle = '#06111E'; ctx.fillRect(0, 0, W, H);
        K.drawGrid(0.14, C.cyan);
        K.pill(badge, DIAG_CX, 280, 28, C.navy, C.cyan);
        if (theme === 'battery') {
          BatteryKit.coreEfficiencyMetricBadge(DIAG_CX, DIAG_CY, 1.0, metricStr, labelStr);
        } else {
          UniversalKit.efficiency(DIAG_CX, DIAG_CY, metricStr, labelStr, lt);
        }
        K.pill(lifespanStr, DIAG_CX, 1140, 26, C.navy, C.green);
      }
    });
    cue(st, 'whoosh'); cue(st + tCycles, 'ding');
  }

  // ── Cut 9: Loop Outro ──
  {
    const st = cut(8), tFire = safeWord('not', 8, 0.45);
    const badge = bp.cut9_badge || '[SYSTEM VERDICT]';
    const tag1 = bp.cut9_tag1 || 'PRECISION ENGINEERING';
    const tag2 = bp.cut9_tag2 || 'BUILT FOR EXTREME LIMITS';

    add({
      id: 'S09', at: st, cam: [DIAG_CX, DIAG_CY],
      draw(lt) {
        ctx.fillStyle = '#050D18'; ctx.fillRect(0, 0, W, H);
        K.drawGrid(0.16, C.cyan);
        K.pill(badge, DIAG_CX, 280, 26, C.navy, C.green);
        if (theme === 'battery') {
          BatteryKit.protectiveShieldVerdict(DIAG_CX, DIAG_CY, 0.95, lt, bp.cut1_metric || '80%');
        } else {
          UniversalKit.verdict(DIAG_CX, DIAG_CY, lt, bp.cut1_metric || '100%');
        }
        K.pill(tag1, DIAG_CX, 1080, 24, C.navy, C.green);
        K.pill(tag2, DIAG_CX, 1150, 22, C.navy, C.white);
      }
    });
    cue(st, 'whoosh'); cue(st + tFire, 'thud');
  }

  return { shots: S, cues: CUES };
}
