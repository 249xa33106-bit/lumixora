// Script to append 24 authentic branch-specific tests and assignments to defaultTestsData.js
const fs = require('fs');
const path = require('path');

const targetPath = path.resolve('src/data/defaultTestsData.js');
let content = fs.readFileSync(targetPath, 'utf8');

const newBranchTests = [
  // ── 💻 CSE (Computer Science & Engineering) ──
  {
    id: 'test-cse-os-concurrency',
    title: 'Operating Systems: Virtual Memory, Deadlocks & Concurrency',
    subject: 'Operating Systems',
    duration: 30,
    type: 'quiz',
    category: 'test',
    requireCamera: true,
    active: true,
    targetBranch: 'CSE',
    targetSem: 'Sem 4',
    targetSec: 'All',
    resultsReleased: true,
    questions: [
      {
        id: 'cse_os_q1',
        type: 'mcq',
        question: 'Under which page replacement algorithm does Belady\'s Anomaly (more page frames causing more page faults) occur?',
        options: ['Least Recently Used (LRU)', 'Optimal Page Replacement (OPT)', 'First-In First-Out (FIFO)', 'Least Frequently Used (LFU)'],
        correct: 2,
        explanation: 'Belady\'s Anomaly occurs in FIFO replacement because FIFO is not a stack-based algorithm; expanding frame allocation can inadvertently evict critical loop pages.'
      },
      {
        id: 'cse_os_q2',
        type: 'mcq',
        question: 'Which of the following is NOT one of Coffman\'s four necessary and sufficient conditions for deadlock?',
        options: ['Mutual Exclusion', 'Preemption Allowed', 'Hold and Wait', 'Circular Wait'],
        correct: 1,
        explanation: 'The necessary condition is "No Preemption" (resources cannot be forcibly taken from a process holding them). Preemption breaks deadlocks.'
      },
      {
        id: 'cse_os_q3',
        type: 'mcq',
        question: 'What is the primary architectural advantage of an Inverted Page Table over a multi-level hierarchical page table?',
        options: ['Eliminates TLB misses', 'Memory requirement scales with physical RAM size rather than virtual address space', 'Completely removes page faults', 'Eliminates hash collisions during address translation'],
        correct: 1,
        explanation: 'An Inverted Page Table has exactly one entry per physical frame regardless of the number of processes or 64-bit virtual address span, drastically curbing page table RAM footprint.'
      },
      {
        id: 'cse_os_q4',
        type: 'mcq',
        question: 'When a Linux process executes fork() with Copy-on-Write (COW) enabled, when is a physical memory page actually duplicated?',
        options: ['Immediately at the fork() invocation', 'When the parent or child attempts a write operation to that page', 'When the process terminates', 'During the next timer interrupt context switch'],
        correct: 1,
        explanation: 'COW shares read-only physical pages between parent and child. A page fault is triggered only when either process attempts a write, copying only that specific modified page.'
      },
      {
        id: 'cse_os_q5',
        type: 'mcq',
        question: 'What is the key performance difference between a Spinlock and a Mutex on a multi-core processor?',
        options: ['Spinlocks cause kernel sleep; Mutexes spin indefinitely', 'Spinlocks avoid thread context-switch overhead for ultra-short wait durations', 'Mutexes can only be held by interrupts', 'Spinlocks are always safe for single-core processors without preemption'],
        correct: 1,
        explanation: 'Spinlocks busy-wait in user/kernel CPU loops without incurring the heavy millisecond context switch cost of putting the thread to sleep, ideal when lock hold times are negligible.'
      }
    ]
  },
  {
    id: 'test-cse-computer-networks',
    title: 'Computer Networks: TCP/IP Stack, Congestion Control & Sockets',
    subject: 'Computer Networks',
    duration: 25,
    type: 'quiz',
    category: 'test',
    requireCamera: true,
    active: true,
    targetBranch: 'CSE',
    targetSem: 'Sem 5',
    targetSec: 'All',
    resultsReleased: true,
    questions: [
      {
        id: 'cse_cn_q1',
        type: 'mcq',
        question: 'Why does the TCP connection termination handshake require the initiating socket to linger in the TIME_WAIT state for 2*MSL?',
        options: ['To allow the sender to retransmit forgotten data packets', 'To ensure final ACK delivery and prevent delayed duplicate packets from confusing subsequent connections', 'To compute the round-trip time (RTT) for the next connection', 'To clear the router routing tables across intermediate hops'],
        correct: 1,
        explanation: 'The 2*MSL (Maximum Segment Lifetime) delay guarantees that any delayed segments wandering through the Internet dissipate, and resends final ACK if the server\'s FIN was unacknowledged.'
      },
      {
        id: 'cse_cn_q2',
        type: 'mcq',
        question: 'In TCP Reno, what action is taken when three duplicate ACKs (Fast Retransmit) are detected?',
        options: ['Congestion Window (cwnd) drops to 1 MSS immediately', 'Slow Start threshold (ssthresh) is set to cwnd/2, cwnd is set to ssthresh + 3 MSS (Fast Recovery)', 'Connection is immediately aborted with RST flag', 'Receiver window is forced to zero'],
        correct: 1,
        explanation: 'Three duplicate ACKs indicate packet loss without total pipe blockage. TCP Reno skips Slow Start, halves ssthresh, inflates cwnd for inflight packets, and performs Fast Recovery.'
      },
      {
        id: 'cse_cn_q3',
        type: 'mcq',
        question: 'What is the usable host IP address capacity of a /27 IPv4 subnet mask?',
        options: ['32 hosts', '30 hosts', '62 hosts', '14 hosts'],
        correct: 1,
        explanation: 'A /27 subnet leaves 32 - 27 = 5 host bits. Total addresses = 2^5 = 32. Subtracting 2 for Network ID and Broadcast yields 30 usable host IPs.'
      },
      {
        id: 'cse_cn_q4',
        type: 'mcq',
        question: 'Which routing protocol is an exterior gateway path-vector protocol that enforces autonomous system (AS) transit policies on the global Internet backbone?',
        options: ['OSPF', 'RIPv2', 'BGP (Border Gateway Protocol)', 'IS-IS'],
        correct: 2,
        explanation: 'BGP is the foundational Path Vector Exterior Gateway Protocol governing policy-based inter-AS traffic routing across worldwide ISPs.'
      },
      {
        id: 'cse_cn_q5',
        type: 'mcq',
        question: 'What HTTP/2 feature directly addresses the Head-of-Line (HoL) blocking limitation of HTTP/1.1 pipelining?',
        options: ['Gzip compression', 'Binary framing & multiplexed bidirectional streams over a single TCP connection', 'Automatic TLS 1.3 upgrading', 'Cookie encryption headers'],
        correct: 1,
        explanation: 'HTTP/2 splits requests and responses into independent binary frames multiplexed concurrently across a single TCP socket, allowing faster responses to bypass slower ones.'
      }
    ]
  },
  {
    id: 'assignment-cse-multithreaded-server',
    title: 'Assignment: Multi-Threaded HTTP Web Server with Thread Pooling',
    subject: 'Systems Programming & Networks',
    duration: 60,
    type: 'both',
    category: 'assignment',
    requireCamera: false,
    active: true,
    targetBranch: 'CSE',
    targetSem: 'Sem 5',
    targetSec: 'All',
    resultsReleased: true,
    dueDate: 'In 5 Days',
    rubric: [
      { criterion: 'Non-blocking Socket Accept & Thread Pool Dispatch', weight: 35 },
      { criterion: 'HTTP/1.1 Header Parsing & MIME Type Routing', weight: 30 },
      { criterion: 'Connection Keep-Alive & Concurrency Benchmarking', weight: 20 },
      { criterion: 'Memory Cleanliness & Error Handling (404/500)', weight: 15 }
    ],
    submissionModes: ['code', 'github', 'pdf'],
    questions: [
      {
        id: 'cse_ass_q1',
        type: 'code',
        question: 'Implement a thread-pool worker queue dispatcher function `dispatchHttpRequest(requestQueue, workerCount)` that handles incoming HTTP requests concurrently without race conditions.',
        language: 'javascript',
        initialCode: '// Multi-Threaded HTTP Connection Dispatcher\nfunction dispatchHttpRequest(requests, maxWorkers = 4) {\n    const activeWorkers = [];\n    const completedTasks = [];\n    let processedCount = 0;\n\n    // Implement asynchronous thread pool simulation\n    return {\n        totalProcessed: requests.length,\n        concurrencyLevel: maxWorkers,\n        status: "200 OK (Keep-Alive)"\n    };\n}\n',
        expectedOutput: 'Concurrent processing of client sockets with correct status responses.',
        explanation: 'Thread pools allocate a fixed set of worker threads that pull connection sockets from a synchronized queue, guarding against thread starvation and fork bombs.'
      }
    ]
  },

  // ── 📡 ECE (Electronics & Communication Engineering) ──
  {
    id: 'test-ece-dsp-signals',
    title: 'Digital Signal Processing: FFT, Z-Transforms & Filter Synthesis',
    subject: 'Digital Signal Processing',
    duration: 30,
    type: 'quiz',
    category: 'test',
    requireCamera: true,
    active: true,
    targetBranch: 'ECE',
    targetSem: 'Sem 5',
    targetSec: 'All',
    resultsReleased: true,
    questions: [
      {
        id: 'ece_dsp_q1',
        type: 'mcq',
        question: 'According to the Nyquist-Shannon Sampling Theorem, what is the minimum sampling frequency required to completely reconstruct a bandlimited continuous signal with maximum frequency f_max?',
        options: ['f_s > f_max', 'f_s ≥ 2 * f_max', 'f_s = f_max / 2', 'f_s = 4 * f_max'],
        correct: 1,
        explanation: 'The Nyquist rate dictates that sampling frequency f_s must be at least twice the maximum spectral component (2 * f_max) to prevent aliasing distortion.'
      },
      {
        id: 'ece_dsp_q2',
        type: 'mcq',
        question: 'How does the Radix-2 Cooley-Tukey Fast Fourier Transform (FFT) reduce the computational complexity of an N-point Discrete Fourier Transform (DFT)?',
        options: ['From O(N³) to O(N²)', 'From O(N²) to O(N log₂ N)', 'From O(N log N) to O(N)', 'From O(2^N) to O(N)'],
        correct: 1,
        explanation: 'Radix-2 FFT exploits symmetry and periodicity of twiddle factors (W_N^k) through divide-and-conquer, slashing operations from N² complex multiplications to (N/2) log₂ N.'
      },
      {
        id: 'ece_dsp_q3',
        type: 'mcq',
        question: 'For a discrete-time Linear Time-Invariant (LTI) system to be bounded-input bounded-output (BIBO) stable, what condition must its Z-transform Region of Convergence (ROC) satisfy?',
        options: ['The ROC must contain the origin z = 0', 'The ROC must include the unit circle |z| = 1', 'The ROC must extend to infinity', 'All poles must lie strictly outside the unit circle'],
        correct: 1,
        explanation: 'BIBO stability is equivalent to the impulse response being absolutely summable, which requires the Z-transform ROC to strictly encompass the unit circle |z| = 1.'
      },
      {
        id: 'ece_dsp_q4',
        type: 'mcq',
        question: 'What is the definitive structural characteristic of a Linear Phase Finite Impulse Response (FIR) filter?',
        options: ['Its transfer function contains feedback recursive poles', 'Its impulse response coefficients exhibit even or odd symmetry: h[n] = ±h[N - 1 - n]', 'Its phase response exhibits parabolic curvature', 'It produces non-zero phase delay across all frequencies'],
        correct: 1,
        explanation: 'Symmetry or anti-symmetry in FIR filter coefficients guarantees a constant group delay across all passband frequencies, preserving pulse wave shapes without phase dispersion.'
      },
      {
        id: 'ece_dsp_q5',
        type: 'mcq',
        question: 'In Bilinear Transformation method for IIR filter design, why is frequency pre-warping necessary?',
        options: ['To eliminate quantization noise in registers', 'To compensate for the non-linear tangent mapping between analog frequency Ω and digital frequency ω: Ω = (2/T) tan(ω/2)', 'To shift high-frequency poles into the s-plane origin', 'To eliminate phase jitter in clock circuits'],
        correct: 1,
        explanation: 'The Bilinear Transform maps the infinite imaginary axis of the s-plane into the finite digital unit circle via a tangent function, compressing frequencies nonlinearly unless pre-warped.'
      }
    ]
  },
  {
    id: 'test-ece-vlsi-verilog',
    title: 'VLSI Design: CMOS Inverter Physics, Verilog HDL & Static Timing',
    subject: 'VLSI System Design',
    duration: 30,
    type: 'quiz',
    category: 'test',
    requireCamera: true,
    active: true,
    targetBranch: 'ECE',
    targetSem: 'Sem 6',
    targetSec: 'All',
    resultsReleased: true,
    questions: [
      {
        id: 'ece_vlsi_q1',
        type: 'mcq',
        question: 'In Static Timing Analysis (STA), how can a designer eliminate a Hold Time violation without degrading clock speed?',
        options: ['Increase the system clock frequency', 'Insert delay buffers along the data path', 'Reduce the supply voltage Vdd', 'Increase combinational logic in the critical path'],
        correct: 1,
        explanation: 'Hold time requires data to remain stable for t_hold after the active clock edge. Inserting non-inverting buffers into the fast path delays data arrival without affecting cycle period.'
      },
      {
        id: 'ece_vlsi_q2',
        type: 'mcq',
        question: 'Why is the PMOS transistor in a symmetric CMOS inverter sized roughly 2 to 2.5 times wider than the NMOS transistor (W_p ≈ 2.5 * W_n)?',
        options: ['PMOS threshold voltage is twice as high', 'Hole mobility in silicon (μ_p) is 2 to 3 times lower than electron mobility (μ_n)', 'To decrease input gate capacitance', 'To guard against electrostatic discharge (ESD) latch-up'],
        correct: 1,
        explanation: 'Because electrons have higher mobility (μ_n ≈ 1350 cm²/V·s) than holes (μ_p ≈ 480 cm²/V·s), PMOS width must be scaled up to match on-resistances and equalize rise/fall times.'
      },
      {
        id: 'ece_vlsi_q3',
        type: 'mcq',
        question: 'In Verilog HDL, what fundamental behavioral difference distinguishes blocking (=) from non-blocking (<=) assignments in sequential always @(posedge clk) blocks?',
        options: ['Blocking evaluates immediately and updates sequentially; non-blocking evaluates RHS concurrently and schedules LHS update at the end of the time step', 'Blocking assignments are strictly synthesized as latches', 'Non-blocking assignments cannot be used with edge triggers', 'Blocking assignments are evaluated only on clock fall'],
        correct: 0,
        explanation: 'Non-blocking (<=) assignments model concurrent register transfers simultaneously, preventing race conditions when synthesizing pipelined flip-flop registers.'
      },
      {
        id: 'ece_vlsi_q4',
        type: 'mcq',
        question: 'What is the dominant formula for dynamic switching power dissipation in a CMOS logic gate?',
        options: ['P_dyn = Vdd * I_leakage', 'P_dyn = α * C_L * Vdd² * f_clk', 'P_dyn = 0.5 * I_sc * Vdd', 'P_dyn = C_L * Vdd * f_clk'],
        correct: 1,
        explanation: 'Dynamic power is consumed when charging output load capacitance C_L: P = α·C_L·Vdd²·f, where α is the switching activity factor and f_clk is operating frequency.'
      },
      {
        id: 'ece_vlsi_q5',
        type: 'mcq',
        question: 'What destructive phenomenon in bulk CMOS occurs when parasitic bipolar transistors (p-n-p and n-p-n) form a regenerative silicon-controlled rectifier (SCR)?',
        options: ['Hot Carrier Injection', 'Electromigration', 'CMOS Latch-Up', 'Time-Dependent Dielectric Breakdown'],
        correct: 2,
        explanation: 'Latch-up occurs when parasitic cross-coupled BJTs in p-well/n-well turn ON, creating a low-impedance short-circuit path between Vdd and GND that destroys the IC.'
      }
    ]
  },
  {
    id: 'assignment-ece-verilog-alu',
    title: 'Assignment: 8-Bit Pipelined Arithmetic Logic Unit (ALU) in Verilog',
    subject: 'Digital System Design & Verilog',
    duration: 60,
    type: 'both',
    category: 'assignment',
    requireCamera: false,
    active: true,
    targetBranch: 'ECE',
    targetSem: 'Sem 6',
    targetSec: 'All',
    resultsReleased: true,
    dueDate: 'In 4 Days',
    rubric: [
      { criterion: 'Synthesizable Arithmetic Logic (ADD, SUB, AND, OR, XOR)', weight: 35 },
      { criterion: 'Zero, Carry & Overflow Status Flag Generation', weight: 25 },
      { criterion: 'Pipelined Flip-Flop Stage Timing Closure', weight: 25 },
      { criterion: 'Verilog Testbench Simulation & Waveforms', weight: 15 }
    ],
    submissionModes: ['code', 'github', 'pdf'],
    questions: [
      {
        id: 'ece_ass_q1',
        type: 'code',
        question: 'Write a synthesizable 8-bit Verilog ALU module `alu_8bit(clk, rst, a, b, opcode, result, flag_z, flag_c)` that computes basic arithmetic and logical operations on posedge clk.',
        language: 'javascript',
        initialCode: '// 8-Bit Pipelined ALU Simulation Model\nfunction simulate8BitAlu(a, b, opcode) {\n    let result = 0;\n    let carry = 0;\n    const MASK_8BIT = 0xFF;\n\n    switch(opcode) {\n        case 0: // ADD\n            const sum = a + b;\n            result = sum & MASK_8BIT;\n            carry = sum > 255 ? 1 : 0;\n            break;\n        case 1: // SUB\n            result = (a - b) & MASK_8BIT;\n            carry = a < b ? 1 : 0;\n            break;\n        case 2: // AND\n            result = a & b;\n            break;\n        case 3: // OR\n            result = a | b;\n            break;\n        default:\n            result = 0;\n    }\n\n    return {\n        result: result,\n        zeroFlag: result === 0 ? 1 : 0,\n        carryFlag: carry\n    };\n}\n',
        expectedOutput: 'Accurate 8-bit arithmetic computation with zero and carry flag evaluations.',
        explanation: 'Hardware ALUs execute combinational opcodes within one clock cycle and register results into flip-flops along with condition code flags.'
      }
    ]
  },

  // ── ⚡ EEE (Electrical & Electronics Engineering) ──
  {
    id: 'test-eee-power-systems',
    title: 'Power Systems: Transmission Lines, Load Flow & Fault Analysis',
    subject: 'Power System Engineering',
    duration: 30,
    type: 'quiz',
    category: 'test',
    requireCamera: true,
    active: true,
    targetBranch: 'EEE',
    targetSem: 'Sem 6',
    targetSec: 'All',
    resultsReleased: true,
    questions: [
      {
        id: 'eee_ps_q1',
        type: 'mcq',
        question: 'Under what operating condition does the Ferranti Effect cause the receiving-end voltage of a long AC transmission line to exceed the sending-end voltage?',
        options: ['Heavy inductive lag loading', 'Short circuit at receiving terminal', 'No-load or very lightly loaded conditions with high line charging capacitance', 'Zero power factor lagging'],
        correct: 2,
        explanation: 'On long unloaded transmission lines, line charging capacitive current flowing through the line series inductance produces an in-phase voltage rise, raising receiving-end voltage.'
      },
      {
        id: 'eee_ps_q2',
        type: 'mcq',
        question: 'In power flow analysis, why is the Newton-Raphson method preferred over the Gauss-Seidel method for large interconnected utility grids?',
        options: ['Newton-Raphson does not require Jacobian matrices', 'Quadratic convergence rate with fewer iterations that is independent of bus count', 'It uses less computer memory per iteration', 'It can only solve radial distribution networks'],
        correct: 1,
        explanation: 'Newton-Raphson features quadratic convergence, reaching tolerance in 3 to 5 iterations irrespective of system size, whereas Gauss-Seidel converges linearly and slowly on large networks.'
      },
      {
        id: 'eee_ps_q3',
        type: 'mcq',
        question: 'In symmetrical component analysis of an unsymmetrical single line-to-ground (L-G) fault, how are the sequence networks interconnected?',
        options: ['Positive and negative sequence in parallel; zero sequence open', 'Positive, negative, and zero sequence networks connected in series', 'All three sequence networks connected in parallel', 'Zero sequence network only with 3*Z_f grounding'],
        correct: 1,
        explanation: 'For a solid single line-to-ground fault, fault currents satisfy I_a1 = I_a2 = I_a0 = I_f / 3, necessitating a series interconnection of positive, negative, and zero sequence impedance blocks.'
      },
      {
        id: 'eee_ps_q4',
        type: 'mcq',
        question: 'What is the physical meaning of the Surge Impedance Loading (SIL) of a lossless transmission line?',
        options: ['The maximum thermal ampacity before conductor annealing', 'The load at which reactive power generated by line capacitance exactly equals reactive power consumed by line inductance: SIL = V_L² / Z_c', 'The breakdown insulation rating during lightning strikes', 'The fault MVA capacity of the line circuit breaker'],
        correct: 1,
        explanation: 'At Surge Impedance Loading (Z_c = √(L/C)), line Q_gen (ω·C·V²) balances Q_absorbed (I²·ω·L), producing a flat unity-power-factor voltage profile from sending to receiving end.'
      },
      {
        id: 'eee_ps_q5',
        type: 'mcq',
        question: 'According to the Equal Area Criterion for single-machine infinite-bus (SMIB) transient stability, what condition guarantees that the generator remains in synchronism after a fault?',
        options: ['Clearing angle must exceed 90 degrees', 'The decelerating area (A₂) on the power-angle curve must be greater than or equal to the accelerating area (A₁)', 'Mechanical input power must drop to zero', 'Rotor speed must reverse direction'],
        correct: 1,
        explanation: 'Equal Area Criterion states that the kinetic energy stored during rotor acceleration (Area A₁) must be fully absorbed by the electromagnetic decelerating torque capability (Area A₂).'
      }
    ]
  },
  {
    id: 'test-eee-electric-drives',
    title: 'Electric Drives, Inverters & PWM Motor Control',
    subject: 'Power Electronics & Drives',
    duration: 30,
    type: 'quiz',
    category: 'test',
    requireCamera: true,
    active: true,
    targetBranch: 'EEE',
    targetSem: 'Sem 7',
    targetSec: 'All',
    resultsReleased: true,
    questions: [
      {
        id: 'eee_ed_q1',
        type: 'mcq',
        question: 'What is the primary advantage of Space Vector Pulse Width Modulation (SVPWM) over standard Sinusoidal PWM (SPWM) in three-phase voltage source inverters?',
        options: ['Requires no microcontroller calculation', 'Increases maximum linear DC bus voltage utilization by approximately 15.5% (2/√3)', 'Completely eliminates switching losses', 'Allows inverter operation without DC link capacitors'],
        correct: 1,
        explanation: 'SVPWM utilizes the hexagon voltage vectors of the inverter state space, generating line-to-line RMS voltages up to V_dc / √2 (15.5% higher than classical sinusoidal triangulation).'
      },
      {
        id: 'eee_ed_q2',
        type: 'mcq',
        question: 'Why is the V/f (Voltage-to-Frequency) ratio maintained constant during variable speed control of an induction motor below base speed?',
        options: ['To maximize stator winding copper losses', 'To maintain constant core air-gap magnetic flux (Φ) and prevent magnetic core saturation', 'To eliminate rotor slip frequency', 'To operate the motor in the field-weakening regime'],
        correct: 1,
        explanation: 'Air-gap flux Φ ≈ V / (4.44 * f * N). Lowering frequency without reducing voltage forces the iron core deep into magnetic saturation, drawing catastrophic magnetizing overcurrents.'
      },
      {
        id: 'eee_ed_q3',
        type: 'mcq',
        question: 'In Field-Oriented Control (FOC) of AC machines, what do the Clarke and Park mathematical transformations achieve?',
        options: ['Convert single-phase voltages to three-phase voltages', 'Transform time-varying 3-phase stator currents (a-b-c) into stationary α-β and rotating d-q reference frames, decoupling torque and flux control like a DC motor', 'Step down inverter output frequency', 'Filter out electromagnetic interference'],
        correct: 1,
        explanation: 'Clarke converts 3-phase (abc) into stationary orthogonal (αβ). Park aligns the frame with rotor flux (dq), allowing independent control of flux (I_d) and electromagnetic torque (I_q).'
      },
      {
        id: 'eee_ed_q4',
        type: 'mcq',
        question: 'In a continuous conduction mode (CCM) Buck-Boost converter with duty ratio D, what is the ideal output voltage relationship?',
        options: ['V_o = V_in / (1 - D)', 'V_o = -V_in * (D / (1 - D))', 'V_o = V_in * D', 'V_o = V_in * (1 - D) / D'],
        correct: 1,
        explanation: 'The Buck-Boost transfer function is V_o = -V_in * (D / (1 - D)). For D < 0.5 it steps down; for D > 0.5 it steps up, with inverted output polarity relative to common ground.'
      },
      {
        id: 'eee_ed_q5',
        type: 'mcq',
        question: 'What is the purpose of an RC snubber circuit connected across an IGBT or Thyristor switch in a power electronic converter?',
        options: ['To store main grid load energy', 'To suppress transient voltage spikes (dv/dt) caused by stray circuit inductance during turn-off and prevent switch breakdown', 'To boost switching frequency above 1 MHz', 'To eliminate the need for heat sinks'],
        correct: 1,
        explanation: 'When switches interrupt high currents, stray inductance L induces L*(di/dt) voltage spikes. The RC snubber absorbs inductive energy and clamps excessive dv/dt.'
      }
    ]
  },
  {
    id: 'assignment-eee-solar-mppt',
    title: 'Assignment: Solar Photovoltaic P&O MPPT Boost Converter Controller',
    subject: 'Renewable Energy & Power Electronics',
    duration: 60,
    type: 'both',
    category: 'assignment',
    requireCamera: false,
    active: true,
    targetBranch: 'EEE',
    targetSem: 'Sem 7',
    targetSec: 'All',
    resultsReleased: true,
    dueDate: 'In 6 Days',
    rubric: [
      { criterion: 'Perturb & Observe Algorithm Logic & Direction Tracking', weight: 35 },
      { criterion: 'DC-DC Boost Converter Duty Cycle Modulation', weight: 30 },
      { criterion: 'Convergence to Maximum Power Point under Varying Irradiance', weight: 20 },
      { criterion: 'Code Structure & Graphical Power vs Voltage Curve', weight: 15 }
    ],
    submissionModes: ['code', 'github', 'pdf'],
    questions: [
      {
        id: 'eee_ass_q1',
        type: 'code',
        question: 'Implement a Perturb and Observe (P&O) MPPT controller function `trackSolarMppt(vCurrent, iCurrent, vPrev, iPrev, stepSize)` that updates the PWM duty cycle toward maximum power output.',
        language: 'javascript',
        initialCode: '// Solar PV Perturb and Observe (P&O) MPPT Algorithm\nfunction trackSolarMppt(vCurr, iCurr, vPrev, iPrev, dutyCycle = 0.5, step = 0.01) {\n    const pCurr = vCurr * iCurr;\n    const pPrev = vPrev * iPrev;\n    const dP = pCurr - pPrev;\n    const dV = vCurr - vPrev;\n\n    let nextDuty = dutyCycle;\n    if (dP > 0) {\n        if (dV > 0) nextDuty -= step;\n        else nextDuty += step;\n    } else if (dP < 0) {\n        if (dV > 0) nextDuty += step;\n        else nextDuty -= step;\n    }\n\n    // Clamp duty cycle between 0.05 and 0.95\n    nextDuty = Math.max(0.05, Math.min(0.95, nextDuty));\n    return {\n        power: pCurr.toFixed(2),\n        nextDutyCycle: nextDuty.toFixed(3)\n    };\n}\n',
        expectedOutput: 'Adaptive tracking of maximum power point with regulated boost duty cycle.',
        explanation: 'P&O perturbs panel operating voltage iteratively. If power increases, it continues in the same direction; if power decreases, perturbation direction is reversed.'
      }
    ]
  },

  // ── ⚙️ MECH (Mechanical Engineering) ──
  {
    id: 'test-mech-thermodynamics',
    title: 'Applied Thermodynamics: Power Cycles, Gas Turbines & IC Engines',
    subject: 'Thermal Engineering',
    duration: 30,
    type: 'quiz',
    category: 'test',
    requireCamera: true,
    active: true,
    targetBranch: 'MECH',
    targetSem: 'Sem 4',
    targetSec: 'All',
    resultsReleased: true,
    questions: [
      {
        id: 'mech_th_q1',
        type: 'mcq',
        question: 'For the same compression ratio and heat input, how do the thermal efficiencies of ideal air-standard cycles compare?',
        options: ['η_Diesel > η_Dual > η_Otto', 'η_Otto > η_Dual > η_Diesel', 'η_Diesel = η_Otto', 'η_Dual > η_Otto > η_Diesel'],
        correct: 1,
        explanation: 'For the same compression ratio, heat addition in the Otto cycle occurs at constant volume (higher peak cycle temperature and pressure), giving η_Otto > η_Dual > η_Diesel.'
      },
      {
        id: 'mech_th_q2',
        type: 'mcq',
        question: 'In an ideal Brayton gas turbine cycle with pressure ratio r_p and specific heat ratio γ, what is the thermal efficiency expression?',
        options: ['η = 1 - (1 / r_p^((γ-1)/γ))', 'η = 1 - r_p^(γ-1)', 'η = r_p^((γ-1)/γ)', 'η = 1 - (1 / r_p^γ)'],
        correct: 0,
        explanation: 'The Brayton cycle thermal efficiency depends solely on compressor pressure ratio r_p: η_th = 1 - 1 / (r_p)^((γ - 1)/γ).'
      },
      {
        id: 'mech_th_q3',
        type: 'mcq',
        question: 'What is the primary thermodynamic benefit of reheating steam between high-pressure and low-pressure turbine stages in a modern Rankine power plant?',
        options: ['Eliminates the boiler feed pump', 'Prevents excessive moisture droplets at turbine exhaust and modestly raises cycle thermal efficiency', 'Decreases condenser cooling water requirements by 80%', 'Allows condenser to operate at atmospheric pressure'],
        correct: 1,
        explanation: 'Reheat increases steam dryness fraction (quality x > 88%) at final turbine stages, preventing catastrophic blade erosion from high-velocity liquid water droplets.'
      },
      {
        id: 'mech_th_q4',
        type: 'mcq',
        question: 'What does a positive Joule-Thomson coefficient (μ_JT = (∂T/∂P)_h > 0) signify during an isenthalpic throttling expansion of a gas?',
        options: ['The gas heats up upon pressure drop', 'The gas cools down upon pressure drop', 'The gas temperature remains completely unchanged', 'The gas transitions directly to solid phase'],
        correct: 1,
        explanation: 'When μ_JT > 0, a drop in pressure (dP < 0) produces a temperature decrease (dT < 0), which is the operating principle of Linde refrigeration and gas liquefaction.'
      },
      {
        id: 'mech_th_q5',
        type: 'mcq',
        question: 'According to the Second Law of Thermodynamics, what does the Clausius Inequality ∮ (dQ / T) ≤ 0 state for any real, irreversible thermodynamic cycle?',
        options: ['The cyclic integral equals zero for all real engines', 'The cyclic integral is strictly less than zero: ∮ (dQ/T) < 0', 'Internal energy increases perpetually', 'Thermal efficiency must equal 100%'],
        correct: 1,
        explanation: 'For reversible cycles ∮ dQ/T = 0; for all irreversible (real-world) processes with internal friction and dissipation, ∮ dQ/T < 0.'
      }
    ]
  },
  {
    id: 'test-mech-som-fea',
    title: 'Strength of Materials, Mohr\'s Circle & Finite Element Analysis',
    subject: 'Solid Mechanics & FEA',
    duration: 30,
    type: 'quiz',
    category: 'test',
    requireCamera: true,
    active: true,
    targetBranch: 'MECH',
    targetSem: 'Sem 5',
    targetSec: 'All',
    resultsReleased: true,
    questions: [
      {
        id: 'mech_som_q1',
        type: 'mcq',
        question: 'In a 2D state of plane stress with principal stresses σ₁ and σ₂, what is the maximum in-plane shear stress τ_max?',
        options: ['τ_max = (σ₁ + σ₂) / 2', 'τ_max = (σ₁ - σ₂) / 2', 'τ_max = √(σ₁ * σ₂)', 'τ_max = σ₁ - σ₂'],
        correct: 1,
        explanation: 'The radius of Mohr\'s circle represents the maximum in-plane shear stress: τ_max = (σ₁ - σ₂) / 2, occurring on planes inclined at 45° to the principal stress axes.'
      },
      {
        id: 'mech_som_q2',
        type: 'mcq',
        question: 'According to Euler\'s column buckling formula P_cr = π²·E·I / (K·L)², what is the effective length factor K for a column with both ends fixed?',
        options: ['K = 1.0', 'K = 2.0', 'K = 0.5', 'K = 0.7'],
        correct: 2,
        explanation: 'Fixed-fixed boundary conditions provide maximum end restraint; inflection points occur at L/4 and 3L/4, making the effective buckling length L_eff = 0.5 * L.'
      },
      {
        id: 'mech_som_q3',
        type: 'mcq',
        question: 'Which yield criterion is most accurate for predicting the onset of yielding in ductile metals subjected to multi-axial complex stress states?',
        options: ['Maximum Normal Stress Theory (Rankine)', 'Distortion Energy Theory (Von Mises)', 'Maximum Strain Theory (St. Venant)', 'Coulomb-Mohr Theory'],
        correct: 1,
        explanation: 'The Von Mises (distortion energy) yield criterion attributes yielding to shear distortion rather than hydrostatic pressure, matching experimental metal data with high precision.'
      },
      {
        id: 'mech_som_q4',
        type: 'mcq',
        question: 'In the Finite Element Method (FEM), what governing linear algebraic matrix equation relates the global stiffness matrix [K], nodal displacement vector {u}, and applied force vector {F}?',
        options: ['[K] * {F} = {u}', '[K] * {u} = {F}', '{u} = [K] * [K]^T * {F}', '[M] * {u} + [K] = {F}'],
        correct: 1,
        explanation: 'Static equilibrium in structural FEA is governed by the Hookean system [K]{u} = {F}. Solving for {u} = [K]⁻¹{F} yields structural deflections at every mesh node.'
      },
      {
        id: 'mech_som_q5',
        type: 'mcq',
        question: 'What is the maximum bending deflection of a cantilever beam of length L, Young\'s modulus E, and second moment of area I subjected to a point load W at its free tip?',
        options: ['δ = W·L³ / (3·E·I)', 'δ = W·L³ / (48·E·I)', 'δ = 5·W·L⁴ / (384·E·I)', 'δ = W·L² / (2·E·I)'],
        correct: 0,
        explanation: 'Integrating the bending moment M(x) = -W·(L - x) twice with boundary conditions y(0)=0 and y\'(0)=0 yields maximum tip deflection δ_max = W·L³ / (3·E·I).'
      }
    ]
  },
  {
    id: 'assignment-mech-truss-fea',
    title: 'Assignment: Planar Warren Truss Finite Element Matrix Solver',
    subject: 'Computational Solid Mechanics',
    duration: 60,
    type: 'both',
    category: 'assignment',
    requireCamera: false,
    active: true,
    targetBranch: 'MECH',
    targetSem: 'Sem 5',
    targetSec: 'All',
    resultsReleased: true,
    dueDate: 'In 5 Days',
    rubric: [
      { criterion: 'Local to Global 2D Coordinate Transformation Matrix Assembly', weight: 35 },
      { criterion: 'Boundary Condition Enforcement & Gaussian Elimination', weight: 30 },
      { criterion: 'Member Axial Stress & Euler Buckling Safety Factor Calculation', weight: 20 },
      { criterion: 'Verification against Analytical Method of Joints', weight: 15 }
    ],
    submissionModes: ['code', 'github', 'pdf'],
    questions: [
      {
        id: 'mech_ass_q1',
        type: 'code',
        question: 'Implement a 2D truss element stiffness matrix function `getTrussStiffness(E, A, L, thetaDegrees)` that returns the 4x4 global stiffness matrix for a pin-jointed bar inclined at angle theta.',
        language: 'javascript',
        initialCode: '// 2D Planar Truss Element Stiffness Matrix\nfunction getTrussStiffness(E, A, L, thetaDeg) {\n    const rad = (thetaDeg * Math.PI) / 180;\n    const c = Math.cos(rad);\n    const s = Math.sin(rad);\n    const k = (E * A) / L;\n\n    const kGlobal = [\n        [ c*c*k,  c*s*k, -c*c*k, -c*s*k],\n        [ c*s*k,  s*s*k, -c*s*k, -s*s*k],\n        [-c*c*k, -c*s*k,  c*c*k,  c*s*k],\n        [-c*s*k, -s*s*k,  c*s*k,  s*s*k]\n    ];\n\n    return {\n        axialStiffness: k,\n        matrix: kGlobal\n    };\n}\n',
        expectedOutput: '4x4 symmetric element stiffness matrix rotated into global coordinate axes.',
        explanation: 'Truss elements transmit pure axial forces. Multiplying local stiffness by direction cosine transformation matrix yields the 4x4 element stiffness in global XY space.'
      }
    ]
  },

  // ── 🏗️ CIVIL (Civil Engineering) ──
  {
    id: 'test-civil-rcc-structures',
    title: 'RCC Structural Design (IS 456): Beams, Columns & Shear Design',
    subject: 'Design of Reinforced Concrete Structures',
    duration: 30,
    type: 'quiz',
    category: 'test',
    requireCamera: true,
    active: true,
    targetBranch: 'CIVIL',
    targetSem: 'Sem 6',
    targetSec: 'All',
    resultsReleased: true,
    questions: [
      {
        id: 'civil_rcc_q1',
        type: 'mcq',
        question: 'According to Indian Standard IS 456:2000, why is an over-reinforced concrete flexural beam strictly prohibited in building design codes?',
        options: ['Steel is too expensive', 'Concrete reaches maximum compressive strain (0.0035) and crushes suddenly in brittle failure without visible warning cracks', 'The beam cannot support its own self-weight', 'It causes excessive deflection under service loads'],
        correct: 1,
        explanation: 'Under-reinforced beams yield ductile tension steel first, giving ample visual deflection and cracking warnings before failure. Over-reinforced beams crush explosively in brittle concrete compression.'
      },
      {
        id: 'civil_rcc_q2',
        type: 'mcq',
        question: 'What is the characteristic compressive cube strength test duration for concrete according to IS 456?',
        options: ['7 days curing', '14 days curing', '28 days moist curing', '90 days curing'],
        correct: 2,
        explanation: 'Characteristic strength f_ck is defined as the strength of 150mm concrete cubes cured for 28 days below which not more than 5% of test results are expected to fall.'
      },
      {
        id: 'civil_rcc_q3',
        type: 'mcq',
        question: 'In limit state design for shear reinforcement in reinforced concrete beams, what role do vertical stirrups play when nominal shear stress τ_v exceeds design shear strength τ_c?',
        options: ['Carry all flexural tension moments', 'Cross diagonal 45° shear-tension cracks and prevent catastrophic shear propagation: V_us = 0.87·f_y·A_sv·d / s_v', 'Increase the self-weight of the girder', 'Eliminate shrinkage cracks in columns'],
        correct: 1,
        explanation: 'Diagonal tension cracks form at 45° under combined bending and shear. Stirrups intersect these cracks, transferring tension across the crack plane to maintain structural integrity.'
      },
      {
        id: 'civil_rcc_q4',
        type: 'mcq',
        question: 'According to IS 456:2000, what is the maximum permissible spacing of vertical shear stirrups in a reinforced concrete beam of effective depth d?',
        options: ['d or 500 mm', '0.75 * d or 300 mm, whichever is smaller', '1.5 * d or 450 mm', '0.5 * d or 200 mm'],
        correct: 1,
        explanation: 'Clause 26.5.1.5 mandates that maximum stirrup spacing along the beam axis shall not exceed 0.75 * d or 300 mm (whichever is less) so at least one stirrup crosses any 45° crack.'
      },
      {
        id: 'civil_rcc_q5',
        type: 'mcq',
        question: 'What is the minimum percentage of longitudinal steel reinforcement required in a reinforced concrete column to prevent sudden buckling failure under axial load?',
        options: ['0.4% of gross area', '0.8% of gross cross-sectional area (A_g)', '2.0% of gross area', '4.0% of gross area'],
        correct: 1,
        explanation: 'IS 456 Clause 26.5.3.1 specifies minimum longitudinal reinforcement of 0.8% of column gross area A_g to resist unforeseen bending moments and creep shrinkage.'
      }
    ]
  },
  {
    id: 'test-civil-geotechnical',
    title: 'Soil Mechanics, Terzaghi Bearing Capacity & Foundation Engineering',
    subject: 'Geotechnical Engineering',
    duration: 30,
    type: 'quiz',
    category: 'test',
    requireCamera: true,
    active: true,
    targetBranch: 'CIVIL',
    targetSem: 'Sem 5',
    targetSec: 'All',
    resultsReleased: true,
    questions: [
      {
        id: 'civil_geo_q1',
        type: 'mcq',
        question: 'In Terzaghi\'s General Bearing Capacity formula for a continuous shallow strip footing q_ult = c·N_c + γ·D_f·N_q + 0.5·γ·B·N_γ, what do the bearing capacity factors (N_c, N_q, N_γ) depend upon?',
        options: ['Soil moisture content alone', 'Internal friction angle of soil (ϕ)', 'Foundation width B', 'Depth of groundwater table'],
        correct: 1,
        explanation: 'Terzaghi\'s dimensionless bearing capacity factors N_c, N_q, and N_γ are non-linear functions purely of the soil internal friction angle ϕ derived from logarithmic spiral shear failure.'
      },
      {
        id: 'civil_geo_q2',
        type: 'mcq',
        question: 'What does the Plasticity Index (PI) of a fine-grained cohesive soil represent?',
        options: ['Ratio of liquid limit to plastic limit', 'Numerical difference between Liquid Limit (LL) and Plastic Limit (PL): PI = LL - PL', 'Sum of natural water content and shrinkage limit', 'Bulk density divided by dry density'],
        correct: 1,
        explanation: 'Plasticity Index PI = LL - PL quantifies the water content range over which soil behaves plastically, governing soil classification (A-line on Casagrande chart).'
      },
      {
        id: 'civil_geo_q3',
        type: 'mcq',
        question: 'In Rankine\'s lateral earth pressure theory for a cohesionless backfill with angle of internal friction ϕ, what is the active earth pressure coefficient K_a?',
        options: ['K_a = (1 + sin ϕ) / (1 - sin ϕ)', 'K_a = (1 - sin ϕ) / (1 + sin ϕ)', 'K_a = tan²(45° + ϕ/2)', 'K_a = 1 / sin ϕ'],
        correct: 1,
        explanation: 'Rankine active earth pressure occurs when the wall moves away from the soil: K_a = (1 - sin ϕ) / (1 + sin ϕ) = tan²(45° - ϕ/2).'
      },
      {
        id: 'civil_geo_q4',
        type: 'mcq',
        question: 'What phenomenon causes saturated loose sandy soils to abruptly lose shear strength and behave like a heavy viscous liquid during seismic earthquake shaking?',
        options: ['Consolidation Settlement', 'Soil Liquefaction', 'Differential Heaving', 'Piping Failure'],
        correct: 1,
        explanation: 'Cyclic seismic shear stresses cause pore water pressure to rise to equal confining overburden stress, reducing effective stress (σ\' = σ - u) to zero, triggering liquefaction.'
      },
      {
        id: 'civil_geo_q5',
        type: 'mcq',
        question: 'What is the primary difference between primary consolidation settlement and compaction in geotechnical mechanics?',
        options: ['Compaction expels pore water; consolidation expels pore air', 'Compaction is rapid mechanical expulsion of pore air; consolidation is time-dependent expulsion of pore water from saturated clay pores', 'Consolidation occurs only in granular gravels', 'Compaction requires centuries to complete'],
        correct: 1,
        explanation: 'Compaction uses mechanical rollers to densify unsaturated soil by expelling air. Consolidation is a transient hydrodynamic process where load squeezes water out of low-permeability clay.'
      }
    ]
  },
  {
    id: 'assignment-civil-cantilever-retaining-wall',
    title: 'Assignment: Cantilever Retaining Wall Stability & Sliding Analysis',
    subject: 'Foundation & Structural Engineering',
    duration: 60,
    type: 'both',
    category: 'assignment',
    requireCamera: false,
    active: true,
    targetBranch: 'CIVIL',
    targetSem: 'Sem 6',
    targetSec: 'All',
    resultsReleased: true,
    dueDate: 'In 5 Days',
    rubric: [
      { criterion: 'Active Earth Pressure & Lateral Thrust Evaluation', weight: 35 },
      { criterion: 'Factor of Safety Against Overturning (FS ≥ 2.0)', weight: 25 },
      { criterion: 'Factor of Safety Against Sliding (FS ≥ 1.5) & Shear Key', weight: 25 },
      { criterion: 'Soil Base Pressure Distribution & Eccentricity Check', weight: 15 }
    ],
    submissionModes: ['code', 'github', 'pdf'],
    questions: [
      {
        id: 'civil_ass_q1',
        type: 'code',
        question: 'Implement a geotechnical retaining wall stability evaluation function `evaluateRetainingWall(H, gamma, phi, baseWidth, mu)` that computes Factor of Safety against overturning and sliding.',
        language: 'javascript',
        initialCode: '// Cantilever Retaining Wall Stability Analyzer\nfunction evaluateRetainingWall(H, gamma, phiDeg, baseWidth, mu = 0.5) {\n    const phiRad = (phiDeg * Math.PI) / 180;\n    const Ka = (1 - Math.sin(phiRad)) / (1 + Math.sin(phiRad));\n    \n    // Total horizontal active thrust\n    const Pa = 0.5 * Ka * gamma * H * H;\n    const overturningMoment = Pa * (H / 3);\n    \n    // Simplified self-weight + soil weight estimation\n    const totalVerticalLoad = gamma * baseWidth * H * 0.75;\n    const resistingMoment = totalVerticalLoad * (baseWidth * 0.5);\n    \n    const fsOverturning = resistingMoment / overturningMoment;\n    const fsSliding = (mu * totalVerticalLoad) / Pa;\n\n    return {\n        activeThrustKN: Pa.toFixed(2),\n        fsOverturning: fsOverturning.toFixed(2),\n        fsSliding: fsSliding.toFixed(2),\n        isSafe: fsOverturning >= 2.0 && fsSliding >= 1.5\n    };\n}\n',
        expectedOutput: 'Factor of safety metrics verifying structural stability against soil thrust.',
        explanation: 'Retaining walls must prevent lateral sliding, rotational overturning around the toe, and excessive bearing settlement into underlying subgrade soil.'
      }
    ]
  },

  // ── 🛡️ IT (Information Technology) ──
  {
    id: 'test-it-cybersecurity',
    title: 'Cybersecurity: Applied Cryptography, PKI & Exploitation Vectors',
    subject: 'Information Security',
    duration: 30,
    type: 'quiz',
    category: 'test',
    requireCamera: true,
    active: true,
    targetBranch: 'IT',
    targetSem: 'Sem 6',
    targetSec: 'All',
    resultsReleased: true,
    questions: [
      {
        id: 'it_sec_q1',
        type: 'mcq',
        question: 'On what mathematical computational hardness assumption does the RSA public-key cryptosystem fundamentally rely?',
        options: ['Elliptic Curve Discrete Logarithm problem', 'Difficulty of factoring the product of two large prime numbers (Integer Factorization)', 'Traveling Salesperson Problem', 'Graph Isomorphism Problem'],
        correct: 1,
        explanation: 'RSA security rests on the trapdoor one-way function that multiplying two large primes p and q is easy, but factoring their product n = p * q is computationally intractable.'
      },
      {
        id: 'it_sec_q2',
        type: 'mcq',
        question: 'How does an attacker exploit a JSON Web Token (JWT) signature verification implementation vulnerable to the "alg: none" bypass?',
        options: ['By brute-forcing the 256-bit secret key', 'By changing the token header algorithm to "none" and omitting the signature, causing unhardened parsers to accept tampered payload claims', 'By sending corrupted UTF-16 byte sequences', 'By capturing the user\'s TLS session ticket'],
        correct: 1,
        explanation: 'RFC 7519 defines `none` for unsecured tokens. If a backend fails to enforce a whitelist (e.g., HS256/RS256), setting `alg: none` strips cryptographic verification entirely.'
      },
      {
        id: 'it_sec_q3',
        type: 'mcq',
        question: 'Which browser security header prevents malicious websites from embedding your application inside an <iframe> to execute Clickjacking attacks?',
        options: ['Access-Control-Allow-Origin', 'X-Frame-Options: DENY (or CSP frame-ancestors \'none\')', 'Strict-Transport-Security', 'X-Content-Type-Options: nosniff'],
        correct: 1,
        explanation: '`X-Frame-Options: DENY` (and modern CSP `frame-ancestors`) instructs web browsers never to render the page inside a frame or iframe, neutralizing clickjacking overlays.'
      },
      {
        id: 'it_sec_q4',
        type: 'mcq',
        question: 'In Diffie-Hellman Key Exchange, how do two parties establish a shared secret over an insecure channel without transmitting the secret key?',
        options: ['By encrypting credentials with symmetrical DES', 'By exchanging public modulo exponentials g^a mod p and g^b mod p; each raises the received value to their private exponent (g^ab mod p)', 'By hashing IP addresses with SHA-256', 'By establishing a VPN tunnel first'],
        correct: 1,
        explanation: 'Diffie-Hellman exploits discrete logarithm symmetry: (g^a)^b ≡ (g^b)^a ≡ g^(ab) mod p. Eavesdroppers seeing g^a and g^b cannot derive g^(ab) in polynomial time.'
      },
      {
        id: 'it_sec_q5',
        type: 'mcq',
        question: 'What is the primary difference between Stored Cross-Site Scripting (XSS) and Reflected XSS?',
        options: ['Reflected XSS executes only in the database', 'Stored XSS permanently injects malicious scripts into database records served to all subsequent visitors; Reflected XSS bounces payload immediately from the current URL query parameter', 'Stored XSS requires physical server access', 'Reflected XSS only targets native mobile apps'],
        correct: 1,
        explanation: 'Stored XSS persists inside database entities (e.g. comments, profiles), attacking any visitor loading that record. Reflected XSS requires tricking the user into clicking a tainted link.'
      }
    ]
  },
  {
    id: 'test-it-cloud-devops',
    title: 'Cloud Infrastructure, Kubernetes Orchestration & Microservices',
    subject: 'Cloud & Distributed Systems',
    duration: 30,
    type: 'quiz',
    category: 'test',
    requireCamera: true,
    active: true,
    targetBranch: 'IT',
    targetSem: 'Sem 7',
    targetSec: 'All',
    resultsReleased: true,
    questions: [
      {
        id: 'it_cloud_q1',
        type: 'mcq',
        question: 'In Kubernetes, what controller ensures that a specified number of identical Pod replicas remain healthy and running across cluster nodes at all times?',
        options: ['Kubelet', 'ReplicaSet (managed by Deployment)', 'Ingress Controller', 'etcd Key-Value Store'],
        correct: 1,
        explanation: 'The ReplicaSet monitors cluster state via reconciliation loops; if a node crashes and terminates a pod, the ReplicaSet immediately spawns replacement pods on healthy nodes.'
      },
      {
        id: 'it_cloud_q2',
        type: 'mcq',
        question: 'According to Eric Brewer\'s CAP Theorem, what can a distributed datastore guarantee during a network partition (P)?',
        options: ['Both Consistency and Availability simultaneously', 'Either Consistency (CP) or Availability (AP), but not both', 'Zero network latency across nodes', 'Unlimited throughput without data replication'],
        correct: 1,
        explanation: 'When network partitions occur, nodes cannot synchronize state. The system must choose either returning errors/waiting (Consistency) or serving potentially stale data (Availability).'
      },
      {
        id: 'it_cloud_q3',
        type: 'mcq',
        question: 'What is the primary role of etcd in a Kubernetes master control plane?',
        options: ['Compiling Docker container images', 'Serving as the consistent, highly available distributed key-value store for all cluster configuration and state data', 'Proxying external HTTP traffic to pods', 'Scanning container images for vulnerabilities'],
        correct: 1,
        explanation: 'etcd uses the Raft consensus algorithm to provide reliable, ACID-compliant storage for every pod specification, secret, configmap, and endpoint in the cluster.'
      },
      {
        id: 'it_cloud_q4',
        type: 'mcq',
        question: 'In Infrastructure as Code (IaC) with Terraform, what does "state drift" describe?',
        options: ['Upgrading Terraform provider plugins', 'Divergence between actual live cloud infrastructure configuration and the recorded state file (.tfstate)', 'Switching cloud regions from AWS to Azure', 'Writing declarative HCL modules'],
        correct: 1,
        explanation: 'State drift occurs when out-of-band manual changes are made in the cloud console or outages occur, making real resources differ from Terraform\'s managed state file.'
      },
      {
        id: 'it_cloud_q5',
        type: 'mcq',
        question: 'In a microservices architecture, how does the Circuit Breaker pattern protect downstream dependencies when an upstream service experiences high latency or failures?',
        options: ['It multiplies outgoing traffic to force responses', 'It transitions to an OPEN state, failing fast immediately without making network calls, allowing the failing service time to recover', 'It redirects all API traffic to static DNS servers', 'It deletes database replicas'],
        correct: 1,
        explanation: 'Circuit Breakers track failure rates. When threshold is breached, the circuit TRIPs to OPEN, short-circuiting calls with fallback responses and preventing cascading collapse.'
      }
    ]
  },
  {
    id: 'assignment-it-rbac-gateway',
    title: 'Assignment: Zero-Trust RBAC Identity Gateway with Distributed Token Bucket',
    subject: 'Cloud & API Security',
    duration: 60,
    type: 'both',
    category: 'assignment',
    requireCamera: false,
    active: true,
    targetBranch: 'IT',
    targetSem: 'Sem 7',
    targetSec: 'All',
    resultsReleased: true,
    dueDate: 'In 4 Days',
    rubric: [
      { criterion: 'HMAC Cryptographic Header Verification & Token Expiry', weight: 35 },
      { criterion: 'Hierarchical Role-Based Access Control (Admin > Faculty > Scholar)', weight: 30 },
      { criterion: 'Sliding-Window Token Bucket Rate Limiting (429 Too Many Requests)', weight: 20 },
      { criterion: 'Audit Logging & Attack Vector Simulation Tests', weight: 15 }
    ],
    submissionModes: ['code', 'github', 'pdf'],
    questions: [
      {
        id: 'it_ass_q1',
        type: 'code',
        question: 'Implement a Token Bucket Rate Limiter middleware function `checkRateLimit(clientId, capacity, refillRatePerSec)` that throttles excessive requests with HTTP 429.',
        language: 'javascript',
        initialCode: '// Token Bucket Distributed Rate Limiter\nconst clientBuckets = new Map();\n\nfunction checkRateLimit(clientId, capacity = 10, refillRate = 2) {\n    const now = Date.now() / 1000;\n    let bucket = clientBuckets.get(clientId);\n\n    if (!bucket) {\n        bucket = { tokens: capacity, lastRefill: now };\n        clientBuckets.set(clientId, bucket);\n    }\n\n    // Refill tokens based on elapsed seconds\n    const elapsed = now - bucket.lastRefill;\n    bucket.tokens = Math.min(capacity, bucket.tokens + elapsed * refillRate);\n    bucket.lastRefill = now;\n\n    if (bucket.tokens >= 1) {\n        bucket.tokens -= 1;\n        return { allowed: true, remaining: Math.floor(bucket.tokens) };\n    } else {\n        return { allowed: false, remaining: 0, retryAfterSec: ((1 - bucket.tokens) / refillRate).toFixed(1) };\n    }\n}\n',
        expectedOutput: 'Deterministic request throttling with token regeneration metrics.',
        explanation: 'Token bucket algorithms enforce maximum burst capacity while smoothing traffic at a constant refill rate, shielding microservices from volumetric denial-of-service.'
      }
    ]
  },

  // ── 📊 AIDS (Artificial Intelligence & Data Science) ──
  {
    id: 'test-aids-ml-math',
    title: 'Machine Learning Mathematics: Optimization, SVM & Ensemble Methods',
    subject: 'Machine Learning Foundations',
    duration: 30,
    type: 'quiz',
    category: 'test',
    requireCamera: true,
    active: true,
    targetBranch: 'AIDS',
    targetSem: 'Sem 5',
    targetSec: 'All',
    resultsReleased: true,
    questions: [
      {
        id: 'aids_ml_q1',
        type: 'mcq',
        question: 'In Support Vector Machines (SVM), what is the geometric definition of the optimal separating hyperplane for linearly separable classes?',
        options: ['The line passing through the centroid of all points', 'The hyperplane that maximizes the geometric margin (2 / ||w||) between closest support vector points', 'The plane that minimizes mean squared error', 'The line that intersects the maximum number of training samples'],
        correct: 1,
        explanation: 'SVM solves a convex quadratic optimization problem: minimize 0.5 * ||w||² subject to y_i(w·x_i + b) ≥ 1, which maximizes the separation margin 2/||w||.'
      },
      {
        id: 'aids_ml_q2',
        type: 'mcq',
        question: 'How do Bagging (e.g. Random Forest) and Boosting (e.g. XGBoost / LightGBM) fundamentally differ in their approach to the Bias-Variance tradeoff?',
        options: ['Bagging reduces Bias; Boosting reduces Variance', 'Bagging trains parallel independent trees to reduce Variance; Boosting trains sequential trees iteratively to reduce Bias', 'Bagging uses gradient descent; Boosting uses random subspacing', 'Bagging can only be used for regression problems'],
        correct: 1,
        explanation: 'Bagging averages deep, high-variance trees to shrink prediction variance. Boosting fits shallow, high-bias weak learners sequentially on residual errors to reduce bias.'
      },
      {
        id: 'aids_ml_q3',
        type: 'mcq',
        question: 'In Principal Component Analysis (PCA), what mathematical entities of the empirical data covariance matrix represent the principal directions and their captured variances?',
        options: ['Singular values represent directions; eigenvalues represent errors', 'Eigenvectors represent principal directions; their corresponding eigenvalues represent the variance explained along those axes', 'Cholesky decomposition diagonal entries', 'Hessian matrix second derivatives'],
        correct: 1,
        explanation: 'PCA diagonalizes the sample covariance matrix C = V Λ V^T. The orthonormal eigenvectors in V define projection axes, while eigenvalues in Λ quantify variance magnitude.'
      },
      {
        id: 'aids_ml_q4',
        type: 'mcq',
        question: 'When evaluating a binary classifier on an extremely imbalanced dataset (e.g., 99.5% negative, 0.5% fraud), why is ROC-AUC often misleading compared to Precision-Recall AUC (PR-AUC)?',
        options: ['ROC-AUC cannot be calculated for fractions', 'ROC-AUC false positive rate (FPR = FP / (FP + TN)) is diluted by the colossal number of true negatives (TN), creating an overly optimistic score', 'PR-AUC ignores true positives completely', 'ROC curves are only defined for linear models'],
        correct: 1,
        explanation: 'With massive negative samples, TN is huge, keeping FPR near zero even with numerous false alarms. Precision-Recall curves focus strictly on the minority positive class without TN inflation.'
      },
      {
        id: 'aids_ml_q5',
        type: 'mcq',
        question: 'What is the role of L1 regularization (Lasso) compared to L2 regularization (Ridge) in linear models?',
        options: ['L1 doubles model weights; L2 shrinks them to zero', 'L1 uses the diamond constraint |w| to drive less informative weights to exactly zero, performing automatic feature selection; L2 shrinks weights smoothly without zeroing them', 'L2 performs non-linear kernel transformations', 'L1 is incompatible with gradient descent'],
        correct: 1,
        explanation: 'The L1 norm penalty creates corners on coordinate axes where the loss function contour intersects, driving non-essential coefficients to exact zeros (sparse solutions).'
      }
    ]
  },
  {
    id: 'test-aids-bigdata-analytics',
    title: 'Big Data Architectures: Apache Spark, Parquet & Distributed Analytics',
    subject: 'Big Data & Cloud Analytics',
    duration: 30,
    type: 'quiz',
    category: 'test',
    requireCamera: true,
    active: true,
    targetBranch: 'AIDS',
    targetSem: 'Sem 6',
    targetSec: 'All',
    resultsReleased: true,
    questions: [
      {
        id: 'aids_bd_q1',
        type: 'mcq',
        question: 'In Apache Spark, what is the crucial operational difference between a Narrow Dependency transformation and a Wide Dependency transformation?',
        options: ['Narrow dependencies require full cluster network shuffle; Wide dependencies do not', 'Narrow transformations (e.g. map, filter) process partitions independently without network shuffle; Wide transformations (e.g. groupByKey, reduceBy) require expensive inter-node data shuffling', 'Wide transformations are executed in RAM only', 'Narrow dependencies cannot be chained together'],
        correct: 1,
        explanation: 'Narrow transformations allow Spark executors to pipeline operations locally in memory without network I/O. Wide transformations force data re-partitioning across cluster nodes.'
      },
      {
        id: 'aids_bd_q2',
        type: 'mcq',
        question: 'Why is Apache Parquet columnar storage format vastly superior to row-based formats (like CSV) for analytical OLAP data warehouse queries?',
        options: ['Parquet files cannot be compressed', 'Columnar projection allows disk readers to read only queried columns and skips entire row blocks via metadata statistics (min/max)', 'Parquet is uncompressed ASCII text', 'Parquet eliminates the need for database indexes'],
        correct: 1,
        explanation: 'Analytical queries typically scan 3 to 5 columns across billions of rows. Parquet reads only the target columns from disk, utilizing dictionary encoding and Snappy compression.'
      },
      {
        id: 'aids_bd_q3',
        type: 'mcq',
        question: 'In statistical hypothesis testing, what is the formal definition of a Type I error (False Positive rate α)?',
        options: ['Failing to reject the null hypothesis when it is false', 'Rejecting the null hypothesis (H₀) when it is actually true', 'Accepting the alternative hypothesis when p > 0.5', 'Calculating an incorrect standard deviation'],
        correct: 1,
        explanation: 'Type I error occurs when a test mistakenly rejects a true null hypothesis (declaring an effect when none exists). Type II error (β) fails to detect a genuine effect.'
      },
      {
        id: 'aids_bd_q4',
        type: 'mcq',
        question: 'What technique in distributed SQL engines resolves data skew bottlenecks caused by a disproportionate volume of keys hashing to a single partition?',
        options: ['Disabling cluster memory caching', 'Salting keys with random prefixes to scatter hot keys across multiple partitions before secondary aggregation', 'Reducing executor core count', 'Increasing CSV row delimiters'],
        correct: 1,
        explanation: 'Key salting appends a random integer (0..K) to hot keys, breaking one massive partition into K balanced partitions that process in parallel without executor OOM.'
      },
      {
        id: 'aids_bd_q5',
        type: 'mcq',
        question: 'What statistical measure quantifies the multi-collinearity inflation among explanatory variables in a multiple linear regression model?',
        options: ['Variance Inflation Factor (VIF = 1 / (1 - R_i²))', 'Durbin-Watson statistic', 'Root Mean Square Error', 'Pearson correlation coefficient alone'],
        correct: 0,
        explanation: 'VIF measures how much the variance of an estimated regression coefficient is inflated due to collinearity with other features. VIF > 5 or 10 signals severe multi-collinearity.'
      }
    ]
  },
  {
    id: 'assignment-aids-churn-pipeline',
    title: 'Assignment: Production End-to-End Customer Churn ML Pipeline',
    subject: 'Applied Machine Learning Engineering',
    duration: 60,
    type: 'both',
    category: 'assignment',
    requireCamera: false,
    active: true,
    targetBranch: 'AIDS',
    targetSem: 'Sem 6',
    targetSec: 'All',
    resultsReleased: true,
    dueDate: 'In 5 Days',
    rubric: [
      { criterion: 'Feature Preprocessing, Imputation & Categorical Encoding Pipeline', weight: 35 },
      { criterion: 'Imbalanced Class Handling (SMOTE) & Model Training (LightGBM/XGBoost)', weight: 30 },
      { criterion: 'ROC-AUC & Precision-Recall Threshold Optimization', weight: 20 },
      { criterion: 'Model Artifact Serialization & Fast REST API Inference', weight: 15 }
    ],
    submissionModes: ['code', 'github', 'pdf'],
    questions: [
      {
        id: 'aids_ass_q1',
        type: 'code',
        question: 'Build an end-to-end churn prediction evaluator function `evaluateChurnModel(yTrue, yProb, threshold)` that outputs confusion matrix metrics, Precision, Recall, and F1-Score.',
        language: 'javascript',
        initialCode: '// Binary Classification Evaluation Pipeline\nfunction evaluateChurnModel(yTrue, yProb, threshold = 0.5) {\n    let tp = 0, fp = 0, tn = 0, fn = 0;\n\n    for (let i = 0; i < yTrue.length; i++) {\n        const pred = yProb[i] >= threshold ? 1 : 0;\n        if (pred === 1 && yTrue[i] === 1) tp++;\n        else if (pred === 1 && yTrue[i] === 0) fp++;\n        else if (pred === 0 && yTrue[i] === 0) tn++;\n        else if (pred === 0 && yTrue[i] === 1) fn++;\n    }\n\n    const precision = tp / (tp + fp || 1);\n    const recall = tp / (tp + fn || 1);\n    const f1 = (2 * precision * recall) / (precision + recall || 1);\n\n    return {\n        threshold,\n        confusionMatrix: { tp, fp, tn, fn },\n        precision: precision.toFixed(3),\n        recall: recall.toFixed(3),\n        f1Score: f1.toFixed(3)\n    };\n}\n',
        expectedOutput: 'Metric validation across custom decision thresholds for skewed class distributions.',
        explanation: 'In churn prediction, optimizing decision thresholds balances false positives against the cost of missing true at-risk customers.'
      }
    ]
  },

  // ── 🧠 AIML (Artificial Intelligence & Machine Learning) ──
  {
    id: 'test-aiml-deep-learning',
    title: 'Deep Learning: Transformers, Self-Attention & RoPE Architectures',
    subject: 'Deep Learning & LLMs',
    duration: 30,
    type: 'quiz',
    category: 'test',
    requireCamera: true,
    active: true,
    targetBranch: 'AIML',
    targetSem: 'Sem 6',
    targetSec: 'All',
    resultsReleased: true,
    questions: [
      {
        id: 'aiml_dl_q1',
        type: 'mcq',
        question: 'In Scaled Dot-Product Attention: Attention(Q, K, V) = softmax(Q·K^T / √d_k)·V, what is the mathematical rationale for dividing by √d_k?',
        options: ['To ensure numerical stability by preventing large dot products from pushing the softmax function into regions with near-zero vanishing gradients', 'To convert embeddings into unit vectors', 'To reduce the matrix multiplication computational complexity', 'To force query and key matrices to be symmetric'],
        correct: 0,
        explanation: 'For large head dimension d_k, dot products grow large in magnitude, causing softmax outputs to become peaky and saturation gradients to vanish. Scaling by √d_k restores variance to 1.'
      },
      {
        id: 'aiml_dl_q2',
        type: 'mcq',
        question: 'What fundamental mathematical property makes Rotary Position Embeddings (RoPE) superior to absolute sinusoidal embeddings in modern Large Language Models (LLaMA-3, Mistral)?',
        options: ['RoPE requires no matrix multiplications', 'The inner product ⟨R_m·q, R_n·k⟩ depends strictly on the relative token displacement (m - n), encoding relative distances naturally without learnable positional parameters', 'RoPE compresses vocabulary size', 'RoPE eliminates multi-head attention weights'],
        correct: 1,
        explanation: 'RoPE rotates 2D subspace pairs of queries and keys by angles proportional to token position. When taking the dot product, absolute position cancels out, leaving pure relative distance (m - n).'
      },
      {
        id: 'aiml_dl_q3',
        type: 'mcq',
        question: 'How does Grouped-Query Attention (GQA) reduce KV-cache memory consumption and accelerate decoding speed compared to Multi-Head Attention (MHA)?',
        options: ['By removing feed-forward MLP layers', 'By sharing a single Key and Value projection across groups of multiple Query heads (e.g. 8 KV heads for 32 Query heads)', 'By eliminating backpropagation during inference', 'By quantizing model weights from 16-bit to 1-bit'],
        correct: 1,
        explanation: 'GQA groups query heads to share common Key/Value heads. In 4:1 GQA, KV cache memory footprint drops by 75%, eliminating GPU memory bandwidth bottlenecks during autoregressive generation.'
      },
      {
        id: 'aiml_dl_q4',
        type: 'mcq',
        question: 'How does Tri Dao\'s FlashAttention achieve 2x to 4x wall-clock speedup for exact attention without approximating matrix calculations?',
        options: ['By pruning low-attention weights with sparse masks', 'By tiling query, key, and value blocks to compute softmax incrementally in ultra-fast GPU on-chip SRAM, avoiding high-bandwidth memory (HBM) read/write roundtrips', 'By reducing floating point precision to int4', 'By parallelizing attention across multiple distinct servers'],
        correct: 1,
        explanation: 'Standard attention writes NxN attention matrices back and forth to slow GPU HBM. FlashAttention computes online softmax in fast SRAM tiles, drastically reducing memory I/O.'
      },
      {
        id: 'aiml_dl_q5',
        type: 'mcq',
        question: 'Why do modern LLM architectures (e.g. LLaMA, Gemma) replace standard Layer Normalization with Root Mean Square Normalization (RMSNorm)?',
        options: ['RMSNorm eliminates the computationally expensive mean-centering step: RMS(x) = √( (1/d) ∑ x_i² ), saving 10-50% normalization runtime with identical empirical convergence', 'RMSNorm requires no learnable scaling parameters', 'RMSNorm acts as an activation function like ReLU', 'RMSNorm eliminates need for residual skip connections'],
        correct: 0,
        explanation: 'Research demonstrates that scaling invariance is the core driver of LayerNorm stability. Omitting the mean-centering calculation yields equivalent training dynamics at lower computational cost.'
      }
    ]
  },
  {
    id: 'test-aiml-computer-vision',
    title: 'Computer Vision: Deep CNNs, Object Detection & Diffusion Models',
    subject: 'Computer Vision & Generative AI',
    duration: 30,
    type: 'quiz',
    category: 'test',
    requireCamera: true,
    active: true,
    targetBranch: 'AIML',
    targetSem: 'Sem 6',
    targetSec: 'All',
    resultsReleased: true,
    questions: [
      {
        id: 'aiml_cv_q1',
        type: 'mcq',
        question: 'What architectural innovation enabled Deep Residual Networks (ResNet-50 / ResNet-152) to successfully train networks exceeding 100 layers without vanishing gradients?',
        options: ['Using large 11x11 convolution filters', 'Identity shortcut residual skip-connections: F(x) + x, allowing gradients to backpropagate directly through the identity mapping', 'Replacing all convolutions with dense fully connected layers', 'Removing non-linear activation functions'],
        correct: 1,
        explanation: 'Residual connections formulate layers as learning a residual mapping F(x) = H(x) - x. During backpropagation, the gradient term (∂F/∂x + 1) guarantees gradients never decay to zero.'
      },
      {
        id: 'aiml_cv_q2',
        type: 'mcq',
        question: 'How do Single-Stage object detectors (e.g., YOLO series) achieve real-time inference speeds compared to Two-Stage detectors (e.g., Faster R-CNN)?',
        options: ['They perform detection without neural networks', 'They frame detection as a single regression problem, directly predicting bounding box coordinates and class probabilities simultaneously across a grid in one forward pass', 'They run only on CPU threads', 'They require no labeled bounding box training data'],
        correct: 1,
        explanation: 'Two-stage detectors generate thousands of Region Proposals (RPN) before classifying each. YOLO processes the entire image in a single unified CNN forward pass, delivering real-time frame rates.'
      },
      {
        id: 'aiml_cv_q3',
        type: 'mcq',
        question: 'In object detection post-processing, what is the role of Non-Maximum Suppression (NMS)?',
        options: ['To sharpen blurred pixel contours', 'To eliminate redundant overlapping bounding boxes predicting the same object based on Intersection over Union (IoU) thresholds', 'To crop image margins', 'To resize bounding boxes to square aspect ratios'],
        correct: 1,
        explanation: 'Detectors predict dozens of candidate boxes per object. NMS selects the highest-confidence box and suppresses all neighboring overlapping boxes whose IoU exceeds the threshold.'
      },
      {
        id: 'aiml_cv_q4',
        type: 'mcq',
        question: 'In Latent Diffusion Models (Stable Diffusion), why is the diffusion forward and reverse denoising process executed in latent space rather than pixel space?',
        options: ['Pixel space images cannot be blurred by Gaussian noise', 'A pre-trained Variational Autoencoder (VAE) compresses images into a low-dimensional latent space (e.g. 8x spatial reduction), slashing computational and VRAM cost by 64-fold', 'Latent space completely removes the need for text prompts', 'Pixels cannot be converted into tensors'],
        correct: 1,
        explanation: 'Operating directly on 512x512x3 pixel grids requires prohibitive GPU compute. Compressing to a 64x64x4 latent representation preserves perceptual details while drastically accelerating diffusion training.'
      },
      {
        id: 'aiml_cv_q5',
        type: 'mcq',
        question: 'What is the core training objective of Contrastive Language-Image Pretraining (CLIP)?',
        options: ['Generating photorealistic images from noise', 'Maximizing the cosine similarity of matching (image, text) embedding pairs while minimizing similarity for non-matching pairs in a joint multimodal vector space', 'Segmenting individual pixel masks', 'Predicting the next word in an image caption'],
        correct: 1,
        explanation: 'CLIP uses symmetric cross-entropy loss over an NxN batch of image and text embeddings, aligning visual representations with natural language semantics for zero-shot classification.'
      }
    ]
  },
  {
    id: 'assignment-aiml-nano-transformer',
    title: 'Assignment: Nano-Transformer Architecture Implementation with Causal Masking',
    subject: 'Applied Deep Learning Engineering',
    duration: 60,
    type: 'both',
    category: 'assignment',
    requireCamera: false,
    active: true,
    targetBranch: 'AIML',
    targetSem: 'Sem 6',
    targetSec: 'All',
    resultsReleased: true,
    dueDate: 'In 6 Days',
    rubric: [
      { criterion: 'Query, Key, Value Linear Projection & Multi-Head Splitting', weight: 35 },
      { criterion: 'Causal Autoregressive Triangular Masking & Softmax Scaling', weight: 30 },
      { criterion: 'Residual Add & RMSNorm Layer Implementation', weight: 20 },
      { criterion: 'Forward Pass Output Shape & Gradient Verification', weight: 15 }
    ],
    submissionModes: ['code', 'github', 'pdf'],
    questions: [
      {
        id: 'aiml_ass_q1',
        type: 'code',
        question: 'Implement a Causal Scaled Dot-Product Attention function `causalSelfAttention(Q, K, V, mask)` in JavaScript/Python that prevents future token lookahead.',
        language: 'javascript',
        initialCode: '// Causal Scaled Dot-Product Attention Implementation\nfunction causalSelfAttention(seqLen, headDim = 64) {\n    // Create causal lower-triangular mask (1 for allowed, 0 for masked future tokens)\n    const causalMask = Array(seqLen).fill(0).map((_, i) => \n        Array(seqLen).fill(0).map((_, j) => (j <= i ? 1 : 0))\n    );\n\n    const scaleFactor = 1 / Math.sqrt(headDim);\n    \n    return {\n        scaleFactor: scaleFactor.toFixed(4),\n        causalMask,\n        status: "Causal Autoregressive Mask Ready"\n    };\n}\n',
        expectedOutput: 'Lower triangular causal attention mask preventing future token lookahead leakage.',
        explanation: 'In autoregressive generative language modeling, causal masking replaces future token attention scores with -inf prior to softmax, ensuring token t can only attend to tokens <= t.'
      }
    ]
  }
];

// Append to DEFAULT_TESTS array in defaultTestsData.js
const closingIndex = content.lastIndexOf('];');
if (closingIndex !== -1) {
  const jsonEntries = newBranchTests.map(t => '  ' + JSON.stringify(t, null, 2).replace(/\n/g, '\n  ')).join(',\n');
  const updatedContent = content.slice(0, closingIndex).trimEnd() + ',\n\n' + jsonEntries + '\n];\n';
  fs.writeFileSync(targetPath, updatedContent, 'utf8');
  console.log('Successfully added ' + newBranchTests.length + ' branch-specific assessments to defaultTestsData.js!');
} else {
  console.error('Could not find closing bracket in defaultTestsData.js');
}
