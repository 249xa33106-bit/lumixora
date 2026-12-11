// Test single variable linear equations and quadratics

function solveSingleLinear(query) {
  const clean = query.replace(/find\s+[a-zA-Z0-9\s&,]+/gi, '')
                     .replace(/solve\s+(for\s+)?[a-zA-Z0-9\s&,]+/gi, '')
                     .trim();
  if (clean.includes(',') || clean.includes(';') || (clean.match(/=/g) || []).length !== 1) return null;

  // Check if degree 1 polynomial in one variable
  const parts = clean.split('=');
  const left = parts[0].trim();
  const right = parts[1].trim();

  // Find variable (e.g. x, y, z, n, a, b)
  const letters = clean.replace(/[^a-zA-Z]/g, '');
  const uniqueVars = Array.from(new Set(letters.split('')));
  if (uniqueVars.length !== 1) return null;
  const v = uniqueVars[0];

  // Make sure not quadratic (no ^2 or x2)
  if (clean.includes('^2') || clean.includes(v + '2') || clean.includes(v + '²')) return null;

  function parseSide(side) {
    let coeff = 0, constant = 0;
    const tokens = side.replace(/\s+/g, '').match(/([+-]?[^+-]+)/g) || [];
    for (const token of tokens) {
      if (token.includes(v)) {
        const cStr = token.replace(v, '');
        if (cStr === '' || cStr === '+') coeff += 1;
        else if (cStr === '-') coeff -= 1;
        else coeff += parseFloat(cStr) || 1;
      } else {
        const val = parseFloat(token);
        if (!isNaN(val)) constant += val;
      }
    }
    return { coeff, constant };
  }

  const pLeft = parseSide(left);
  const pRight = parseSide(right);

  const netCoeff = pLeft.coeff - pRight.coeff;
  const netConst = pRight.constant - pLeft.constant;

  if (Math.abs(netCoeff) < 1e-9) return null;
  const root = Math.round((netConst / netCoeff) * 1000) / 1000;

  return {
    variable: v,
    equation: `${left} = ${right}`,
    netCoeff,
    netConst,
    root
  };
}

function solveNumericQuadratic(query) {
  // Matches e.g. x^2 - 5x + 6 = 0, 2x^2 + 4x - 6 = 0, x² - 4 = 0
  const clean = query.replace(/\s+/g, '');
  // Look for x^2 or x²
  const matchVar = clean.match(/([a-zA-Z])(?:\^2|²)/);
  if (!matchVar) return null;
  const v = matchVar[1];

  const parts = clean.split('=');
  if (parts.length !== 2) return null;

  // Let's bring all to left side
  function parseSide(side) {
    let a = 0, b = 0, c = 0;
    const tokens = side.match(/([+-]?[^+-]+)/g) || [];
    for (const token of tokens) {
      if (token.includes(v + '^2') || token.includes(v + '²')) {
        const cStr = token.replace(v + '^2', '').replace(v + '²', '');
        if (cStr === '' || cStr === '+') a += 1;
        else if (cStr === '-') a -= 1;
        else a += parseFloat(cStr) || 1;
      } else if (token.includes(v)) {
        const cStr = token.replace(v, '');
        if (cStr === '' || cStr === '+') b += 1;
        else if (cStr === '-') b -= 1;
        else b += parseFloat(cStr) || 1;
      } else {
        const val = parseFloat(token);
        if (!isNaN(val)) c += val;
      }
    }
    return { a, b, c };
  }

  const pL = parseSide(parts[0]);
  const pR = parseSide(parts[1]);

  const a = pL.a - pR.a;
  const b = pL.b - pR.b;
  const c = pL.c - pR.c;

  if (Math.abs(a) < 1e-9) return null; // Not quadratic if a = 0

  const delta = b * b - 4 * a * c;
  let roots = [];
  if (delta > 0) {
    const r1 = (-b + Math.sqrt(delta)) / (2 * a);
    const r2 = (-b - Math.sqrt(delta)) / (2 * a);
    roots = [Math.round(r1 * 1000) / 1000, Math.round(r2 * 1000) / 1000];
  } else if (Math.abs(delta) < 1e-9) {
    const r = -b / (2 * a);
    roots = [Math.round(r * 1000) / 1000];
  }

  return { variable: v, a, b, c, delta, roots };
}

console.log('Single Linear:', solveSingleLinear('2x + 6 = 18'));
console.log('Single Linear:', solveSingleLinear('5y - 15 = 0'));
console.log('Quadratic:', solveNumericQuadratic('x^2 - 5x + 6 = 0'));
console.log('Quadratic:', solveNumericQuadratic('2x^2 + 4x - 6 = 0'));
console.log('Quadratic:', solveNumericQuadratic('x² - 4 = 0'));
