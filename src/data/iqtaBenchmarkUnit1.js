/**
 * Verified Benchmark Notes for:
 * Introduction to Quantum Technologies and Applications (IQTA) — Unit I
 * Modeled directly against the attached reference benchmark (IQTA Unit I Complete)
 * with proper KaTeX equations, scientific SVG figures, SymPy-verified solved numericals,
 * comparison tables, 2-mark / 5-mark / 10-mark exam prep, and formula sheets.
 */

export const IQTA_UNIT_1_BENCHMARK = {
  id: 'iqta-unit-1-benchmark',
  subject_id: 'cse-sem5-iqta',
  subject_code: 'OE501 / IQTA',
  subject_name: 'Introduction to Quantum Technologies and Applications (IQTA)',
  unit_id: 'unit-1',
  unit_number: 'Unit I',
  unit_title: 'Introduction to Quantum Theory and Technology',
  scheme: '2023 Scheme',
  institution: 'GPREC (Autonomous)',
  official_syllabus:
    'The transition from classical to quantum physics; Quantum terminology (photon, qubit, state, superposition, entanglement, amplitude, observable, operator); Wave-particle duality & de Broglie matter waves; Heisenberg uncertainty principle; Wave function and its physical significance; Schrödinger time-independent wave equation & 1D infinite potential well; Discrete energy levels; Quantum coherence and decoherence.',
  syllabus_topics: [
    '1. Transition from Classical Physics to Quantum Physics',
    '2. Essential Quantum Terminology (Photon, State, Qubit, Amplitudes, Operators)',
    '3. Wave-Particle Duality & de Broglie Hypothesis',
    '4. Heisenberg Uncertainty Principle',
    '5. Wave Function & Born Physical Significance',
    '6. Schrödinger Time-Independent Wave Equation & 1D Potential Well',
    '7. Quantum Superposition, Entanglement & Bell States',
    '8. Discrete Energy Levels, Quantum Coherence & Decoherence',
  ],
  status: 'published',
  version: 1,
  smart_markdown: `# Unit I: Introduction to Quantum Theory and Technology

> **Syllabus Coverage:** Classical-to-quantum transition · Quantum terminology · Wave-particle duality · Heisenberg uncertainty principle · Wave function & physical significance · Time-independent Schrödinger wave equation · Superposition · Entanglement · Discrete energy levels · Coherence and decoherence.

---

## 1. Transition from Classical Physics to Quantum Physics

At the close of the nineteenth century, **classical physics**—comprising Newtonian mechanics, Maxwell's electromagnetism, and classical thermodynamics—described macroscopic motion, planetary orbits, heat engines, and optical waves with remarkable precision. However, experimental breakthroughs around 1900 revealed phenomena at atomic and subatomic scales that classical physics could not explain consistently.

### 1.1 Fundamental Assumptions of Classical Physics

- **Determinism:** Exact knowledge of initial position $\\mathbf{r}(0)$ and momentum $\\mathbf{p}(0)$ determines the entire future trajectory through Newton's second law $\\mathbf{F} = m\\mathbf{a}$.
- **Continuous Energy:** Physical quantities such as energy $E = \\frac{1}{2}mv^2 + V(x)$ and angular momentum can vary continuously without discrete jumps.
- **Strict Separation of Waves and Particles:** Matter consists of localized particles with definite mass and trajectory, whereas radiation consists of delocalized waves exhibiting interference and diffraction.
- **Ideal Non-Disturbing Measurement:** An ideal probe can measure any combination of observables simultaneously with arbitrarily small disturbance.

### 1.2 Experimental Breakdown of Classical Physics

1. **Blackbody Radiation & the Ultraviolet Catastrophe:** Classical Rayleigh–Jeans theory predicted that radiated energy density $u(\\nu, T) \\propto \\nu^2 k_B T$ diverges to infinity at high frequencies. Max Planck (1900) resolved this by proposing that oscillators emit or absorb electromagnetic energy only in discrete **quanta**:
   $$E = nhf, \\qquad n = 1, 2, 3, \\dots$$
   where $h = 6.626 \\times 10^{-34}\\text{ J}\\cdot\\text{s}$ is Planck's constant.
2. **Photoelectric Effect (Einstein, 1905):** Classical wave optics predicted that bright low-frequency light should eventually eject electrons from a metal surface. Experimentally, emission occurs **instantaneously** only if incident frequency $f \\ge f_0$ (threshold frequency), regardless of intensity:
   $$hf = \\phi + KE_{\\max} = \\phi + eV_s$$
   where $\\phi = hf_0$ is the **work function** of the metal and $V_s$ is the stopping potential.

[[diagram:photoelectric-effect|Photoelectric Effect Apparatus & KE_max vs Frequency|Fig 1.1: Experimental setup and linear dependence KE_max = hf - φ establishing light quanta above threshold f₀.]]

3. **Discrete Atomic Line Spectra:** Excited hydrogen and gas-discharge atoms emit sharp spectral lines rather than a continuous rainbow, proving electrons occupy quantized energy states ($E_n = -13.6 / n^2\\text{ eV}$).

---

## 2. Essential Quantum Terminology

| Term | Formal Definition | Mathematical Expression / Key Note |
| :--- | :--- | :--- |
| **Photon** | Quantum packet of electromagnetic radiation with zero rest mass | $E = hf = \\frac{hc}{\\lambda}, \\quad p = \\frac{h}{\\lambda}$ |
| **Quantum State** | Complete probabilistic specification of a physical system | Wavefunction $\\psi(x,t)$ or Dirac ket $\\|\\psi\\rangle$ |
| **Qubit** | Fundamental 2-level quantum information unit | $\\|\\psi\\rangle = \\alpha\\|0\\rangle + \\beta\\|1\\rangle, \\quad \\|\\alpha\\|^2 + \\|\\beta\\|^2 = 1$ |
| **Probability Amplitude** | Complex coefficient multiplying a basis state; squared modulus yields probability | $P(0) = \\|\\alpha\\|^2, \\quad P(1) = \\|\\beta\\|^2$ |
| **Observable & Operator** | Measurable physical property represented by a Hermitian operator $\\hat{A}$ | $\\hat{x} = x, \\quad \\hat{p}_x = -i\\hbar\\frac{\\partial}{\\partial x}$ |
| **Eigenstate & Eigenvalue** | Special state where measurement always yields a sharp definite outcome $a$ | $\\hat{A}\\|\\psi\\rangle = a\\|\\psi\\rangle$ |

> **Dirac Bra–Ket Notation:** A column state vector is written as a **ket** $\\|\\psi\\rangle$, its conjugate transpose as a **bra** $\\langle\\psi\\|$, and their inner product overlap as the **braket** $\\langle\\phi\\|\\psi\\rangle$.

---

## 3. Wave-Particle Duality and the de Broglie Hypothesis

### 3.1 Dual Nature of Radiation and Matter

**Wave-particle duality** states that all microscopic entities (photons, electrons, neutrons, atoms) exhibit both wave-like interference/diffraction and particle-like discrete energy-momentum exchange depending on experimental probing.

In 1924, Louis de Broglie hypothesized that if waves possess particle momentum $p = h/\\lambda$, then moving material particles of momentum $p = mv$ must possess an associated **matter wavelength**:

$$\\lambda = \\frac{h}{p} = \\frac{h}{mv}$$

For a non-relativistic electron accelerated from rest through an electrostatic potential $V$:

$$\\frac{1}{2}mv^2 = eV \\implies p = \\sqrt{2meV} \\implies \\lambda = \\frac{h}{\\sqrt{2meV}} \\approx \\frac{1.227}{\\sqrt{V}}\\text{ nm}$$

[[diagram:wave-particle-duality|Wave-Particle Duality & Double-Slit Interference|Fig 1.2: Electron matter waves (λ = h/mv) diffracting through dual slits to build single-particle interference fringes.]]

### 3.2 Experimental Verification: Davisson–Germer Experiment (1927)

- A beam of $54\\text{ V}$ electrons scattered off a crystalline Nickel ($\\text{Ni}$) target showed a sharp constructive diffraction peak at scattering angle $\\theta = 50^\\circ$.
- Using Bragg's law $n\\lambda = d\\sin\\theta$ ($d = 0.215\\text{ nm}$), the experimental wavelength $\\lambda \\approx 0.165\\text{ nm}$ matched de Broglie's prediction $\\lambda = 1.227/\\sqrt{54} \\approx 0.167\\text{ nm}$.

---

## 4. Heisenberg Uncertainty Principle

**Statement:** It is fundamentally impossible in nature to measure both the position $x$ and its conjugate linear momentum $p_x$ of a quantum particle simultaneously with arbitrarily high precision:

$$\\Delta x \\cdot \\Delta p_x \\ge \\frac{\\hbar}{2} = \\frac{h}{4\\pi}$$

Similarly, energy uncertainty $\\Delta E$ and lifetime/measurement duration $\\Delta t$ obey:

$$\\Delta E \\cdot \\Delta t \\ge \\frac{\\hbar}{2}$$

[[diagram:heisenberg-uncertainty|Wave Packet Localization & Uncertainty Trade-off|Fig 1.3: Spatial localization (small Δx) inherently requires broad superposition of momentum waves (large Δp).]]

**Physical Interpretation:** Uncertainty is **not** caused by defective instruments; it arises from Fourier duality—narrowing a wave packet $\\psi(x)$ in space forces a broad spectrum of spatial frequencies $k = 2\\pi/\\lambda = p/\\hbar$. This explains why electrons cannot collapse into the atomic nucleus (confining $\\Delta x \\sim 10^{-15}\\text{ m}$ forces kinetic energies far exceeding electrostatic binding).

---

## 5. Wave Function and Its Physical Significance

In wave mechanics, a particle is described by a complex-valued amplitude function $\\psi(x,t)$. While $\\psi$ itself is not directly measurable, Max Born (1926) established its **statistical probability interpretation**:

- **Probability Density:** $\\rho(x,t) = |\\psi(x,t)|^2 = \\psi^*(x,t)\\psi(x,t)$ gives the probability per unit length of locating the particle near position $x$ at time $t$.
- **Probability in Interval $[a,b]$:**
  $$P(a \\le x \\le b) = \\int_{a}^{b} |\\psi(x,t)|^2\\,dx$$
- **Normalization Condition:** Because the particle must exist somewhere in all space,
  $$\\int_{-\\infty}^{+\\infty} |\\psi(x,t)|^2\\,dx = 1$$

**Conditions for a Physically Acceptable (Well-Behaved) Wave Function:**
1. $\\psi(x)$ must be **single-valued** everywhere.
2. $\\psi(x)$ must be **finite** everywhere (square-integrable as $|x| \\to \\infty$).
3. Both $\\psi(x)$ and its first spatial derivative $\\frac{d\\psi}{dx}$ must be **continuous** everywhere (except at infinite potential discontinuities).

---

## 6. Time-Independent Schrödinger Wave Equation

### 6.1 Step-by-Step Derivation (1D)

1. Begin with the classical total mechanical energy of a particle of mass $m$ in a time-independent potential $V(x)$:
   $$E = K + V = \\frac{p^2}{2m} + V(x)$$
2. Apply quantum mechanical operator correspondence on the stationary state $\\psi(x)$:
   $$E \\to E, \\qquad \\hat{p}_x = -i\\hbar\\frac{d}{dx} \\implies \\hat{p}_x^2 = -\\hbar^2\\frac{d^2}{dx^2}$$
3. Operate on the wave function $\\psi(x)$:
   $$\\left[-\\frac{\\hbar^2}{2m}\\frac{d^2}{dx^2} + V(x)\\right]\\psi(x) = E\\psi(x)$$
4. Rearrange into standard **Time-Independent Schrödinger Equation (TISE)** form:
   $$\\frac{d^2\\psi}{dx^2} + \\frac{2m}{\\hbar^2}\\bigl(E - V(x)\\bigr)\\psi(x) = 0$$

### 6.2 Application: Particle in a 1D Infinite Potential Well ($0 \\le x \\le L$)

Inside the box ($0 < x < L$), $V(x) = 0$. The boundary conditions $\\psi(0) = 0$ and $\\psi(L) = 0$ force standing wave solutions:

$$\\psi_n(x) = \\sqrt{\\frac{2}{L}}\\sin\\left(\\frac{n\\pi x}{L}\\right), \\qquad E_n = \\frac{n^2 h^2}{8mL^2} \\quad (n = 1, 2, 3, \\dots)$$

[[diagram:potential-well|1D Infinite Square Well Energy Levels & Eigenfunctions|Fig 1.4: Boundary conditions ψ(0)=ψ(L)=0 naturally quantize energy levels Eₙ ∝ n² and introduce standing-wave nodes.]]

---

## 7. Quantum Superposition, Qubits, and Entanglement

### 7.1 Quantum Superposition and Relative Phase

By linearity of the Schrödinger equation, any linear combination of valid solutions $\\psi_1, \\psi_2$ is also a valid state. A **qubit** exists in general superposition:

$$|\\psi\\rangle = \\alpha|0\\rangle + \\beta|1\\rangle = \\cos\\left(\\frac{\\theta}{2}\\right)|0\\rangle + e^{i\\phi}\\sin\\left(\\frac{\\theta}{2}\\right)|1\\rangle, \\qquad |\\alpha|^2 + |\\beta|^2 = 1$$

- **Relative Phase Distinction:** States $|+\\rangle = \\frac{|0\\rangle + |1\\rangle}{\\sqrt{2}}$ and $|-\\rangle = \\frac{|0\\rangle - |1\\rangle}{\\sqrt{2}}$ both yield 50%–50% probabilities in the computational basis $\\{|0\\rangle, |1\\rangle\\}$, yet behave orthogonally under Hadamard interference ($H|+\\rangle = |0\\rangle$ vs. $H|-\\rangle = |1\\rangle$).

[[diagram:qubit-bloch-superposition|Qubit Bloch Sphere & Superposition Visualization|Fig 1.5: Geometric representation of a single qubit state vector |ψ⟩ with polar angle θ and relative azimuthal phase φ.]]

### 7.2 Quantum Entanglement and Bell States

Two subsystems are **entangled** when their joint state $|\\Psi\\rangle_{AB}$ **cannot** be written as a separable tensor product $|\\psi\\rangle_A \\otimes |\\phi\\rangle_B$. The canonical Bell state produced by Hadamard + CNOT is:

$$|\\Phi^+\\rangle = \\frac{|00\\rangle + |11\\rangle}{\\sqrt{2}}$$

Measuring qubit $A$ as $|0\\rangle$ instantaneously projects qubit $B$ onto $|0\\rangle$ (50% outcome $|00\\rangle$, 50% outcome $|11\\rangle$, zero probability for $|01\\rangle$ or $|10\\rangle$).

[[diagram:entanglement-bell-state|Bell State Entanglement Circuit (H + CNOT)|Fig 1.6: Quantum circuit generating non-separable Bell state |Φ⁺⟩ with correlated measurement statistics.]]

---

## 8. Discrete Energy Levels, Coherence, and Decoherence

- **Discrete Energy Levels:** Confined quantum systems exhibit quantized eigenstates ($E_1 < E_2 < E_3 \\dots$). Transitions emit/absorb photons of exact energy $|\\Delta E| = |E_2 - E_1| = hf = hc/\\lambda$.
- **Quantum Coherence:** Preservation of well-defined relative phase relationships between superposition components, enabling constructive/destructive interference in quantum gates.
- **Quantum Decoherence:** Rapid loss of phase coherence caused by unwanted coupling between the qubit and its surrounding environment (thermal phonons, stray magnetic fields, electromagnetic noise).

[[diagram:decoherence-decay|Quantum Coherence Decay Envelope|Fig 1.7: Loss of off-diagonal phase coherence ρ₀₁(t) ~ e^(-t/T₂) limits available quantum circuit depth.]]

**Mitigation Strategies:** Dilution refrigeration (millikelvin cryogenic cooling), electromagnetic shielding, dynamical decoupling pulse sequences, and Quantum Error Correction (QEC) codes.

---

## 9. Comparison: Classical Physics vs. Quantum Physics

| Dimension | Classical Physics | Quantum Physics |
| :--- | :--- | :--- |
| **Governing Domain** | Macroscopic objects ($v \\ll c$, action $\\gg \\hbar$) | Atomic, molecular & subatomic scales ($\\sim \\hbar$) |
| **Energy Spectrum** | Continuous variable values | Discrete / quantized levels in bound systems |
| **Wave vs. Particle** | Strictly distinct categories | Unified wave-particle duality ($\\lambda = h/p$) |
| **Predictability** | Deterministic trajectories | Probabilistic via Born rule $\\|\\psi\\|^2$ |
| **Simultaneous Measurement** | No fundamental precision bound | Constrained by $\\Delta x\\,\\Delta p \\ge \\hbar/2$ |
| **Information Unit** | Classical Bit ($0$ or $1$) | Qubit ($\\alpha\\|0\\rangle + \\beta\\|1\\rangle$, entanglement) |

---

## 10. Solved Numerical Problems (SymPy Verified)

> **Fundamental Constants:** $h = 6.626 \\times 10^{-34}\\text{ J}\\cdot\\text{s}$, $\\hbar = 1.055 \\times 10^{-34}\\text{ J}\\cdot\\text{s}$, $c = 3.00 \\times 10^{8}\\text{ m/s}$, $m_e = 9.11 \\times 10^{-31}\\text{ kg}$, $m_p = 1.673 \\times 10^{-27}\\text{ kg}$, $1\\text{ eV} = 1.602 \\times 10^{-19}\\text{ J}$.

### Problem 1: Photon Energy from Optical Wavelength

1. **Problem Statement:** Calculate the energy of a green photon of wavelength $500\\text{ nm}$ in both Joules and electron-volts (eV).
2. **Given Data:** $\\lambda = 500\\text{ nm} = 500 \\times 10^{-9}\\text{ m}$.
3. **Required Quantity:** Photon energy $E$ in $\\text{J}$ and $\\text{eV}$.
4. **Applicable Formula:**
   $$E = \\frac{hc}{\\lambda}$$
5. **Variables:** $h$ = Planck's constant, $c$ = speed of light, $\\lambda$ = wavelength.
6. **Substitution:**
   $$E = \\frac{(6.626 \\times 10^{-34}\\text{ J}\\cdot\\text{s})(2.998 \\times 10^{8}\\text{ m/s})}{500 \\times 10^{-9}\\text{ m}}$$
7. **Step-by-Step Calculation:**
   $$E = 3.973 \\times 10^{-19}\\text{ J}, \\qquad E(\\text{eV}) = \\frac{3.973 \\times 10^{-19}}{1.602 \\times 10^{-19}} = 2.480\\text{ eV}$$
8. **Final Answer:** $E = 3.973 \\times 10^{-19}\\text{ J} = 2.480\\text{ eV}$ *(SymPy Verified)*
9. **Conclusion:** Visible light photons carry energies on the order of $1.5\\text{–}3.2\\text{ eV}$, matching typical electronic transition gaps in semiconductors.

---

### Problem 2: de Broglie Wavelength of an Accelerated Electron

1. **Problem Statement:** Find the de Broglie wavelength of an electron accelerated from rest across a potential difference of $V = 100\\text{ V}$.
2. **Given Data:** $V = 100\\text{ V}$, $m_e = 9.109 \\times 10^{-31}\\text{ kg}$, $e = 1.602 \\times 10^{-19}\\text{ C}$.
3. **Required Quantity:** de Broglie matter wavelength $\\lambda$.
4. **Applicable Formula:**
   $$\\lambda = \\frac{h}{\\sqrt{2 m_e e V}}$$
5. **Variables:** $V$ = accelerating voltage, $e$ = electron charge, $m_e$ = electron rest mass.
6. **Substitution:**
   $$\\lambda = \\frac{6.626 \\times 10^{-34}}{\\sqrt{2 (9.109 \\times 10^{-31})(1.602 \\times 10^{-19})(100)}}$$
7. **Step-by-Step Calculation:**
   $$\\sqrt{2m_e eV} = 5.402 \\times 10^{-24}\\text{ kg}\\cdot\\text{m/s} \\implies \\lambda = 1.226 \\times 10^{-10}\\text{ m} = 0.1226\\text{ nm}$$
8. **Final Answer:** $\\lambda = 0.1226\\text{ nm} = 1.226\\text{ Å}$ *(SymPy Verified)*
9. **Conclusion:** Because $0.123\\text{ nm}$ matches interatomic spacing in crystals, $100\\text{ eV}$ electrons act as powerful probes for crystal diffraction.

---

### Problem 3: Minimum Momentum Uncertainty via Heisenberg Relation

1. **Problem Statement:** An electron is localized within a region $\\Delta x = 1.0 \\times 10^{-10}\\text{ m}$ (typical atomic diameter). Compute its minimum momentum uncertainty $\\Delta p_{\\min}$ and minimum velocity uncertainty $\\Delta v_{\\min}$.
2. **Given Data:** $\\Delta x = 1.0 \\times 10^{-10}\\text{ m}$, $m_e = 9.109 \\times 10^{-31}\\text{ kg}$.
3. **Required Quantity:** $\\Delta p_{\\min}$ and $\\Delta v_{\\min}$.
4. **Applicable Formula:**
   $$\\Delta x \\cdot \\Delta p \\ge \\frac{\\hbar}{2} = \\frac{h}{4\\pi}$$
5. **Variables:** $\\Delta x$ = position spread, $\\Delta p$ = momentum spread, $\\hbar = h/(2\\pi)$.
6. **Substitution & Calculation:**
   $$\\Delta p_{\\min} = \\frac{1.055 \\times 10^{-34}}{2(1.0 \\times 10^{-10})} = 5.273 \\times 10^{-25}\\text{ kg}\\cdot\\text{m/s}$$
   $$\\Delta v_{\\min} = \\frac{\\Delta p_{\\min}}{m_e} = \\frac{5.273 \\times 10^{-25}}{9.109 \\times 10^{-31}} = 5.789 \\times 10^{5}\\text{ m/s}$$
7. **Final Answer:** $\\Delta p_{\\min} = 5.273 \\times 10^{-25}\\text{ kg}\\cdot\\text{m/s}, \\quad \\Delta v_{\\min} \\approx 5.79 \\times 10^{5}\\text{ m/s}$ *(SymPy Verified)*
8. **Conclusion:** Confinement to atomic scales generates an enormous intrinsic velocity spread (~0.2% speed of light), ruling out classical fixed orbits.

---

### Problem 4: Ground-State Energy in a 1D Infinite Potential Well

1. **Problem Statement:** Compute the ground-state ($n=1$) and first excited-state ($n=2$) energies of an electron trapped in a 1D infinite well of width $L = 0.2\\text{ nm}$.
2. **Given Data:** $L = 0.2 \\times 10^{-9}\\text{ m}$, $m_e = 9.109 \\times 10^{-31}\\text{ kg}$, $n = 1, 2$.
3. **Applicable Formula:**
   $$E_n = \\frac{n^2 h^2}{8 m_e L^2}$$
4. **Calculation:**
   $$E_1 = \\frac{(6.626 \\times 10^{-34})^2}{8 (9.109 \\times 10^{-31})(0.2 \\times 10^{-9})^2} = 1.506 \\times 10^{-18}\\text{ J} = 9.401\\text{ eV}$$
   $$E_2 = 4 E_1 = 37.604\\text{ eV}$$
5. **Final Answer:** $E_1 = 9.401\\text{ eV}, \\quad E_2 = 37.604\\text{ eV}$ *(SymPy Verified)*
6. **Conclusion:** Transition from $n=2 \\to n=1$ emits a UV photon of energy $\\Delta E = 28.203\\text{ eV}$.

---

## 11. Unit I Complete Formula Sheet

| Concept | Equation / Relation | Key Units |
| :--- | :--- | :--- |
| **Planck Quantum** | $E = hf = \\frac{hc}{\\lambda}$ | $\\text{J}$ or $\\text{eV}$ |
| **Photoelectric Equation** | $hf = \\phi + KE_{\\max} = hf_0 + eV_s$ | $\\text{J}$ or $\\text{eV}$ |
| **de Broglie Wavelength** | $\\lambda = \\frac{h}{p} = \\frac{h}{mv} = \\frac{h}{\\sqrt{2meV}}$ | $\\text{m}$ or $\\text{nm}$ |
| **Heisenberg Uncertainty** | $\\Delta x \\Delta p \\ge \\frac{\\hbar}{2}, \\quad \\Delta E \\Delta t \\ge \\frac{\\hbar}{2}$ | $\\text{J}\\cdot\\text{s}$ |
| **Born Normalization** | $\\int_{-\\infty}^{\\infty} \\|\\psi(x)\\|^2\\,dx = 1$ | Dimensionless |
| **1D Schrödinger (TISE)** | $-\\frac{\\hbar^2}{2m}\\frac{d^2\\psi}{dx^2} + V(x)\\psi = E\\psi$ | $\\text{J}$ |
| **1D Infinite Well** | $E_n = \\frac{n^2 h^2}{8mL^2}, \\quad \\psi_n(x)=\\sqrt{\\frac{2}{L}}\\sin\\frac{n\\pi x}{L}$ | $\\text{eV}$ |
| **Qubit Normalization** | $\\|\\psi\\rangle = \\alpha\\|0\\rangle + \\beta\\|1\\rangle, \\quad \\|\\alpha\\|^2 + \\|\\beta\\|^2 = 1$ | Dimensionless |

---

## 12. Common Examination Mistakes to Avoid

1. **Forgetting unit conversion:** Always convert wavelength from $\\text{nm}$ ($10^{-9}\\text{ m}$) or $\\text{Å}$ ($10^{-10}\\text{ m}$) and energy between $\\text{J}$ and $\\text{eV}$ ($1\\text{ eV} = 1.602 \\times 10^{-19}\\text{ J}$).
2. **Confusing $h$ and $\\hbar$:** Standard Heisenberg inequality uses $\\hbar / 2 = h / (4\\pi)$, **not** $h / 2$.
3. **Treating superposition as classical ignorance:** A qubit in $\\frac{|0\\rangle + |1\\rangle}{\\sqrt{2}}$ exhibits phase interference; a coin toss does not.
4. **Assuming classical product states are entangled:** $\\frac{|00\\rangle + |01\\rangle}{\\sqrt{2}} = |0\\rangle \\otimes \\frac{|0\\rangle+|1\\rangle}{\\sqrt{2}}$ is **separable** (not entangled!).

---

## 13. Academic References

1. D. J. Griffiths & D. F. Schroeter, *Introduction to Quantum Mechanics* (3rd Ed.), Cambridge University Press.
2. M. A. Nielsen & I. L. Chuang, *Quantum Computation and Quantum Information*, Cambridge University Press.
3. GPREC Autonomous Scheme-2023 Syllabus — Introduction to Quantum Technologies and Applications (IQTA), Unit I.`,

  formula_sheet_json: [
    { name: 'Planck Photon Energy', latex: 'E = hf = \\frac{hc}{\\lambda}', note: 'h = 6.626×10⁻³⁴ J·s' },
    { name: 'Photoelectric Law', latex: 'hf = \\phi + KE_{\\max}', note: 'f ≥ f₀ threshold required' },
    { name: 'de Broglie Wavelength', latex: '\\lambda = \\frac{h}{mv} = \\frac{h}{\\sqrt{2meV}}', note: 'Matter wave duality' },
    { name: 'Heisenberg Uncertainty', latex: '\\Delta x \\Delta p \\ge \\frac{\\hbar}{2}', note: 'ħ = h / (2π)' },
    { name: 'Time-Independent Schrödinger', latex: '-\\frac{\\hbar^2}{2m}\\frac{d^2\\psi}{dx^2} + V\\psi = E\\psi', note: 'Stationary states' },
    { name: '1D Infinite Well Energy', latex: 'E_n = \\frac{n^2 h^2}{8mL^2}', note: 'Eₙ ∝ n² discrete levels' },
    { name: 'Qubit Normalization', latex: '|\\alpha|^2 + |\\beta|^2 = 1', note: '|ψ⟩ = α|0⟩ + β|1⟩' },
  ],

  exam_bank_json: {
    twoMark: [
      { q: 'Define a photon and write expressions for its energy and momentum.', a: 'A photon is a quantum packet of electromagnetic radiation with zero rest mass, energy E = hf = hc/λ, and momentum p = h/λ.', tag: 'Verified Exam Pattern' },
      { q: 'State the de Broglie hypothesis for matter waves.', a: 'Every moving material particle with momentum p = mv has an associated matter wave of wavelength λ = h/p = h/(mv).', tag: 'Verified Exam Pattern' },
      { q: 'State Heisenberg Uncertainty Principle for position-momentum and energy-time.', a: 'It is impossible to simultaneously determine exact position and momentum: Δx·Δp ≥ ħ/2. Similarly ΔE·Δt ≥ ħ/2.', tag: 'Verified Exam Pattern' },
      { q: 'Give Max Born’s physical significance of the wave function ψ(x,t).', a: 'While ψ itself is complex, |ψ(x,t)|² gives the probability density per unit length of finding the particle at position x and time t.', tag: 'Verified Exam Pattern' },
      { q: 'Distinguish between a classical bit and a qubit.', a: 'A classical bit exists strictly in state 0 or 1, whereas a qubit can exist in coherent superposition |ψ⟩ = α|0⟩ + β|1⟩ with |α|² + |β|² = 1.', tag: 'Verified Exam Pattern' },
      { q: 'Define quantum entanglement with one Bell state example.', a: 'Entanglement occurs when a composite multi-qubit state cannot be factored into independent single-qubit states, e.g. |Φ⁺⟩ = (|00⟩ + |11⟩)/√2.', tag: 'Verified Exam Pattern' },
      { q: 'Define quantum coherence and decoherence.', a: 'Coherence is preservation of relative phase across superposition states; decoherence is phase loss caused by interaction with the environment.', tag: 'Verified Exam Pattern' },
    ],
    fiveAndTenMark: [
      {
        marks: '10 Marks',
        tag: 'Verified Exam Pattern',
        q: 'Explain the transition from classical to quantum physics with blackbody radiation and photoelectric effect.',
        outline: '1. Core classical postulates (determinism, continuity, wave-particle split).\n2. Ultraviolet catastrophe and Planck quantization E = nhf.\n3. Photoelectric threshold frequency and Einstein equation hf = φ + KE_max.\n4. Diagram of stopping potential vs frequency + atomic line spectra.',
      },
      {
        marks: '10 Marks',
        tag: 'Verified Exam Pattern',
        q: 'Derive the 1D Time-Independent Schrödinger Wave Equation and find energy eigenvalues for a particle in an infinite potential well.',
        outline: '1. Start with E = p²/2m + V(x) and substitute operator p̂ = −iħ(d/dx).\n2. State Born conditions and boundary conditions ψ(0)=ψ(L)=0.\n3. Solve d²ψ/dx² + k²ψ = 0 to yield k = nπ/L.\n4. Obtain Eₙ = n²h²/(8mL²) and normalized ψₙ(x) = √(2/L) sin(nπx/L).',
      },
      {
        marks: '5 Marks',
        tag: 'AI Practice',
        q: 'Explain superposition, relative phase, and Bell-state entanglement for a 2-qubit system.',
        outline: 'Write |ψ⟩ = α|0⟩ + β|1⟩, compare |+⟩ and |−⟩ interference under H gate, write H + CNOT circuit producing (|00⟩+|11⟩)/√2, and show measurement correlation.',
      },
    ],
    unsolvedPractice: [
      'Calculate the kinetic energy (in eV) of a photon having wavelength 320 nm incident on sodium metal (φ = 2.28 eV).',
      'An electron is confined within a 1D quantum dot of length L = 0.5 nm. Calculate its n=1 and n=3 energy levels in eV.',
      'Check normalization for |ψ⟩ = (1/√5)|0⟩ + (2i/√5)|1⟩ and compute measurement probabilities P(0) and P(1).',
    ],
  },
};

export function findVerifiedBenchmarkUnit(subject, unit) {
  const name = `${subject?.name || ''} ${subject?.code || ''}`.toLowerCase();
  const uTitle = `${unit?.unitNumber || ''} ${unit?.title || ''} ${unit?.topicTitle || ''}`.toLowerCase();

  const isIqtaUnit1 =
    (name.includes('iqta') || name.includes('quantum technolog')) &&
    (uTitle.includes('unit 1') || uTitle.includes('unit i') || uTitle.includes('classical') || uTitle.includes('quantum theory'));

  if (isIqtaUnit1) {
    return IQTA_UNIT_1_BENCHMARK;
  }

  // Also serve as verified reference for BS103 Engineering Physics Unit 3 (Quantum Mechanics & Computing)
  const isEngPhysicsQuantum =
    (name.includes('engineering physics') || name.includes('bs103')) &&
    uTitle.includes('quantum');

  if (isEngPhysicsQuantum) {
    return {
      ...IQTA_UNIT_1_BENCHMARK,
      id: `${subject?.id || 'bs103'}::${unit?.id || 'unit-3'}`,
      subject_id: subject?.id || 'bs103',
      subject_code: subject?.code || 'BS103',
      subject_name: subject?.name || 'Engineering Physics',
      unit_id: unit?.id || 'unit-3',
      unit_number: unit?.unitNumber || 'Unit 3',
      unit_title: unit?.topicTitle || unit?.title || 'Introduction to Quantum Mechanics & Quantum Computing',
    };
  }

  return null;
}
