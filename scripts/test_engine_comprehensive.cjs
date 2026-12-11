// Comprehensive test for all solvers

function parseLinearEquation(eqStr, var1, var2) {
  const clean = eqStr.trim().replace(/\s+/g, '');
  const parts = clean.split('=');
  if (parts.length !== 2) return null;

  const left = parts[0];
  const right = parts[1];

  function extractCoeffs(sideStr) {
    let a = 0, b = 0, constant = 0;
    const regex = /([+-]?[^+-]+)/g;
    const matches = sideStr.match(regex) || [];
    for (const term of matches) {
      const t = term.trim();
      if (!t) continue;
      if (t.includes(var1)) {
        const coeffStr = t.replace(var1, '');
        let coeff = 1;
        if (coeffStr === '' || coeffStr === '+') coeff = 1;
        else if (coeffStr === '-') coeff = -1;
        else coeff = parseFloat(coeffStr) || 1;
        a += coeff;
      } else if (t.includes(var2)) {
        const coeffStr = t.replace(var2, '');
        let coeff = 1;
        if (coeffStr === '' || coeffStr === '+') coeff = 1;
        else if (coeffStr === '-') coeff = -1;
        else coeff = parseFloat(coeffStr) || 1;
        b += coeff;
      } else {
        const val = parseFloat(t);
        if (!isNaN(val)) constant += val;
      }
    }
    return { a, b, constant };
  }

  const leftTerms = extractCoeffs(left);
  const rightTerms = extractCoeffs(right);

  return {
    a: leftTerms.a - rightTerms.a,
    b: leftTerms.b - rightTerms.b,
    c: rightTerms.constant - leftTerms.constant
  };
}

function solveLinearSystem(rawQuery) {
  const query = (rawQuery || '').trim();
  const cleanQuery = query.replace(/find\s+[a-zA-Z0-9\s&,]+/gi, '')
                          .replace(/solve\s+(for\s+)?[a-zA-Z0-9\s&,]+/gi, '')
                          .trim();

  const eqParts = cleanQuery.split(/[,;\n]|(?:\band\b)/i).map(s => s.trim()).filter(s => s.includes('='));
  if (eqParts.length < 2) return null;

  const eq1Str = eqParts[0];
  const eq2Str = eqParts[1];

  const letters = (eq1Str + eq2Str).replace(/[^a-zA-Z]/g, '');
  const uniqueVars = Array.from(new Set(letters.split(''))).sort();
  if (uniqueVars.length !== 2) return null;

  const v1 = uniqueVars[0];
  const v2 = uniqueVars[1];

  const p1 = parseLinearEquation(eq1Str, v1, v2);
  const p2 = parseLinearEquation(eq2Str, v1, v2);
  if (!p1 || !p2) return null;

  const { a: a1, b: b1, c: c1 } = p1;
  const { a: a2, b: b2, c: c2 } = p2;

  const D = a1 * b2 - a2 * b1;
  if (Math.abs(D) < 1e-9) return null;

  const D1 = c1 * b2 - c2 * b1;
  const D2 = a1 * c2 - a2 * c1;

  const val1 = Math.round((D1 / D) * 1000) / 1000;
  const val2 = Math.round((D2 / D) * 1000) / 1000;

  // Generate real human pedagogical steps
  let elimStep = '';
  if (a1 === a2) {
    const bDiff = b2 - b1;
    const cDiff = c2 - c1;
    elimStep = `Subtract (1) from (2): (${bDiff})${v2} = ${cDiff}  ⟹  ${v2} = ${val2}`;
  } else if (a1 === -a2) {
    const bSum = b1 + b2;
    const cSum = c1 + c2;
    elimStep = `Add (1) and (2): (${bSum})${v2} = ${cSum}  ⟹  ${v2} = ${val2}`;
  } else if (b1 === b2) {
    const aDiff = a2 - a1;
    const cDiff = c2 - c1;
    elimStep = `Subtract (1) from (2): (${aDiff})${v1} = ${cDiff}  ⟹  ${v1} = ${val1}`;
  } else {
    elimStep = `Elimination: Determinant D = (${a1}·${b2} - ${a2}·${b1}) = ${D}  ⟹  ${v1} = ${val1}`;
  }

  const subStep = `Substitute ${v2} = ${val2} into (1): ${a1}·${v1} + (${b1}·${val2}) = ${c1}  ⟹  ${v1} = ${val1}`;
  const verifyStep = `Check in (2): ${a2}(${val1}) + ${b2}(${val2}) = ${a2 * val1 + b2 * val2} = ${c2}  (Verified ✓)`;

  const spokenExplanation = `Let's solve your system of equations: ${eq1Str} and ${eq2Str}. We write both equations on the chalkboard. By eliminating variable ${v1}, we determine that ${v2} equals ${val2}. Substituting this back into the first equation reveals that ${v1} equals ${val1}. Notice on the graph to our right: the two linear equations intersect precisely at the coordinate point (${val1}, ${val2})!`;

  return {
    id: 'linear_system_' + Date.now(),
    subject: 'Linear Algebra & Systems',
    title: `Solve: ${eq1Str}  &  ${eq2Str}`,
    primaryFormula: `(1) ${eq1Str}   ✦   (2) ${eq2Str}`,
    steps: [
      `1. Formulation:  ${a1}${v1} + ${b1}${v2} = ${c1}   and   ${a2}${v1} + ${b2}${v2} = ${c2}`,
      `2. Elimination:  ${elimStep}`,
      `3. Substitution: ${subStep}`
    ],
    boxedConclusion: `Solution:  ${v1} = ${val1}  ,  ${v2} = ${val2}`,
    spokenExplanation,
    diagramType: 'linear_system',
    diagramData: { v1, v2, a1, b1, c1, a2, b2, c2, val1, val2, eq1Str, eq2Str },
    isCustom: true,
    rawQuery: query
  };
}

console.log(JSON.stringify(solveLinearSystem('A+B=4, A+2B=8 FIND A & B'), null, 2));
