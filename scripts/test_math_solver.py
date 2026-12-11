import re

def solve_linear_system(query):
    # Extract equations of form: <expression> = <number>
    eq_matches = re.findall(r'([A-Za-z0-9\s+\-*.]+=\s*[+-]?[0-9.]+)', query)
    if len(eq_matches) < 2:
        return None
    
    eq1_raw = eq_matches[0].strip()
    eq2_raw = eq_matches[1].strip()

    # Find the two variable names (single characters like A, B or x, y)
    all_letters = re.findall(r'[a-zA-Z]', eq1_raw + eq2_raw)
    # Deduplicate while preserving order of first appearance
    vars_found = []
    for char in all_letters:
        if char not in vars_found:
            vars_found.append(char)
            
    if len(vars_found) != 2:
        return None
    v1, v2 = vars_found[0], vars_found[1]

    def parse_equation(eq_str):
        lhs, rhs = eq_str.split('=')
        rhs_val = float(rhs.strip())
        
        # Tokenize LHS: e.g. "A+2B", "2x - 3y", "-A + B"
        # Find terms with signs
        terms = re.findall(r'([+-]?[^+-]+)', lhs.replace(' ', ''))
        c1, c2 = 0.0, 0.0
        for t in terms:
            t = t.strip()
            if not t: continue
            if v1 in t:
                coeff_str = t.replace(v1, '')
                if coeff_str in ['', '+']: c = 1.0
                elif coeff_str == '-': c = -1.0
                else: c = float(coeff_str)
                c1 += c
            elif v2 in t:
                coeff_str = t.replace(v2, '')
                if coeff_str in ['', '+']: c = 1.0
                elif coeff_str == '-': c = -1.0
                else: c = float(coeff_str)
                c2 += c
        return c1, c2, rhs_val

    a1, b1, k1 = parse_equation(eq1_raw)
    a2, b2, k2 = parse_equation(eq2_raw)

    det = a1 * b2 - a2 * b1
    if abs(det) < 1e-9:
        return None
    
    val1 = (k1 * b2 - k2 * b1) / det
    val2 = (a1 * k2 - a2 * k1) / det

    fmt = lambda x: int(round(x)) if abs(x - round(x)) < 1e-5 else round(x, 2)
    val1_fmt = fmt(val1)
    val2_fmt = fmt(val2)

    return {
        'v1': v1, 'v2': v2,
        'val1': val1_fmt, 'val2': val2_fmt,
        'eq1': eq1_raw, 'eq2': eq2_raw,
        'a1': a1, 'b1': b1, 'k1': k1,
        'a2': a2, 'b2': b2, 'k2': k2,
        'det': det
    }

queries = [
    'A+B=4, A+2B=8 FIND A & B',
    '2x + y = 10, x - y = 2',
    'x + y = 5 and 2x + 3y = 12',
    '3A - B = 7, A + 2B = 7'
]

for q in queries:
    res = solve_linear_system(q)
    print(f"Query: {q}  -->  {res['v1']}={res['val1']}, {res['v2']}={res['val2']}" if res else f"Query: {q}  -->  None")
