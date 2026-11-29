import React, { useState } from 'react';
import { 
  CheckCircle, Play, Code2, ExternalLink, Lock, Sparkles, 
  ChevronRight, BookOpen, Layers, Check, Copy, Flame,
  Terminal, ShieldCheck, ArrowRight, Zap, Trophy, Video,
  PlayCircle, RefreshCw, HelpCircle, CheckCircle2, Award,
  Compass, LayoutGrid, Network
} from 'lucide-react';

export default function InteractiveSkillTree({
  roadmap,
  progress = {},
  subProgress = {},
  onToggleSubItem,
  onOpenVideo,
  setActiveTab
}) {
  const [viewMode, setViewMode] = useState('canvas'); // 'canvas' | 'pipeline'
  const [selectedNode, setSelectedNode] = useState(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [isRunningCode, setIsRunningCode] = useState(false);
  const [runResults, setRunResults] = useState(null);
  const [selectedQuizAnswer, setSelectedQuizAnswer] = useState(null);
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  // Sample code generator
  const getSampleCode = (itemText = '') => {
    const textLower = itemText.toLowerCase();
    if (textLower.includes('pointer') || textLower.includes('c++') || textLower.includes('linked list')) {
      return `// High-Performance In-Place Reverse Linked List
struct ListNode {
    int val;
    ListNode* next;
    ListNode(int x) : val(x), next(nullptr) {}
};

ListNode* reverseList(ListNode* head) {
    ListNode *prev = nullptr, *curr = head;
    while (curr) {
        ListNode* nextTemp = curr->next;
        curr->next = prev;
        prev = curr;
        curr = nextTemp;
    }
    return prev; // New Head (O(N) Time, O(1) Space)
}`;
    }
    if (textLower.includes('tree') || textLower.includes('bst') || textLower.includes('traversal')) {
      return `// Lowest Common Ancestor in Binary Search Tree
TreeNode* lowestCommonAncestor(TreeNode* root, TreeNode* p, TreeNode* q) {
    if (!root) return nullptr;
    if (root->val > p->val && root->val > q->val)
        return lowestCommonAncestor(root->left, p, q);
    if (root->val < p->val && root->val < q->val)
        return lowestCommonAncestor(root->right, p, q);
    return root; // Found Divergence Point
}`;
    }
    if (textLower.includes('dynamic programming') || textLower.includes('dp') || textLower.includes('memoization')) {
      return `// 0/1 Knapsack with 1D Array Space Optimization
int knapsack(vector<int>& weights, vector<int>& values, int W) {
    vector<int> dp(W + 1, 0);
    for (int i = 0; i < weights.size(); i++) {
        for (int w = W; w >= weights[i]; w--) {
            dp[w] = max(dp[w], values[i] + dp[w - weights[i]]);
        }
    }
    return dp[W]; // O(N*W) Time, O(W) Space
}`;
    }
    if (textLower.includes('sql') || textLower.includes('dbms') || textLower.includes('database')) {
      return `-- Top 3 Highest Earning Engineers by Department (Window Functions)
WITH RankedEmployees AS (
    SELECT 
        name, department_id, salary,
        DENSE_RANK() OVER (PARTITION BY department_id ORDER BY salary DESC) as rank_pos
    FROM employees
)
SELECT name, department_id, salary 
FROM RankedEmployees 
WHERE rank_pos <= 3;`;
    }
    return `// Production Microservice Handler with Idempotency
import { Redis } from '@upstash/redis';

export async function processOrder(orderId: string, payload: any) {
    const lockKey = \`lock:order:\${orderId}\`;
    const acquired = await redis.set(lockKey, 'locked', { nx: true, ex: 15 });
    if (!acquired) throw new Error('Concurrent operation in progress');
    try {
        return await executeTransaction(payload);
    } finally {
        await redis.del(lockKey);
    }
}`;
  };

  // Sample Quiz Question Generator
  const getQuizData = (itemText = '') => {
    const textLower = itemText.toLowerCase();
    if (textLower.includes('pointer') || textLower.includes('linked list')) {
      return {
        question: 'What is the optimal auxiliary space complexity to detect a cycle in a singly linked list?',
        options: ['O(N) with Hash Set', 'O(1) with Floyd’s Fast & Slow Pointers', 'O(log N) with Binary Search', 'O(N^2) with Nested Loop'],
        correctIndex: 1,
        explanation: 'Floyd’s cycle-finding algorithm uses two pointers (slow moving 1 step, fast moving 2 steps) achieving O(1) auxiliary space.'
      };
    }
    if (textLower.includes('tree') || textLower.includes('bst')) {
      return {
        question: 'In a balanced Binary Search Tree with N nodes, what is the worst-case lookup time?',
        options: ['O(1)', 'O(log N)', 'O(N)', 'O(N log N)'],
        correctIndex: 1,
        explanation: 'A balanced BST (e.g. Red-Black or AVL) maintains a height of O(log N), guaranteeing O(log N) search, insertion, and deletion.'
      };
    }
    if (textLower.includes('dynamic') || textLower.includes('dp')) {
      return {
        question: 'What are the two mandatory properties required for a problem to be solved using Dynamic Programming?',
        options: ['Greedy Choice & Sorting', 'Optimal Substructure & Overlapping Subproblems', 'Divide and Conquer & Base Cases', 'Linear Space & Graph Trees'],
        correctIndex: 1,
        explanation: 'Dynamic Programming requires both Optimal Substructure (solution constructed from sub-solutions) and Overlapping Subproblems (repeated sub-states).'
      };
    }
    return {
      question: 'Which ACID property ensures that all transactions are committed permanently even in case of sudden power crash?',
      options: ['Atomicity', 'Consistency', 'Isolation', 'Durability'],
      correctIndex: 3,
      explanation: 'Durability ensures committed data is written to non-volatile storage (WAL / disk) and survives crashes.'
    };
  };

  const handleCopyCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleRunCode = () => {
    setIsRunningCode(true);
    setRunResults(null);
    setTimeout(() => {
      setRunResults({
        passed: 3,
        total: 3,
        runtime: '14 ms',
        memory: '41.2 MB',
        percentile: 'Beats 98.4% of C++/Java submissions',
        testCases: [
          { name: 'Test 1: Standard Edge Input', status: 'Passed', time: '3ms' },
          { name: 'Test 2: Large Scale (N = 100,000)', status: 'Passed', time: '7ms' },
          { name: 'Test 3: Null / Negative Boundaries', status: 'Passed', time: '4ms' }
        ]
      });
      setIsRunningCode(false);
    }, 700);
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Controls & View Mode Toggle */}
      <div className="glass-panel p-6 rounded-3xl border border-white/10 relative overflow-hidden bg-gradient-to-r from-slate-900/90 via-slate-900/60 to-slate-950/90">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div>
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" /> Living Skill Tree Canvas
            </span>
            <h3 className="text-xl font-extrabold text-white mt-2">
              Interactive Prerequisite Graph & Code Playground
            </h3>
            <p className="text-xs text-gray-400 mt-1 max-w-2xl">
              Switch between the Visual Flowchart Canvas and Structured Milestone Pipeline. Click any node to open the live code sandbox, take 60-second concept quizzes, and trigger 1-click test launches.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {/* View Mode Switcher */}
            <div className="flex items-center p-1 bg-black/40 rounded-2xl border border-white/10">
              <button
                type="button"
                onClick={() => setViewMode('canvas')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === 'canvas'
                    ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Network className="w-3.5 h-3.5" />
                <span>Visual Flowchart</span>
              </button>

              <button
                type="button"
                onClick={() => setViewMode('pipeline')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                  viewMode === 'pipeline'
                    ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Phase Pipeline</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Graph Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left 7 Columns: Visual Graph View */}
        <div className="lg:col-span-7 space-y-6">
          {viewMode === 'canvas' ? (
            /* ── VISUAL FLOWCHART CANVAS VIEW (roadmap.sh style) ── */
            <div className="relative glass-panel rounded-3xl p-6 sm:p-8 border border-cyan-500/20 bg-slate-950/80 space-y-8 overflow-hidden">
              {/* Central connecting spinal line */}
              <div className="hidden sm:block absolute left-1/2 top-12 bottom-12 w-0.5 bg-gradient-to-b from-cyan-500/40 via-blue-500/30 to-purple-500/40 -translate-x-1/2 pointer-events-none z-0" />

              {roadmap.steps.map((phase, pIdx) => {
                const isPhaseCompleted = phase.actionItems?.every((_, idx) => subProgress[`${roadmap.id}_${phase.id}`]?.[idx]);
                const prevPhaseCompleted = pIdx === 0 || roadmap.steps[pIdx - 1]?.actionItems?.every((_, idx) => subProgress[`${roadmap.id}_${roadmap.steps[pIdx - 1].id}`]?.[idx]);
                const isPhaseActive = !isPhaseCompleted && prevPhaseCompleted;

                return (
                  <div key={phase.id} className="relative z-10 space-y-4">
                    {/* Phase Anchor Banner */}
                    <div className="flex justify-center">
                      <div className={`px-5 py-2.5 rounded-2xl border text-center shadow-lg transition-all ${
                        isPhaseCompleted 
                          ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300 shadow-emerald-950/50' 
                          : isPhaseActive 
                          ? 'bg-cyan-950/60 border-cyan-400 text-cyan-200 ring-2 ring-cyan-500/30 shadow-cyan-950/50' 
                          : 'bg-slate-900/90 border-white/10 text-gray-400'
                      }`}>
                        <div className="flex items-center gap-2 justify-center">
                          <span className="text-[10px] font-black uppercase tracking-widest text-gray-400">
                            Phase {pIdx + 1} Milestone
                          </span>
                          {isPhaseCompleted && <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />}
                        </div>
                        <h4 className="text-sm font-black text-white">{phase.title}</h4>
                      </div>
                    </div>

                    {/* Flowchart Node Chips */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                      {phase.actionItems?.map((item, iIdx) => {
                        const dayNum = pIdx * 6 + iIdx + 1;
                        const isDone = Boolean(subProgress[`${roadmap.id}_${phase.id}`]?.[iIdx]);
                        const isSelected = selectedNode?.phaseId === phase.id && selectedNode?.itemIdx === iIdx;
                        const isLocked = !prevPhaseCompleted && !isDone && pIdx > 0 && iIdx > 2;

                        return (
                          <div
                            key={iIdx}
                            onClick={() => {
                              setSelectedNode({ phase, item, pIdx, itemIdx: iIdx, dayNum, phaseId: phase.id });
                              setRunResults(null);
                              setSelectedQuizAnswer(null);
                              setQuizSubmitted(false);
                            }}
                            className={`p-3.5 rounded-2xl border transition-all relative flex flex-col justify-between gap-2.5 group cursor-pointer ${
                              isSelected
                                ? 'bg-cyan-500/20 border-cyan-400 ring-2 ring-cyan-400/40 shadow-lg shadow-cyan-500/20'
                                : isDone
                                ? 'bg-emerald-950/25 border-emerald-500/30 hover:border-emerald-500/60 text-gray-200'
                                : isLocked
                                ? 'bg-white/[0.02] border-white/5 opacity-60'
                                : 'bg-slate-900/80 border-white/10 hover:border-cyan-500/40 hover:bg-slate-800/80 text-gray-300'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className={`text-[10px] font-black px-2 py-0.5 rounded-md ${
                                isDone 
                                  ? 'bg-emerald-500/20 text-emerald-400' 
                                  : 'bg-white/10 text-gray-300'
                              }`}>
                                Day {dayNum}
                              </span>

                              <div className="flex items-center gap-1.5">
                                {isDone ? (
                                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                                ) : isLocked ? (
                                  <Lock className="w-3.5 h-3.5 text-gray-500" />
                                ) : (
                                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400/60 group-hover:scale-125 transition-transform" />
                                )}
                              </div>
                            </div>

                            <p className={`text-xs font-bold leading-snug line-clamp-2 ${
                              isDone ? 'text-emerald-200' : 'text-white'
                            }`}>
                              {item.text.replace(/^Day \d+:\s*/, '')}
                            </p>

                            <div className="flex items-center justify-between text-[10px] text-gray-400 pt-1 border-t border-white/5">
                              <span className="flex items-center gap-1 group-hover:text-cyan-400 transition-colors">
                                <Terminal className="w-3 h-3 text-cyan-400" /> Inspect & Test
                              </span>
                              <ChevronRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            /* ── STRUCTURED PHASE PIPELINE VIEW ── */
            <div className="space-y-6">
              {roadmap.steps.map((phase, pIdx) => {
                const isPhaseCompleted = phase.actionItems?.every((_, idx) => subProgress[`${roadmap.id}_${phase.id}`]?.[idx]);
                const prevPhaseCompleted = pIdx === 0 || roadmap.steps[pIdx - 1]?.actionItems?.every((_, idx) => subProgress[`${roadmap.id}_${roadmap.steps[pIdx - 1].id}`]?.[idx]);
                const isPhaseActive = !isPhaseCompleted && prevPhaseCompleted;

                return (
                  <div 
                    key={phase.id} 
                    className={`relative glass-panel rounded-3xl p-6 border transition-all duration-300 ${
                      isPhaseCompleted 
                        ? 'border-emerald-500/30 bg-emerald-950/10' 
                        : isPhaseActive 
                        ? 'border-cyan-500/40 bg-cyan-950/15 shadow-xl shadow-cyan-950/20' 
                        : 'border-white/5 bg-white/[0.01] opacity-75'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-2xl flex items-center justify-center font-black text-sm border shadow-md transition-all ${
                          isPhaseCompleted 
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50' 
                            : isPhaseActive 
                            ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400 animate-pulse' 
                            : 'bg-white/5 text-gray-400 border-white/10'
                        }`}>
                          {isPhaseCompleted ? <CheckCircle className="w-5 h-5" /> : `0${pIdx + 1}`}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">
                              Milestone Phase {pIdx + 1}
                            </span>
                            {isPhaseCompleted && (
                              <span className="text-[9px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold">
                                Complete
                              </span>
                            )}
                          </div>
                          <h4 className="text-base font-extrabold text-white">{phase.title}</h4>
                        </div>
                      </div>

                      <span className="text-xs font-bold text-gray-400">
                        {phase.actionItems?.filter((_, i) => subProgress[`${roadmap.id}_${phase.id}`]?.[i]).length || 0} / {phase.actionItems?.length || 0} Skills
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {phase.actionItems?.map((item, iIdx) => {
                        const dayNum = pIdx * 6 + iIdx + 1;
                        const isDone = Boolean(subProgress[`${roadmap.id}_${phase.id}`]?.[iIdx]);
                        const isSelected = selectedNode?.phaseId === phase.id && selectedNode?.itemIdx === iIdx;

                        return (
                          <button
                            key={iIdx}
                            type="button"
                            onClick={() => {
                              setSelectedNode({ phase, item, pIdx, itemIdx: iIdx, dayNum, phaseId: phase.id });
                              setRunResults(null);
                              setSelectedQuizAnswer(null);
                              setQuizSubmitted(false);
                            }}
                            className={`p-3.5 rounded-2xl text-left border transition-all relative flex flex-col justify-between gap-3 group cursor-pointer ${
                              isSelected
                                ? 'bg-cyan-500/20 border-cyan-400 ring-2 ring-cyan-400/40 shadow-lg shadow-cyan-500/20'
                                : isDone
                                ? 'bg-emerald-950/20 border-emerald-500/30 text-gray-200'
                                : 'bg-white/[0.03] border-white/10 hover:border-cyan-500/40 text-gray-300'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-black px-2 py-0.5 rounded-md bg-white/10 text-gray-300">
                                Day {dayNum}
                              </span>
                              {isDone ? (
                                <CheckCircle className="w-4 h-4 text-emerald-400" />
                              ) : (
                                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400/60" />
                              )}
                            </div>
                            <p className="text-xs font-bold text-white line-clamp-2">
                              {item.text.replace(/^Day \d+:\s*/, '')}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right 5 Columns: Interactive Slide-out Node Inspector & Live Code Runner */}
        <div className="lg:col-span-5 sticky top-24 space-y-6">
          {selectedNode ? (
            <div className="glass-panel p-6 rounded-3xl border border-cyan-500/30 bg-slate-900/95 space-y-6 shadow-2xl shadow-cyan-950/30 animate-fade-in relative overflow-hidden">
              {/* Header */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 uppercase tracking-wider">
                    Node Inspector • Day {selectedNode.dayNum}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleSubItem(roadmap.id, selectedNode.phase.id, selectedNode.itemIdx)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${
                      subProgress[`${roadmap.id}_${selectedNode.phase.id}`]?.[selectedNode.itemIdx]
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/30'
                        : 'bg-white/10 hover:bg-white/20 text-white'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>
                      {subProgress[`${roadmap.id}_${selectedNode.phase.id}`]?.[selectedNode.itemIdx] ? 'Mastered ✅' : 'Mark Complete'}
                    </span>
                  </button>
                </div>

                <h3 className="text-lg font-black text-white leading-tight">
                  {selectedNode.item.text.replace(/^Day \d+:\s*/, '')}
                </h3>
                <p className="text-xs text-gray-400">
                  Phase: <strong className="text-cyan-300">{selectedNode.phase.title}</strong>
                </p>
              </div>

              {/* Live Code Snippet & Interactive Runner */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs text-gray-400">
                  <span className="flex items-center gap-1.5 font-bold text-gray-300">
                    <Terminal className="w-3.5 h-3.5 text-amber-400" /> Reference Sandbox
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopyCode(getSampleCode(selectedNode.item.text))}
                      className="text-[11px] text-cyan-400 hover:text-cyan-300 transition-colors cursor-pointer"
                    >
                      {copiedCode ? 'Copied!' : 'Copy'}
                    </button>
                    <button
                      type="button"
                      disabled={isRunningCode}
                      onClick={handleRunCode}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all disabled:opacity-50"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>{isRunningCode ? 'Running...' : 'Run Tests'}</span>
                    </button>
                  </div>
                </div>

                <div className="relative rounded-2xl bg-black/80 border border-white/10 p-3.5 font-mono text-[11px] text-emerald-400 overflow-x-auto max-h-48 no-scrollbar">
                  <pre>{getSampleCode(selectedNode.item.text)}</pre>
                </div>

                {/* Simulated Run Results */}
                {runResults && (
                  <div className="p-3.5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-2 animate-fade-in">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-emerald-400 font-black flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> All 3 Test Cases Passed!
                      </span>
                      <span className="text-[10px] text-gray-400">{runResults.runtime} • {runResults.memory}</span>
                    </div>
                    <div className="text-[10px] text-emerald-300 font-semibold">
                      {runResults.percentile}
                    </div>
                  </div>
                )}
              </div>

              {/* 60-Second Concept Quiz */}
              {(() => {
                const quiz = getQuizData(selectedNode.item.text);
                return (
                  <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase text-amber-400 flex items-center gap-1">
                        <HelpCircle className="w-3.5 h-3.5" /> 60-Second Concept Check (+50 XP)
                      </span>
                    </div>

                    <p className="text-xs font-bold text-white">{quiz.question}</p>

                    <div className="space-y-1.5">
                      {quiz.options.map((opt, oIdx) => {
                        const isSelected = selectedQuizAnswer === oIdx;
                        const isCorrect = oIdx === quiz.correctIndex;

                        return (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => {
                              setSelectedQuizAnswer(oIdx);
                              setQuizSubmitted(true);
                              if (isCorrect) {
                                // Auto mark node complete on correct quiz
                                onToggleSubItem(roadmap.id, selectedNode.phase.id, selectedNode.itemIdx);
                              }
                            }}
                            className={`w-full p-2.5 rounded-xl border text-left text-xs font-semibold transition-all flex items-center justify-between cursor-pointer ${
                              quizSubmitted && isCorrect
                                ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                                : quizSubmitted && isSelected && !isCorrect
                                ? 'bg-rose-500/20 border-rose-500/50 text-rose-300'
                                : isSelected
                                ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                                : 'bg-white/[0.03] border-white/5 hover:bg-white/[0.06] text-gray-300'
                            }`}
                          >
                            <span>{opt}</span>
                            {quizSubmitted && isCorrect && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                          </button>
                        );
                      })}
                    </div>

                    {quizSubmitted && (
                      <p className="text-[11px] text-gray-400 leading-relaxed pt-1">
                        {quiz.explanation}
                      </p>
                    )}
                  </div>
                );
              })()}

              {/* 1-Click Ecosystem Action Launcher */}
              <div className="space-y-2 pt-2 border-t border-white/10">
                <span className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                  Direct Ecosystem Integration
                </span>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setActiveTab && setActiveTab('coding-practice')}
                    className="p-3 rounded-2xl bg-gradient-to-r from-blue-600/30 to-cyan-600/30 hover:from-blue-600/40 hover:to-cyan-600/40 border border-cyan-500/30 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
                  >
                    <Code2 className="w-4 h-4 text-cyan-400" />
                    <span>Code Arena</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab && setActiveTab('test-portal')}
                    className="p-3 rounded-2xl bg-gradient-to-r from-purple-600/30 to-pink-600/30 hover:from-purple-600/40 hover:to-pink-600/40 border border-purple-500/30 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
                  >
                    <ShieldCheck className="w-4 h-4 text-pink-400" />
                    <span>Test Portal</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab && setActiveTab('internships')}
                    className="p-3 rounded-2xl bg-gradient-to-r from-emerald-600/30 to-teal-600/30 hover:from-emerald-600/40 hover:to-teal-600/40 border border-emerald-500/30 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
                  >
                    <Trophy className="w-4 h-4 text-emerald-400" />
                    <span>Jobs & Interns</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab && setActiveTab('mock-interview')}
                    className="p-3 rounded-2xl bg-gradient-to-r from-amber-600/30 to-orange-600/30 hover:from-amber-600/40 hover:to-orange-600/40 border border-amber-500/30 text-white text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm"
                  >
                    <Zap className="w-4 h-4 text-amber-400" />
                    <span>AI Interview</span>
                  </button>
                </div>
              </div>

              {/* Video Reference */}
              {selectedNode.item.url && (
                <div className="pt-2">
                  <a
                    href={selectedNode.item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-2.5 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white text-xs font-bold flex items-center justify-between border border-white/10 transition-colors"
                  >
                    <span className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-cyan-400" /> Open External Documentation
                    </span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          ) : (
            <div className="glass-panel p-8 rounded-3xl border border-white/10 text-center space-y-4 bg-slate-900/40">
              <div className="w-16 h-16 rounded-3xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mx-auto">
                <Layers className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-extrabold text-white">Select Any Skill Node</h4>
                <p className="text-xs text-gray-400 max-w-xs mx-auto">
                  Click on any day in the Living Skill Tree to launch the interactive code sandbox, run test cases, solve 60-second quizzes, and earn XP.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
