/**
 * 🎨 Lumina Chalkboard Engine
 * 
 * Provides high-fidelity 2D chalkboard rendering for Three.js:
 * - Authentic green slate texture with chalk dust gradient & eraser wipes
 * - Layered chalk canvas so sponge eraser removes chalk cleanly to slate (zero grey smudges)
 * - Word-wrapped left column (never collides with right-side diagrams)
 * - Specialized STEM & CS diagrams: Parabolas, Linear Systems, Code Execution, Concept Maps,
 *   Pointer Memory, Neural Nets, Linked Lists, Stacks/Queues, Hash Tables, Circuits, Trees
 */

let offscreenChalkCanvas = null;

function getChalkLayer(W, H) {
  if (typeof document === 'undefined') return null;
  if (!offscreenChalkCanvas) {
    offscreenChalkCanvas = document.createElement('canvas');
  }
  if (offscreenChalkCanvas.width !== W) offscreenChalkCanvas.width = W;
  if (offscreenChalkCanvas.height !== H) offscreenChalkCanvas.height = H;
  return offscreenChalkCanvas;
}

function wrapTextLines(ctx, text, maxWidth, maxLines = 4) {
  const words = String(text || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      if (ctx.measureText(word).width > maxWidth) {
        // Hard-break unusually long tokens (like formulas/URLs)
        let chunk = '';
        for (const ch of word) {
          if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
            lines.push(chunk);
            chunk = ch;
          } else {
            chunk += ch;
          }
        }
        current = chunk;
      } else {
        current = word;
      }
      if (lines.length >= maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length + 3) {
    const last = lines[maxLines - 1];
    lines[maxLines - 1] = last.length > 3 ? `${last.slice(0, Math.max(1, last.length - 3))}...` : last;
  }
  return lines;
}

/**
 * Render the full chalkboard canvas
 * @param {HTMLCanvasElement} canvas
 * @param {Object} lecturePlan - Output from LuminaKnowledgeEngine
 * @param {number} progressiveStage - 0 (blank slate) to 5 (full lecture with diagram)
 * @param {Array} studentStrokes - Array of freehand user drawing strokes
 * @param {Object} sliderParams - { a: number, b: number, c: number }
 */
export function renderChalkboardToCanvas(
  canvas,
  lecturePlan,
  progressiveStage = 5,
  studentStrokes = [],
  sliderParams = { a: 1, b: -2, c: -3 }
) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const W = canvas.width;
  const H = canvas.height;

  // ── 1. BASE DARK GREEN SLATE BLACKBOARD (ALWAYS IMMUTABLE BACKGROUND) ──
  ctx.fillStyle = '#173a2b';
  ctx.fillRect(0, 0, W, H);

  // Realistic chalk dust gradient
  const grad = ctx.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, W * 0.55);
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.08)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0.28)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Subtle realistic slate wipe texture
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.025)';
  ctx.lineWidth = 22;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(60, 90 + i * 105);
    ctx.bezierCurveTo(400, 60 + i * 105, 800, 120 + i * 105, W - 60, 80 + i * 105);
    ctx.stroke();
  }

  // Paint all chalk & diagrams on an isolated transparent layer so sponge eraser
  // uses destination-out cleanly without ever painting grey blobs over the slate
  const chalkCanvas = getChalkLayer(W, H);
  const chalkCtx = chalkCanvas ? chalkCanvas.getContext('2d') : ctx;
  if (chalkCanvas) {
    chalkCtx.clearRect(0, 0, W, H);
    chalkCtx.globalCompositeOperation = 'source-over';
  }

  if (progressiveStage > 0 && lecturePlan) {
    const LEFT_X = 65;
    const LEFT_MAX_W = 635; // Guarantees a clean 40px gutter before diagram at X=740

    // ── 2. STAGE 1: TITLE & SUBJECT PILL ──
    if (progressiveStage >= 1) {
      const subjText = (lecturePlan.subject || 'STEM').toUpperCase();
      chalkCtx.font = 'bold 13px "Courier New", monospace';
      const pillW = Math.max(100, Math.min(260, chalkCtx.measureText(subjText).width + 28));

      chalkCtx.fillStyle = 'rgba(192, 132, 252, 0.25)';
      chalkCtx.strokeStyle = '#c084fc';
      chalkCtx.lineWidth = 1.5;
      chalkCtx.beginPath();
      chalkCtx.roundRect(60, 36, pillW, 32, [8]);
      chalkCtx.fill();
      chalkCtx.stroke();

      chalkCtx.fillStyle = '#e9d5ff';
      chalkCtx.fillText(subjText.slice(0, 26), 74, 57);

      // Main Lecture Title positioned dynamically after pill, fitted safely inside remaining header
      chalkCtx.fillStyle = '#fef08a';
      chalkCtx.font = 'italic 30px "Times New Roman", Georgia, serif';
      const titleStartX = 60 + pillW + 20;
      const titleMaxW = W - 60 - titleStartX;
      let displayTitle = lecturePlan.title || 'Lumina Concept';
      while (displayTitle.length > 10 && chalkCtx.measureText(displayTitle).width > titleMaxW) {
        displayTitle = `${displayTitle.slice(0, -4)}...`;
      }
      chalkCtx.fillText(displayTitle, titleStartX, 61);

      // Decorative chalk underline under title
      chalkCtx.strokeStyle = 'rgba(254, 240, 138, 0.4)';
      chalkCtx.lineWidth = 2;
      chalkCtx.beginPath();
      chalkCtx.moveTo(60, 84);
      chalkCtx.lineTo(W - 60, 84);
      chalkCtx.stroke();
    }

    let cursorY = 126;

    // ── 3. STAGE 2: PRIMARY FORMULA / AXIOM (AUTO-SCALED & WRAPPED INSIDE LEFT COLUMN) ──
    if (progressiveStage >= 2 && lecturePlan.primaryFormula) {
      const formula = String(lecturePlan.primaryFormula).trim();
      let fontSize = 28;
      chalkCtx.font = `bold ${fontSize}px "Courier New", monospace`;
      if (chalkCtx.measureText(formula).width > LEFT_MAX_W) {
        fontSize = 22;
        chalkCtx.font = `bold ${fontSize}px "Courier New", monospace`;
      }
      if (chalkCtx.measureText(formula).width > LEFT_MAX_W) {
        fontSize = 19;
        chalkCtx.font = `bold ${fontSize}px "Courier New", monospace`;
      }

      const formulaLines = wrapTextLines(chalkCtx, formula, LEFT_MAX_W, 2);
      chalkCtx.fillStyle = '#f8fafc';
      chalkCtx.shadowColor = 'rgba(255, 255, 255, 0.35)';
      chalkCtx.shadowBlur = 6;
      formulaLines.forEach((line) => {
        chalkCtx.fillText(line, LEFT_X, cursorY);
        cursorY += fontSize + 8;
      });
      chalkCtx.shadowBlur = 0;
      cursorY += 14;
    } else {
      cursorY = 175;
    }

    // ── 4. STAGE 3: STEP-BY-STEP DERIVATION (WORD-WRAPPED WITHIN LEFT COLUMN) ──
    if (progressiveStage >= 3 && Array.isArray(lecturePlan.steps) && lecturePlan.steps.length > 0) {
      chalkCtx.font = '18px "Courier New", monospace';
      const maxStepsY = 395;

      lecturePlan.steps.slice(0, 4).forEach((step) => {
        if (cursorY >= maxStepsY) return;
        const stepLines = wrapTextLines(chalkCtx, step, LEFT_MAX_W, 3);
        chalkCtx.fillStyle = '#a7f3d0';
        stepLines.forEach((line, lIdx) => {
          if (cursorY < maxStepsY) {
            chalkCtx.fillStyle = lIdx === 0 ? '#6ee7b7' : '#a7f3d0';
            chalkCtx.fillText(lIdx === 0 ? line : `   ${line}`, LEFT_X, cursorY);
            cursorY += 24;
          }
        });
        cursorY += 10;
      });
    }

    // ── 5. STAGE 4: BOXED CONCLUSION / FORMULA BOX ──
    if (progressiveStage >= 4 && lecturePlan.boxedConclusion) {
      const boxY = Math.min(458, Math.max(408, cursorY + 10));
      const boxW = LEFT_MAX_W;
      const boxH = Math.min(118, H - boxY - 26);

      chalkCtx.fillStyle = 'rgba(15, 23, 42, 0.25)';
      chalkCtx.fillRect(LEFT_X, boxY, boxW, boxH);
      chalkCtx.strokeStyle = '#38bdf8';
      chalkCtx.lineWidth = 2.5;
      chalkCtx.strokeRect(LEFT_X, boxY, boxW, boxH);

      chalkCtx.fillStyle = '#38bdf8';
      chalkCtx.font = 'bold 15px "Courier New", monospace';
      chalkCtx.fillText('✦ KEY TAKEAWAY / CONCLUSION:', LEFT_X + 18, boxY + 28);

      chalkCtx.fillStyle = '#f8fafc';
      chalkCtx.font = 'bold 19px "Courier New", monospace';
      const concLines = wrapTextLines(chalkCtx, lecturePlan.boxedConclusion, boxW - 36, 2);
      concLines.forEach((line, i) => {
        chalkCtx.fillText(line, LEFT_X + 18, boxY + 58 + i * 26);
      });
    }

    // ── 6. STAGE 5: DYNAMIC PARAMETRIC DIAGRAM (RIGHT HALF OF BOARD) ──
    if (progressiveStage >= 5) {
      renderDiagram(chalkCtx, lecturePlan, sliderParams);
    }
  }

  // ── 7. STUDENT INTERACTIVE CHALK & SPONGE ERASER LAYER ──
  renderStudentStrokes(chalkCtx, studentStrokes);

  // Composite chalk layer onto green slate background
  if (chalkCanvas && chalkCanvas !== ctx) {
    ctx.drawImage(chalkCanvas, 0, 0);
  }
}

/**
 * Render specialized diagrams on the right side of the chalkboard (X: 740 to 1160)
 */
function renderDiagram(ctx, lecturePlan, sliderParams) {
  const diagType = lecturePlan.diagramType;
  const startX = 740;
  const endX = 1150;
  const midX = (startX + endX) / 2;
  const midY = 320;

  if (diagType === 'parabola' || lecturePlan.id === 'quadratic') {
    // ── DYNAMIC PARAMETRIC PARABOLA PLOT (WITH A, B, C SLIDERS) ──
    const a = sliderParams?.a ?? 1.0;
    const b = sliderParams?.b ?? -2.0;
    const c = sliderParams?.c ?? -3.0;

    // 1. Cartesian Grid & Axes
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 4]);

    // X Axis
    ctx.beginPath();
    ctx.moveTo(startX, midY);
    ctx.lineTo(endX, midY);
    ctx.stroke();

    // Y Axis
    ctx.beginPath();
    ctx.moveTo(midX, 100);
    ctx.lineTo(midX, 520);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText('x', endX + 8, midY + 5);
    ctx.fillText('y', midX - 8, 90);

    // Discriminant Calculation: Δ = b² - 4ac
    const delta = b * b - 4 * a * c;
    const vertexX = -b / (2 * (a || 0.001));
    const vertexY = a * vertexX * vertexX + b * vertexX + c;

    // Header label for the live equation
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 20px "Courier New", monospace';
    const signB = b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`;
    const signC = c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`;
    ctx.fillText(`y = ${a}x² ${signB}x ${signC}`, startX + 20, 125);

    // Live Discriminant badge on chalkboard
    ctx.font = 'bold 16px "Courier New", monospace';
    if (delta > 0) {
      ctx.fillStyle = '#34d399';
      ctx.fillText(`Δ = ${delta.toFixed(1)} > 0  (2 Real Roots)`, startX + 20, 155);
    } else if (Math.abs(delta) < 0.05) {
      ctx.fillStyle = '#facc15';
      ctx.fillText(`Δ = 0.0  (1 Repeated Root)`, startX + 20, 155);
    } else {
      ctx.fillStyle = '#f87171';
      ctx.fillText(`Δ = ${delta.toFixed(1)} < 0  (Complex Roots)`, startX + 20, 155);
    }

    // Plot Parabola: x from -4 to +4 (scaled to board coordinates)
    const scaleX = 35; // 35 pixels per unit
    const scaleY = 18; // 18 pixels per unit

    ctx.strokeStyle = delta > 0 ? '#38bdf8' : (Math.abs(delta) < 0.05 ? '#facc15' : '#f43f5e');
    ctx.lineWidth = 3.5;
    ctx.shadowColor = ctx.strokeStyle;
    ctx.shadowBlur = 8;
    ctx.beginPath();

    let started = false;
    for (let u = -4.5; u <= 4.5; u += 0.2) {
      const px = midX + u * scaleX;
      const py = midY - (a * u * u + b * u + c) * scaleY;

      if (py >= 90 && py <= 530) {
        if (!started) {
          ctx.moveTo(px, py);
          started = true;
        } else {
          ctx.lineTo(px, py);
        }
      }
    }
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Highlight Real Roots on x-axis (if Δ >= 0)
    if (delta >= 0 && a !== 0) {
      const r1 = (-b + Math.sqrt(delta)) / (2 * a);
      const r2 = (-b - Math.sqrt(delta)) / (2 * a);

      [r1, r2].forEach(r => {
        const rootPixelX = midX + r * scaleX;
        if (rootPixelX >= startX && rootPixelX <= endX) {
          ctx.fillStyle = '#c084fc';
          ctx.beginPath();
          ctx.arc(rootPixelX, midY, 6, 0, Math.PI * 2);
          ctx.fill();

          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.font = '12px "Courier New", monospace';
          ctx.fillStyle = '#e9d5ff';
          ctx.fillText(`x=${r.toFixed(1)}`, rootPixelX - 18, midY + 22);
        }
      });
    }

    // Highlight Vertex
    const vPixX = midX + vertexX * scaleX;
    const vPixY = midY - vertexY * scaleY;
    if (vPixX >= startX && vPixX <= endX && vPixY >= 90 && vPixY <= 530) {
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(vPixX, vPixY, 5, 0, Math.PI * 2);
      ctx.fill();
    }

  } else if (diagType === 'linear_system') {
    // ── SYSTEM OF LINEAR EQUATIONS (TWO INTERSECTING LINES) ──
    const data = lecturePlan.diagramData || {};
    const v1 = data.v1 || 'x';
    const v2 = data.v2 || 'y';
    const a1 = data.a1 ?? 1;
    const b1 = data.b1 ?? 1;
    const c1 = data.c1 ?? 4;
    const a2 = data.a2 ?? 1;
    const b2 = data.b2 ?? 2;
    const c2 = data.c2 ?? 8;
    const val1 = data.val1 ?? 0;
    const val2 = data.val2 ?? 4;

    const maxVal = Math.max(Math.abs(val1), Math.abs(val2), 5);
    const scale = Math.min(32, 130 / (maxVal * 0.8 + 1));
    const originX = midX - (val1 !== 0 ? Math.sign(val1) * 35 : 0);
    const originY = midY + (val2 > 0 ? 60 : -40);

    const toPixX = (x) => originX + x * scale;
    const toPixY = (y) => originY - y * scale;

    // 1. Cartesian Grid & Axes
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 4]);

    // X Axis (v1)
    ctx.beginPath();
    ctx.moveTo(startX, originY);
    ctx.lineTo(endX, originY);
    ctx.stroke();

    // Y Axis (v2)
    ctx.beginPath();
    ctx.moveTo(originX, 100);
    ctx.lineTo(originX, 520);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(v1, endX - 10, originY + 22);
    ctx.fillText(v2, originX + 12, 115);

    // Title Badge
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.fillText('System of Linear Equations', startX + 20, 125);
    ctx.fillStyle = '#34d399';
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText(`Intersection: (${val1}, ${val2})`, startX + 20, 150);

    // Plot Line 1: a1·v1 + b1·v2 = c1  ⟹  v2 = (c1 - a1·v1) / b1
    ctx.lineWidth = 3.0;
    ctx.strokeStyle = '#38bdf8';
    ctx.beginPath();
    let started1 = false;
    for (let u = -10; u <= 10; u += 0.5) {
      const px = toPixX(u);
      let py = 0;
      if (Math.abs(b1) > 1e-6) {
        const yVal = (c1 - a1 * u) / b1;
        py = toPixY(yVal);
      } else {
        // Vertical line
        py = toPixY(u);
      }
      if (py >= 95 && py <= 525 && px >= startX && px <= endX) {
        if (!started1) { ctx.moveTo(px, py); started1 = true; }
        else { ctx.lineTo(px, py); }
      }
    }
    ctx.stroke();

    // Plot Line 2: a2·v1 + b2·v2 = c2  ⟹  v2 = (c2 - a2·v1) / b2
    ctx.strokeStyle = '#f59e0b';
    ctx.beginPath();
    let started2 = false;
    for (let u = -10; u <= 10; u += 0.5) {
      const px = toPixX(u);
      let py = 0;
      if (Math.abs(b2) > 1e-6) {
        const yVal = (c2 - a2 * u) / b2;
        py = toPixY(yVal);
      } else {
        py = toPixY(u);
      }
      if (py >= 95 && py <= 525 && px >= startX && px <= endX) {
        if (!started2) { ctx.moveTo(px, py); started2 = true; }
        else { ctx.lineTo(px, py); }
      }
    }
    ctx.stroke();

    // Line Equation Labels
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(`(1) ${data.eq1Str || 'Line 1'}`, startX + 20, 480);
    ctx.fillStyle = '#f59e0b';
    ctx.fillText(`(2) ${data.eq2Str || 'Line 2'}`, startX + 20, 505);

    // Intersection Node Highlight
    const intPixX = toPixX(val1);
    const intPixY = toPixY(val2);
    if (intPixX >= startX && intPixX <= endX && intPixY >= 90 && intPixY <= 530) {
      // Glow Ring
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(intPixX, intPixY, 12, 0, Math.PI * 2);
      ctx.stroke();

      // Filled Center
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(intPixX, intPixY, 5, 0, Math.PI * 2);
      ctx.fill();

      // Intersection Tag Pill
      const pillText = `(${v1}=${val1}, ${v2}=${val2})`;
      ctx.font = 'bold 14px "Courier New", monospace';
      const textW = ctx.measureText(pillText).width;
      const tagX = Math.min(endX - textW - 20, Math.max(startX + 10, intPixX + 14));
      const tagY = Math.max(120, intPixY - 14);

      ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(tagX - 6, tagY - 16, textW + 12, 24, [6]);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e9d5ff';
      ctx.fillText(pillText, tagX, tagY);
    }

  } else if (diagType === 'linear_plot') {
    // ── SINGLE LINEAR EQUATION PLOT ──
    const data = lecturePlan.diagramData || {};
    const root = data.root ?? 0;
    const v = data.v || 'x';

    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.moveTo(startX, midY); ctx.lineTo(endX, midY); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(midX, 100); ctx.lineTo(midX, 520); ctx.stroke();
    ctx.setLineDash([]);

    // Line through root
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(startX + 30, 480);
    ctx.lineTo(endX - 30, 160);
    ctx.stroke();

    // Highlight root point
    ctx.fillStyle = '#34d399';
    ctx.beginPath();
    ctx.arc(midX, midY, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(`Root Point: ${v} = ${root}`, startX + 30, 140);

  } else if (diagType === 'tangent_curve') {
    // ── CALCULUS TANGENT CURVE ──
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.moveTo(startX, midY + 40); ctx.lineTo(endX, midY + 40); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(midX - 40, 120); ctx.lineTo(midX - 40, 500); ctx.stroke();
    ctx.setLineDash([]);

    // Curve f(x)
    ctx.strokeStyle = '#a7f3d0';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    for (let px = startX + 20; px <= endX - 20; px++) {
      const u = (px - (midX - 40)) * 0.02;
      const py = (midY + 40) - (u * u * u * 4 - u * 35);
      if (px === startX + 20) ctx.moveTo(px, py);
      else if (py >= 100 && py <= 520) ctx.lineTo(px, py);
    }
    ctx.stroke();

    // Tangent Line
    ctx.strokeStyle = '#f43f5e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(midX - 100, midY + 110);
    ctx.lineTo(midX + 60, midY - 60);
    ctx.stroke();

    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText('f(x) & Tangent Slope dy/dx', startX + 30, 140);
    ctx.fillStyle = '#f43f5e';
    ctx.fillText('Tangent Slope dy/dx', midX + 30, midY - 70);

  } else if (diagType === 'sine_wave') {
    // ── SINE WAVE / HARMONIC OSCILLATION PLOT ──
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([3, 4]);
    ctx.beginPath(); ctx.moveTo(startX, midY); ctx.lineTo(endX, midY); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(startX + 40, 120); ctx.lineTo(startX + 40, 500); ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    for (let x = startX + 40; x <= endX; x++) {
      const t = (x - (startX + 40)) * 0.035;
      const y = midY - Math.sin(t) * 90;
      if (x === startX + 40) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();

    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.fillStyle = '#f8fafc';
    ctx.fillText('x(t) = A · sin(ωt)', startX + 50, 160);
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('Amplitude A', startX + 220, midY - 95);

  } else if (diagType === 'triangle') {
    // ── RIGHT TRIANGLE (PYTHAGORAS) ──
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(startX + 60, 460);
    ctx.lineTo(endX - 40, 460);
    ctx.lineTo(startX + 60, 160);
    ctx.closePath();
    ctx.stroke();

    // Right angle square
    ctx.strokeRect(startX + 60, 430, 30, 30);

    ctx.font = 'bold 22px "Courier New", monospace';
    ctx.fillStyle = '#a7f3d0';
    ctx.fillText('a (base)', (startX + endX) / 2 - 20, 495);
    ctx.fillText('b (perpendicular)', startX - 30, 310);
    ctx.fillStyle = '#c084fc';
    ctx.fillText('c (hypotenuse)', (startX + endX) / 2 + 10, 290);

  } else if (diagType === 'circuit') {
    // ── CIRCUIT DIAGRAM (OHM'S LAW / KCL) ──
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 3;
    // DC Battery
    ctx.beginPath();
    ctx.moveTo(startX + 60, midY - 60);
    ctx.lineTo(startX + 60, midY + 60);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(startX + 80, midY - 30);
    ctx.lineTo(startX + 80, midY + 30);
    ctx.stroke();

    // Loop
    ctx.beginPath();
    ctx.moveTo(startX + 60, midY - 60);
    ctx.lineTo(startX + 60, 180);
    ctx.lineTo(endX - 60, 180);
    // Resistor zigzag
    ctx.lineTo(endX - 60, 240);
    ctx.lineTo(endX - 75, 255);
    ctx.lineTo(endX - 45, 275);
    ctx.lineTo(endX - 75, 295);
    ctx.lineTo(endX - 45, 315);
    ctx.lineTo(endX - 60, 330);
    ctx.lineTo(endX - 60, 460);
    ctx.lineTo(startX + 80, 460);
    ctx.lineTo(startX + 80, midY + 60);
    ctx.stroke();

    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText('Voltage Source (V)', startX - 20, midY);
    ctx.fillStyle = '#facc15';
    ctx.fillText('Resistor (R)', endX - 160, 285);
    ctx.fillStyle = '#a7f3d0';
    ctx.fillText('Current I ⟶', (startX + endX) / 2 - 40, 160);

  } else if (diagType === 'tree') {
    // ── BINARY SEARCH TREE / DIVIDE & CONQUER ──
    const nodes = [
      { label: 'Root [50]', x: midX, y: 160 },
      { label: '[30]', x: midX - 90, y: 260 },
      { label: '[70]', x: midX + 90, y: 260 },
      { label: '[20]', x: midX - 130, y: 360 },
      { label: '[40]', x: midX - 50, y: 360 },
      { label: '[60]', x: midX + 50, y: 360 },
      { label: '[80]', x: midX + 130, y: 360 }
    ];

    // Branch lines
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    // 0 to 1, 2
    ctx.moveTo(nodes[0].x, nodes[0].y); ctx.lineTo(nodes[1].x, nodes[1].y);
    ctx.moveTo(nodes[0].x, nodes[0].y); ctx.lineTo(nodes[2].x, nodes[2].y);
    // 1 to 3, 4
    ctx.moveTo(nodes[1].x, nodes[1].y); ctx.lineTo(nodes[3].x, nodes[3].y);
    ctx.moveTo(nodes[1].x, nodes[1].y); ctx.lineTo(nodes[4].x, nodes[4].y);
    // 2 to 5, 6
    ctx.moveTo(nodes[2].x, nodes[2].y); ctx.lineTo(nodes[5].x, nodes[5].y);
    ctx.moveTo(nodes[2].x, nodes[2].y); ctx.lineTo(nodes[6].x, nodes[6].y);
    ctx.stroke();

    // Node circles
    nodes.forEach(n => {
      ctx.fillStyle = '#1e293b';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(n.x, n.y, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.font = 'bold 13px "Courier New", monospace';
      ctx.fillStyle = '#f8fafc';
      ctx.textAlign = 'center';
      ctx.fillText(n.label, n.x, n.y + 4);
    });
    ctx.textAlign = 'left';

  } else if (diagType === 'code_execution') {
    // ── CODE EXECUTION & PROGRAM TRACE PANEL ──
    const d = lecturePlan.diagramData || {};
    const boxX = startX + 10;
    const boxW = endX - startX - 20;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(boxX, 130, boxW, 250, [14]);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText(`▶ RUNTIME TRACE · ${(d.fn || 'code').toUpperCase()}`, boxX + 18, 160);

    const codeLines = Array.isArray(d.codeLines) && d.codeLines.length > 0
      ? d.codeLines
      : [
          `Input Expression:`,
          `  ${d.fn || 'exec'}(${d.input || 'x'})`,
          `Execution State: Verified OK`
        ];

    ctx.font = '16px "Courier New", monospace';
    codeLines.slice(0, 5).forEach((ln, idx) => {
      ctx.fillStyle = ln.trim().startsWith('#') ? '#94a3b8' : '#e2e8f0';
      const clipped = ln.length > 32 ? `${ln.slice(0, 30)}..` : ln;
      ctx.fillText(clipped, boxX + 18, 200 + idx * 32);
    });

    // Output Pill
    ctx.fillStyle = 'rgba(16, 185, 129, 0.22)';
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(boxX, 405, boxW, 85, [12]);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#6ee7b7';
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText('STDOUT OUTPUT:', boxX + 18, 432);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px "Courier New", monospace';
    const outStr = String(d.output ?? 'Success');
    ctx.fillText(outStr.length > 26 ? `${outStr.slice(0, 24)}..` : outStr, boxX + 18, 468);

  } else if (diagType === 'concept_map') {
    // ── INTERCONNECTED CONCEPT MIND-MAP ──
    const d = lecturePlan.diagramData || {};
    const centerLabel = String(d.center || lecturePlan.title || 'Core Concept').slice(0, 18);
    const nodes = Array.isArray(d.nodes) && d.nodes.length >= 4
      ? d.nodes.slice(0, 4)
      : ['Principles', 'Mechanism', 'Structure', 'Applications'];

    const cx = midX;
    const cy = 325;
    const targets = [
      { x: cx - 105, y: 185, label: nodes[0] },
      { x: cx + 105, y: 185, label: nodes[1] },
      { x: cx - 105, y: 465, label: nodes[2] },
      { x: cx + 105, y: 465, label: nodes[3] },
    ];

    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 2.5;
    targets.forEach((t) => {
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(t.x, t.y);
      ctx.stroke();
    });

    targets.forEach((t) => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(t.x - 82, t.y - 26, 164, 52, [12]);
      ctx.fill();
      ctx.stroke();

      ctx.font = 'bold 14px "Courier New", monospace';
      ctx.fillStyle = '#e0f2fe';
      ctx.textAlign = 'center';
      ctx.fillText(String(t.label).slice(0, 16), t.x, t.y + 5);
    });

    // Center Hub
    ctx.fillStyle = 'rgba(126, 34, 206, 0.45)';
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(cx - 105, cy - 30, 210, 60, [16]);
    ctx.fill();
    ctx.stroke();

    ctx.font = 'bold 16px "Courier New", monospace';
    ctx.fillStyle = '#fef08a';
    ctx.fillText(centerLabel, cx, cy + 6);
    ctx.textAlign = 'left';

  } else if (diagType === 'pointer_memory') {
    // ── RAM POINTER & MEMORY ADDRESS DIAGRAM ──
    const d = lecturePlan.diagramData || {};
    const valStr = `${d.varName || 'val'} = ${d.val ?? 42}`;
    const addrStr = d.addr || '0x7ffd';

    ctx.font = 'bold 16px "Courier New", monospace';
    ctx.fillStyle = '#fef08a';
    ctx.fillText('RAM Memory Layout', startX + 25, 145);

    // Variable Cell
    ctx.fillStyle = 'rgba(15, 23, 42, 0.6)';
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(startX + 40, 180, 320, 90);
    ctx.fillRect(startX + 40, 180, 320, 90);
    ctx.fillStyle = '#6ee7b7';
    ctx.fillText(`Addr: ${addrStr}`, startX + 60, 212);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 22px "Courier New", monospace';
    ctx.fillText(valStr, startX + 60, 248);

    // Arrow up from ptr -> val
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(midX, 370);
    ctx.lineTo(midX, 275);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(midX - 8, 288);
    ctx.lineTo(midX, 275);
    ctx.lineTo(midX + 8, 288);
    ctx.stroke();

    // Pointer Cell
    ctx.fillStyle = 'rgba(15, 23, 42, 0.6)';
    ctx.strokeStyle = '#38bdf8';
    ctx.strokeRect(startX + 40, 370, 320, 90);
    ctx.fillRect(startX + 40, 370, 320, 90);
    ctx.font = 'bold 16px "Courier New", monospace';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(`Pointer (*ptr)`, startX + 60, 402);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillText(`holds ⟶ ${addrStr}`, startX + 60, 438);

  } else if (diagType === 'neural_net') {
    // ── LAYERED NEURAL NETWORK GRAPH ──
    const layers = [
      [startX + 65, [210, 315, 420]],
      [midX, [175, 270, 365, 460]],
      [endX - 65, [260, 370]]
    ];
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.lineWidth = 1.8;
    for (let l = 0; l < layers.length - 1; l++) {
      const [x1, ys1] = layers[l];
      const [x2, ys2] = layers[l + 1];
      ys1.forEach(y1 => ys2.forEach(y2 => {
        ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      }));
    }
    const colors = ['#38bdf8', '#c084fc', '#34d399'];
    layers.forEach(([x, ys], li) => {
      ys.forEach(y => {
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = colors[li];
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(x, y, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      });
    });
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillStyle = '#fef08a';
    ctx.fillText('Input     Hidden     Output', startX + 35, 130);

  } else {
    // ── STRUCTURED ANALYTICAL FLOW DIAGRAM ──
    const subjTitle = (lecturePlan.subject || 'STEM Synthesis').slice(0, 28);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 16px "Courier New", monospace';
    ctx.fillText(subjTitle, startX + 30, 135);

    const labels = [
      '1. Core Principle & Scope',
      '2. Structural Mechanism',
      '3. Practical Takeaway'
    ];
    [165, 290, 415].forEach((y, i) => {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.strokeStyle = i === 2 ? '#34d399' : '#38bdf8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(startX + 25, y, 350, 76, [12]);
      ctx.fill();
      ctx.stroke();

      ctx.font = 'bold 17px "Courier New", monospace';
      ctx.fillStyle = '#f8fafc';
      ctx.fillText(labels[i], startX + 45, y + 44);
    });

    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 3;
    [241, 366].forEach(y => {
      ctx.beginPath();
      ctx.moveTo(midX, y);
      ctx.lineTo(midX, y + 49);
      ctx.stroke();
    });
  }
}

/**
 * Render student's interactive chalk and sponge eraser strokes on the chalk layer
 * Uses 'destination-out' for eraser strokes so chalk removes cleanly down to slate
 */
function renderStudentStrokes(ctx, studentStrokes) {
  if (!studentStrokes || studentStrokes.length === 0) return;

  ctx.save();
  studentStrokes.forEach(stroke => {
    if (!stroke.points || stroke.points.length === 0) return;

    if (stroke.tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0, 0, 0, 1)';
      ctx.fillStyle = 'rgba(0, 0, 0, 1)';
      ctx.lineWidth = stroke.width || 44;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowBlur = 0;
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = stroke.color || '#ffffff';
      ctx.fillStyle = stroke.color || '#ffffff';
      ctx.lineWidth = stroke.width || 4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowColor = stroke.color || 'rgba(255, 255, 255, 0.6)';
      ctx.shadowBlur = 4;
    }

    if (stroke.points.length === 1) {
      ctx.beginPath();
      ctx.arc(stroke.points[0].x, stroke.points[0].y, (ctx.lineWidth || 4) / 2, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.beginPath();
      ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
      for (let i = 1; i < stroke.points.length; i++) {
        ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
      }
      ctx.stroke();
    }
  });
  ctx.restore();
}
