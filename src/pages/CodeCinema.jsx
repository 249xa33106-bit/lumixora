import React, { useState, useEffect, useRef } from 'react';
import { 
  Film, Play, Pause, SkipForward, SkipBack, RotateCcw, Volume2, VolumeX,
  Sparkles, Code2, GitBranch, GitCommit, Terminal, Cpu, Award, Zap,
  Flame, BookOpen, ChevronRight, Copy, Check, ExternalLink, HelpCircle,
  Eye, ArrowRight, Layers, Sliders, CheckCircle2, Clock, Info, Clapperboard,
  Maximize2, Minimize2, Radio, Activity, Tv, Monitor, Video, ShieldAlert,
  Disc3, PlaySquare, MessageSquare, Compass, SlidersHorizontal, Share2,
  Lock, Unlock, RefreshCw, X, MessageCircle, PlusCircle, Wrench, FileCode,
  FolderCode, Wand2
} from 'lucide-react';

/* ─── HOLLYWOOD-GRADE DYNAMIC AUDIO ENGINE (WEB AUDIO API) ─── */
class CinemaDynamicAudio {
  constructor() {
    this.ctx = null;
    this.oscDrone = null;
    this.oscHarmonic = null;
    this.tickInterval = null;
    this.projectorInterval = null;
    this.gain = null;
    this.isPlaying = false;
  }

  init() {
    if (!this.ctx && (typeof window !== 'undefined') && (window.AudioContext || window.webkitAudioContext)) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
    }
  }

  /* 🎬 THX / IMAX "DEEP NOTE" OPENING CRESCENDO 🎬 */
  playDeepNote() {
    try {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') this.ctx.resume();

      const chord = [35.0, 52.3, 70.0, 104.6, 139.9, 209.3]; // Low D rich harmonic chord
      const now = this.ctx.currentTime;
      const master = this.ctx.createGain();
      master.gain.setValueAtTime(0.01, now);
      master.gain.exponentialRampToValueAtTime(0.12, now + 1.8);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);
      master.connect(this.ctx.destination);

      chord.forEach((freq) => {
        const osc = this.ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq * 0.75, now);
        osc.frequency.exponentialRampToValueAtTime(freq, now + 1.8);
        osc.connect(master);
        osc.start(now);
        osc.stop(now + 3.2);
      });
    } catch (e) {}
  }

  /* 📽️ 35MM CELLULOID MECHANICAL PROJECTOR CLICK-CLACK 📽️ */
  startProjectorSound() {
    try {
      this.init();
      if (!this.ctx || this.projectorInterval) return;
      if (this.ctx.state === 'suspended') this.ctx.resume();

      this.projectorInterval = setInterval(() => {
        if (!this.ctx) return;
        const now = this.ctx.currentTime;
        const clickOsc = this.ctx.createOscillator();
        const clickGain = this.ctx.createGain();
        clickOsc.type = 'square';
        clickOsc.frequency.setValueAtTime(140 + Math.random() * 80, now);
        clickGain.gain.setValueAtTime(0.012, now);
        clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
        clickOsc.connect(clickGain);
        clickGain.connect(this.ctx.destination);
        clickOsc.start(now);
        clickOsc.stop(now + 0.03);
      }, 42); // 24 frames/sec optical cadence
    } catch (e) {}
  }

  stopProjectorSound() {
    if (this.projectorInterval) {
      clearInterval(this.projectorInterval);
      this.projectorInterval = null;
    }
  }

  /* ⏱️ SMPTE FILM LEADER COUNTDOWN BEEP ⏱️ */
  playCountdownBeep(freq = 440) {
    try {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') this.ctx.resume();
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      g.gain.setValueAtTime(0.09, this.ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.12);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.14);
    } catch (e) {}
  }

  /* 🎻 DYNAMIC HANS-ZIMMER ATMOSPHERIC SCORE 🎻 */
  startScore() {
    try {
      this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') this.ctx.resume();
      if (this.isPlaying) return;

      this.gain = this.ctx.createGain();
      this.gain.gain.setValueAtTime(0.01, this.ctx.currentTime);
      this.gain.gain.exponentialRampToValueAtTime(0.045, this.ctx.currentTime + 1.5);
      this.gain.connect(this.ctx.destination);

      // Deep Sub-Bass Cinematic Drone (43.65 Hz - F1 note)
      this.oscDrone = this.ctx.createOscillator();
      this.oscDrone.type = 'sawtooth';
      this.oscDrone.frequency.setValueAtTime(43.65, this.ctx.currentTime);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(120, this.ctx.currentTime);
      this.oscDrone.connect(filter);
      filter.connect(this.gain);
      this.oscDrone.start();

      // Atmospheric Pad (C3 harmonic)
      this.oscHarmonic = this.ctx.createOscillator();
      this.oscHarmonic.type = 'sine';
      this.oscHarmonic.frequency.setValueAtTime(130.81, this.ctx.currentTime);
      this.oscHarmonic.connect(this.gain);
      this.oscHarmonic.start();

      // Zimmer Clock-Tick Tension Pulse (Dunkirk style)
      this.tickInterval = setInterval(() => {
        if (!this.isPlaying || !this.ctx) return;
        const tickOsc = this.ctx.createOscillator();
        const tickGain = this.ctx.createGain();
        tickOsc.type = 'triangle';
        tickOsc.frequency.setValueAtTime(750, this.ctx.currentTime);
        tickGain.gain.setValueAtTime(0.018, this.ctx.currentTime);
        tickGain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.04);
        tickOsc.connect(tickGain);
        tickGain.connect(this.ctx.destination);
        tickOsc.start();
        tickOsc.stop(this.ctx.currentTime + 0.05);
      }, 500);

      this.isPlaying = true;
      this.startProjectorSound();
    } catch (e) {
      console.warn('Audio score unavailable', e);
    }
  }

  stopScore() {
    try {
      this.stopProjectorSound();
      if (this.tickInterval) clearInterval(this.tickInterval);
      if (this.gain && this.ctx) {
        this.gain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.3);
        setTimeout(() => {
          if (this.oscDrone) { try { this.oscDrone.stop(); this.oscDrone.disconnect(); } catch(e){} this.oscDrone = null; }
          if (this.oscHarmonic) { try { this.oscHarmonic.stop(); this.oscHarmonic.disconnect(); } catch(e){} this.oscHarmonic = null; }
          this.isPlaying = false;
        }, 350);
      }
    } catch (e) {}
  }
}

const cinemaAudio = new CinemaDynamicAudio();

/* ─── SAMPLE CODE TEMPLATES FOR DIRECTING ANY LANGUAGE ─── */
const CODE_PRESETS = {
  python_expression: {
    language: 'Python',
    title: 'Python: The 5 + 7 Constant Folding Breakthrough',
    code: `# Fast Arithmetic Evaluation in Python
print(5 + 7)`
  },
  python_quicksort: {
    language: 'Python',
    title: 'QuickSort: The Divide and Conquer Odyssey',
    code: `# QuickSort Algorithm in Python
def quicksort(arr):
    if len(arr) <= 1:
        return arr
    
    # Selecting the median pivot element
    pivot = arr[len(arr) // 2]
    
    # Partitioning arrays into 3 memory slices
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    
    # Recursive conquer with O(N log N) average complexity
    return quicksort(left) + middle + quicksort(right)

# Test run
sample_data = [38, 27, 43, 3, 9, 82, 10]
sorted_result = quicksort(sample_data)
print("Sorted:", sorted_result)`
  },
  java_lru: {
    language: 'Java',
    title: 'LRU Cache: The Eviction Sentinel',
    code: `// LRU Cache with HashMap & Doubly-Linked List in Java
class LRUCache {
    class Node {
        int key, value;
        Node prev, next;
        Node(int k, int v) { this.key = k; this.value = v; }
    }
    
    private final int capacity;
    private final Map<Integer, Node> map = new HashMap<>();
    private final Node head = new Node(0, 0);
    private final Node tail = new Node(0, 0);

    public LRUCache(int capacity) {
        this.capacity = capacity;
        head.next = tail;
        tail.prev = head;
    }

    public int get(int key) {
        if (!map.containsKey(key)) return -1;
        Node node = map.get(key);
        remove(node);
        insert(node); // Move to head as Most Recently Used
        return node.value;
    }

    private void remove(Node node) {
        node.prev.next = node.next;
        node.next.prev = node.prev;
    }

    private void insert(Node node) {
        node.next = head.next;
        node.prev = head;
        head.next.prev = node;
        head.next = node;
    }
}`
  },
  go_workers: {
    language: 'Go',
    title: 'Concurrent Worker Pool: Channel Orchestration',
    code: `// Go High-Concurrency Worker Pool
package main
import (
    "fmt"
    "sync"
    "time"
)

func worker(id int, jobs <-chan int, results chan<- int, wg *sync.WaitGroup) {
    defer wg.Done()
    for j := range jobs {
        fmt.Printf("Worker %d processing job %d\\n", id, j)
        time.Sleep(time.Millisecond * 100)
        results <- j * 2
    }
}

func main() {
    const numJobs = 10
    jobs := make(chan int, numJobs)
    results := make(chan int, numJobs)
    var wg sync.WaitGroup

    // Spawn 3 concurrent lightweight goroutines
    for w := 1; w <= 3; w++ {
        wg.Add(1)
        go worker(w, jobs, results, &wg)
    }

    for j := 1; j <= numJobs; j++ { jobs <- j }
    close(jobs)
    wg.Wait()
    close(results)
}`
  },
  rust_tree: {
    language: 'Rust',
    title: 'Binary Search Tree: Memory Safety Without Garbage Collection',
    code: `// Binary Search Tree in Rust with Box & Option
#[derive(Debug)]
pub struct TreeNode {
    pub val: i32,
    pub left: Option<Box<TreeNode>>,
    pub right: Option<Box<TreeNode>>,
}

impl TreeNode {
    pub fn new(val: i32) -> Self {
        TreeNode { val, left: None, right: None }
    }

    pub fn insert(&mut self, new_val: i32) {
        if new_val < self.val {
            match self.left {
                Some(ref mut node) => node.insert(new_val),
                None => self.left = Some(Box::new(TreeNode::new(new_val))),
            }
        } else {
            match self.right {
                Some(ref mut node) => node.insert(new_val),
                None => self.right = Some(Box::new(TreeNode::new(new_val))),
            }
        }
    }
}`
  },
  ts_debounce: {
    language: 'TypeScript',
    title: 'Debounce Engine: Cancellation & Microtask Timers',
    code: `// High-Performance Event Debounce in TypeScript
function debounce<T extends (...args: any[]) => void>(
  func: T,
  delayMs: number
): (...args: Parameters<T>) => void {
  let timerId: ReturnType<typeof setTimeout> | null = null;

  return (...args: Parameters<T>) => {
    // Cancel the pending microtask execution
    if (timerId !== null) {
      clearTimeout(timerId);
    }

    // Schedule new execution window
    timerId = setTimeout(() => {
      func(...args);
      timerId = null;
    }, delayMs);
  };
}`
  }
};

/* ─── MASTER FILM REPERTOIRE (HISTORICAL OPEN SOURCE DRAMAS) ─── */
const CANONICAL_FILMS = [
  {
    id: 'redis',
    title: 'Redis: The Single-Threaded Speed Demon',
    subtitle: 'v0.01 ➔ v7.0 • March 2009',
    creator: 'Salvatore Sanfilippo (antirez)',
    location: 'Sicily, Italy',
    language: 'C',
    runtime: '3 Acts • 14 mins',
    accentColor: '#c53030', // Warm deep crimson
    goldColor: '#d4af37', // Warm brass/gold
    simulationType: 'redis',
    crisis: 'The C10K Concurrency Crisis. Relational database connection pools (MySQL) were locking up under 10,000 concurrent client sockets, causing 4,800ms context-switch overhead. Industry convention said multi-threading was compulsory.',
    synopsis: 'How Salvatore Sanfilippo rejected POSIX thread locking, stripped away disk ACID overhead, and engineered an asynchronous non-blocking event loop in 350 lines of pure C capable of 125,000 req/sec on a single CPU core.',
    learningOutcomes: [
      'Asynchronous I/O Multiplexing (epoll_wait, kqueue)',
      'O(1) In-Memory Key-Value Tables & Zero Context Switching',
      'Probabilistic SkipLists vs Red-Black Trees for O(log N) Leaderboards'
    ],
    chapters: [
      {
        id: 1,
        title: 'Act I: The Genesis Hash & In-Memory Dictionary',
        commitSha: 'd280b18',
        timestamp: 'Day 1 • March 2009',
        file: 'redis.c',
        durationSec: 24,
        dilemma: 'Relational DBs were choking on real-time web counters. Salvatore needed raw in-memory lookup in under 5 microseconds without disk I/O.',
        tradeoff: 'Sacrificed persistent disk ACID transactions in favor of an in-memory hash table with direct memory pointers.',
        narration: "Welcome to Day 1. In March 2009, Salvatore Sanfilippo sits in Sicily frustrated by MySQL latency. Instead of heavy B-Trees, he crafts a lightweight hash table with custom string pointers. Notice: zero mutex locks. Pure sequential memory access.",
        interviewQuestion: 'Why does Redis not use standard C-strings (null-terminated char*)?',
        interviewAnswer: 'Standard C strings require O(N) strlen() lookups and cannot store arbitrary binary bytes. Salvatore designed SDS (Simple Dynamic Strings) which prefix the buffer with length and free capacity, giving O(1) length checks and zero-copy slicing.',
        code: `/* Redis 0.01 Genesis: Pure In-Memory Dictionary */
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

typedef struct dictEntry {
    void *key;
    void *val;
    struct dictEntry *next;
} dictEntry;

typedef struct dictht {
    dictEntry **table;
    unsigned long size;
    unsigned long sizemask;
    unsigned long used;
} dictht;

/* O(1) Memory Bucket Lookup without locking overhead */
dictEntry *dictFind(dictht *ht, const void *key) {
    unsigned int h = dictHashKey(key) & ht->sizemask;
    dictEntry *he = ht->table[h];
    while (he) {
        if (dictCompareKeys(key, he->key))
            return he;
        he = he->next;
    }
    return NULL;
}`
      },
      {
        id: 2,
        title: 'Act II: The Single-Threaded Multiplexing Breakthrough',
        commitSha: 'e713f09',
        timestamp: 'Day 18 • April 2009',
        file: 'ae.c',
        durationSec: 28,
        dilemma: 'Spawning 10,000 OS threads for 10,000 client sockets caused brutal kernel context-switching and stack memory exhaustion.',
        tradeoff: 'Replaced multi-threading with a non-blocking asynchronous event multiplexer (ae.c) wrapping Linux epoll and BSD kqueue.',
        narration: "Here is the turning point of modern backend architecture. Everyone told Salvatore: multi-core CPUs require multi-threading! Salvatore proved the opposite. With epoll_wait, a single thread listens to 10,000 sockets. When data arrives, it executes in RAM and returns in microseconds.",
        interviewQuestion: 'How does a single thread handle 100,000 requests per second in Redis?',
        interviewAnswer: 'Network packet arrival triggers epoll interrupts. The CPU processes commands entirely in RAM without OS context-switching, cache-thrashing, or mutex contention.',
        code: `/* ae.c - The Asynchronous Event Loop Multiplexer */
#include <sys/epoll.h>

typedef struct aeEventLoop {
    int maxfd;
    aeFileEvent events[AE_SETSIZE];
    aeFiredEvent fired[AE_SETSIZE];
    int stop;
} aeEventLoop;

int aeProcessEvents(aeEventLoop *eventLoop, int flags) {
    int numevents = epoll_wait(eventLoop->epoll_fd, eventLoop->events, AE_SETSIZE, -1);
    
    for (int j = 0; j < numevents; j++) {
        aeFileEvent *fe = &eventLoop->events[eventLoop->fired[j].fd];
        int mask = eventLoop->fired[j].mask;
        
        /* ZERO mutex locks! Pure sequential execution in RAM */
        if (mask & AE_READABLE) fe->rfileProc(eventLoop, fe->clientData);
        if (mask & AE_WRITABLE) fe->wfileProc(eventLoop, fe->clientData);
    }
    return numevents;
}`
      }
    ]
  },
  {
    id: 'git',
    title: 'Git: The Content-Addressable Revolution',
    subtitle: 'v0.01 ➔ v2.45 • April 2005',
    creator: 'Linus Torvalds',
    location: 'Portland, Oregon',
    language: 'C',
    runtime: '2 Acts • 10 mins',
    accentColor: '#9c4221', // Rich burnt amber / copper
    goldColor: '#d4af37',
    simulationType: 'git',
    crisis: 'BitKeeper revoked the free Linux kernel license. Linus Torvalds had 10 days to invent a distributed VCS that could track 100,000 files in under 2 seconds without centralized servers or delta patch chaining.',
    synopsis: 'How Linus Torvalds discarded file-by-file delta diffing and modeled version control as a cryptographic Merkle Directed Acyclic Graph (DAG) indexed by 40-character SHA-1 content addresses.',
    learningOutcomes: [
      'Content-Addressable Storage (CAS) with SHA-1/SHA-256',
      'Merkle Trees & O(1) Cryptographic Subtree Diffs',
      'Immutable Blob, Tree, and Commit Object Graphs'
    ],
    chapters: [
      {
        id: 1,
        title: 'Act I: The 10-Day Manifesto: Everything is a SHA-1',
        commitSha: 'e83c516',
        timestamp: 'Day 1 • April 2005',
        file: 'read-cache.c',
        durationSec: 25,
        dilemma: 'CVS and SVN computed slow delta diffs across files. Linus needed instantaneous repository validation across the entire Linux codebase.',
        tradeoff: 'Discarded file diffing. Modeled the repository as an immutable object store indexed purely by cryptographic content hashes.',
        narration: "April 2005. Linus Torvalds locks himself in his home office. In just 48 hours, he codes the foundational truth of Git: files do not have names; files have SHA-1 hashes of their content. If two files have identical code, they share the exact same hash address.",
        interviewQuestion: 'Why is Git called a content-addressable storage engine?',
        interviewAnswer: 'Because object IDs are calculated purely by hashing the raw content (SHA-1/SHA-256). Changing even one comma alters the hash completely, guaranteeing cryptographic immutability.',
        code: `/* read-cache.c - Linus's 10-Day Content-Addressable Object DB */
#include <openssl/sha.h>
#include <sys/stat.h>

struct cache_entry {
    struct stat st;
    unsigned int ce_flags;
    unsigned char sha1[20]; /* 160-bit unique cryptographic address */
    char name[0];
};

/* Convert raw source file into an immutable cryptographic blob */
int write_sha1_file(char *buf, unsigned len, const char *type, unsigned char *return_sha1) {
    SHA_CTX c;
    SHA1_Init(&c);
    SHA1_Update(&c, type, strlen(type));
    SHA1_Update(&c, " ", 1);
    SHA1_Update(&c, buf, len);
    SHA1_Final(return_sha1, &c);
    return write_sha1_buffer(return_sha1, buf, len);
}`
      }
    ]
  },
  {
    id: 'react',
    title: 'React Fiber: The Cooperative Scheduling Engine',
    subtitle: 'v0.1.0 ➔ Fiber • 2017',
    creator: 'Jordan Walke & Sophie Alpert',
    location: 'Menlo Park, California',
    language: 'JavaScript',
    runtime: '2 Acts • 11 mins',
    accentColor: '#1d4ed8', // Royal cinema sapphire
    goldColor: '#d4af37',
    simulationType: 'react',
    crisis: 'The synchronous recursive Virtual DOM walk locked the browser main JavaScript thread on large component trees, causing frame drops and unresponsive user keyboard input during heavy re-renders.',
    synopsis: 'How the React core team rewrote the reconciler into React Fiber: breaking the JavaScript call stack into an interruptible cooperative linked-list work loop within a 16.6ms 60 FPS frame budget.',
    learningOutcomes: [
      'Cooperative Multitasking & Time-Slicing in JavaScript',
      'Fiber Tree Linked-List Architecture (child, sibling, return)',
      'Priority Lanes & RequestIdleCallback Yielding'
    ],
    chapters: [
      {
        id: 1,
        title: 'Act I: The 16.6ms Cooperative Time-Slice Loop',
        commitSha: '6328a9b',
        timestamp: 'Fiber Rewrite • 2017',
        file: 'ReactFiberWorkLoop.js',
        durationSec: 25,
        dilemma: 'Synchronous recursive tree traversal could not be paused once started. If rendering took 50ms, the user experienced 3 dropped animation frames.',
        tradeoff: 'Replaced recursive function calls with a singly-linked-list Fiber tree that can yield control to browser layout events and resume later.',
        narration: "2017 at Facebook. The team tackles the ultimate frontend challenge: 60 FPS fluid rendering. Instead of letting recursion freeze the browser, Fiber introduces the cooperative work loop. Every frame has 16.6 milliseconds. If time runs out, Fiber yields to user clicks.",
        interviewQuestion: 'How does React Fiber achieve time-slicing without multithreading?',
        interviewAnswer: 'Fiber converts the component tree into a singly-linked list (child, sibling, return). A while loop processes one fiber at a time and checks performance.now() against the frame deadline, pausing via MessageChannel/requestIdleCallback when time is exhausted.',
        code: `/* ReactFiberWorkLoop.js - Cooperative Time-Slicing Scheduler */
function workLoopConcurrent() {
    /* Perform work until the browser needs to paint a 60 FPS frame */
    while (workInProgress !== null && !shouldYield()) {
        performUnitOfWork(workInProgress);
    }
}

function shouldYield() {
    /* Check if 16.6ms frame budget has expired */
    var timeElapsed = getCurrentTime() - frameStartTime;
    if (timeElapsed < frameLength) {
        return false;
    }
    /* Yield thread so user clicks and animations remain 60 FPS fluid */
    return true;
}`
      }
    ]
  }
];

/* ─── CODE-TO-MOVIE HEURISTIC AI DIRECTOR ENGINE ─── */
function directMovieFromUserCode(code, language = 'Python', customTitle = '') {
  const cleanTrimmed = code.trim();
  const lowerCode = cleanTrimmed.toLowerCase();
  const lines = cleanTrimmed.split('\n');

  // 1. Detect if code is an arithmetic expression, print statement, or concise calculation
  let expressionData = null;
  const isPrintStatement = /^(print|console\.log|println|fmt\.Print|std::cout|printf|System\.out\.println)/i.test(cleanTrimmed) ||
    /print\s*\(/i.test(cleanTrimmed) || /console\.log\s*\(/i.test(cleanTrimmed);
  
  // Extract arithmetic pattern e.g. 5+7, 10 * 20, 100 / 4, 2 ** 8, etc.
  const arithmeticMatch = cleanTrimmed.match(/(\d+(?:\.\d+)?)\s*([\+\-\*\/\%\^])\s*(\d+(?:\.\d+)?)/);
  const stringLiteralMatch = cleanTrimmed.match(/["'](.*?)["']/);

  if (arithmeticMatch && (lines.length <= 5 || isPrintStatement)) {
    const leftVal = arithmeticMatch[1];
    const op = arithmeticMatch[2];
    const rightVal = arithmeticMatch[3];
    let result = 0;
    const n1 = parseFloat(leftVal);
    const n2 = parseFloat(rightVal);
    if (op === '+') result = n1 + n2;
    else if (op === '-') result = n1 - n2;
    else if (op === '*') result = n1 * n2;
    else if (op === '/') result = n2 !== 0 ? (n1 / n2) : 'Div/0';
    else if (op === '%') result = n1 % n2;
    else if (op === '^') result = Math.pow(n1, n2);

    expressionData = {
      leftVal,
      op,
      rightVal,
      result: String(result),
      rawExpr: `${leftVal} ${op} ${rightVal}`,
      isPrint: isPrintStatement
    };
  } else if (stringLiteralMatch && (lines.length <= 4 || isPrintStatement)) {
    expressionData = {
      leftVal: 'STR',
      op: 'EVAL',
      rightVal: 'IO',
      result: stringLiteralMatch[1],
      rawExpr: stringLiteralMatch[0],
      isPrint: true
    };
  }
  
  // 2. Detect Simulation Archetype
  let simType = 'memory_stack';
  let themeColor = '#10b981'; // Emerald
  let categoryTag = 'General Algorithm';

  if (expressionData) {
    simType = 'ast_expression';
    themeColor = '#38bdf8'; // Cyan
    categoryTag = 'Expression & Bytecode Evaluation';
  } else if (lowerCode.includes('sort') || lowerCode.includes('swap') || lowerCode.includes('partition') || lowerCode.includes('arr[') || lowerCode.includes('bubble') || lowerCode.includes('merge') || lowerCode.includes('quick')) {
    simType = 'array_sort';
    themeColor = '#f59e0b'; // Amber
    categoryTag = 'Sorting & Partitioning';
  } else if (lowerCode.includes('tree') || lowerCode.includes('node') || lowerCode.includes('root') || lowerCode.includes('left') || lowerCode.includes('right') || lowerCode.includes('bst') || lowerCode.includes('trie') || lowerCode.includes('graph')) {
    simType = 'tree_graph';
    themeColor = '#3b82f6'; // Sapphire
    categoryTag = 'Graph & Tree Topology';
  } else if (lowerCode.includes('async') || lowerCode.includes('await') || lowerCode.includes('channel') || lowerCode.includes('routine') || lowerCode.includes('thread') || lowerCode.includes('queue') || lowerCode.includes('socket') || lowerCode.includes('poll') || lowerCode.includes('listen')) {
    simType = 'event_loop';
    themeColor = '#8b5cf6'; // Violet
    categoryTag = 'Concurrency & I/O Multiplexing';
  }

  // 3. Extract Meaningful Function or Class Name
  const funcMatch = code.match(/(?:def|function|func|class|fn|public\s+void|int|public\s+int)\s+([a-zA-Z0-9_]+)/);
  let detectedName = funcMatch ? funcMatch[1] : '';
  if (!detectedName) {
    if (expressionData) {
      detectedName = expressionData.op === '+' ? 'AddEvaluator' : (expressionData.op === '*' ? 'MultiplyEngine' : 'ExpressionEvaluator');
    } else {
      detectedName = customTitle || 'AlgorithmicEngine';
    }
  }
  
  let movieTitle = customTitle.trim();
  if (!movieTitle) {
    if (expressionData) {
      movieTitle = `${language} Runtime: The ${expressionData.rawExpr} = ${expressionData.result} Constant Folding`;
    } else {
      movieTitle = `${detectedName}: The ${categoryTag} Saga`;
    }
  }

  const fileExtension = language === 'Python' ? '.py' : (language === 'JavaScript' ? '.js' : (language === 'Java' ? '.java' : (language === 'C++' ? '.cpp' : (language === 'Go' ? '.go' : (language === 'Rust' ? '.rs' : '.ts')))));
  const fileName = expressionData 
    ? `eval_runtime${fileExtension}`
    : (detectedName.toLowerCase() + fileExtension);

  // 4. Generate 2-Act Cinema Script
  const half = Math.max(1, Math.floor(lines.length / 2));
  const act1Code = lines.slice(0, half).join('\n');
  const act2Code = lines.join('\n');

  return {
    id: 'user-film-' + Date.now(),
    title: movieTitle,
    subtitle: `User Directing • ${language.toUpperCase()}`,
    creator: 'Student Architect',
    location: 'Studio Workspace',
    language: language,
    runtime: '2 Acts • 6 mins',
    accentColor: themeColor,
    goldColor: '#d4af37',
    simulationType: simType,
    expressionData: expressionData,
    isUserFilm: true,
    crisis: expressionData 
      ? `Runtime latency in statement evaluation. In high-frequency computing, parsing unoptimized expressions adds interpreter overhead. This script demonstrates bytecode optimization and constant folding.`
      : `High complexity bottleneck. In production, unoptimized data execution leads to CPU starvation, cache misses, and memory leaks. This code introduces a structured algorithmic flow to bound latency and memory footprint.`,
    synopsis: expressionData
      ? `A student-directed cinematic engineering study in ${language}. Demonstrating how ${language} evaluates ${cleanTrimmed} via Abstract Syntax Trees and CPU registers.`
      : `A student-directed cinematic engineering study in ${language}. Demonstrating how ${detectedName} structures control flow and memory efficiency under execution constraints.`,
    learningOutcomes: expressionData
      ? [
          `Abstract Syntax Tree (AST) & Lexical Tokenization`,
          `Constant Folding in Compiler Peephole Optimizers`,
          `Virtual Machine CPU Registers & Stdout Buffering`
        ]
      : [
          `Algorithmic Time Complexity Analysis in ${language}`,
          `Memory Allocation & Cache Behavior`,
          `Production Edge Cases & Invariant Maintenance`
        ],
    chapters: expressionData ? [
      {
        id: 1,
        title: `Act I: Lexical Tokenization & AST Construction`,
        commitSha: 'a101f' + Math.floor(Math.random() * 899 + 100),
        timestamp: 'Scene 1 • AST Parsing',
        file: fileName,
        durationSec: 22,
        dilemma: `Source code arrives as a raw character stream. The interpreter must parse and validate literals without memory overhead.`,
        tradeoff: `Lexical Abstract Syntax Tree (AST) building vs interpreter string scanning.`,
        narration: expressionData.isPrint
          ? `Act I begins. The ${language} runtime tokenizes '${cleanTrimmed}'. The interpreter frames string literal '${expressionData.result}' into a PyUnicodeObject on the value stack, preparing unbuffered stdout dispatch.`
          : `Act I begins. The compiler lexer tokenizes '${cleanTrimmed}'. Look at the Abstract Syntax Tree constructing: operands ${expressionData.leftVal} and ${expressionData.rightVal} bind to binary operator '${expressionData.op}'. In modern runtimes, constant folding resolves deterministic expressions before bytecode dispatch.`,
        interviewQuestion: `How does the ${language} compiler optimize constant expressions like '${expressionData.rawExpr}'?`,
        interviewAnswer: `Through 'Constant Folding' in the peephole optimizer: pure literal binary operations (${expressionData.rawExpr}) are evaluated into ${expressionData.result} at compile-time, saving runtime CPU instructions.`,
        code: act1Code
      },
      {
        id: 2,
        title: `Act II: PVM Bytecode & Standard Out Execution`,
        commitSha: 'b202e' + Math.floor(Math.random() * 899 + 100),
        timestamp: 'Scene 2 • Stdout Flush',
        file: fileName,
        durationSec: 26,
        dilemma: `Pushing operands onto the value stack and flushing stdout without blocking the event loop.`,
        tradeoff: `Direct CPU register evaluation vs heap object allocation.`,
        narration: expressionData.isPrint
          ? `Act II climax: The Virtual Machine dispatches builtin function '${language === 'Python' ? 'print' : 'console.log'}()'. The stream flushes '${expressionData.result}' directly to standard output in 0.01ms without heap thrashing.`
          : `Act II climax: The Virtual Machine pushes ${expressionData.leftVal} and ${expressionData.rightVal} into CPU registers. Opcode BINARY_OP executes in a single clock cycle, resolving to ${expressionData.result}. The runtime flushes '${expressionData.result}' to stdout in 0.02 milliseconds.`,
        interviewQuestion: `What is the difference between line-buffered and block-buffered output when flushing ${expressionData.result}?`,
        interviewAnswer: `Interactive consoles are line-buffered and flush on newline; redirected pipes are block-buffered (4KB-8KB) to maximize disk/network throughput.`,
        code: act2Code
      }
    ] : [
      {
        id: 1,
        title: `Act I: The Setup & Invariant Guard`,
        commitSha: 'a101f' + Math.floor(Math.random() * 899 + 100),
        timestamp: 'Scene 1 • Initialization',
        file: fileName,
        durationSec: 22,
        dilemma: `Initial inputs must be validated and memory structures framed without redundant re-allocations.`,
        tradeoff: `Structured pre-allocation vs lazy instantiation.`,
        narration: `Act I opens. Look closely at the initialization block in ${fileName}. Here the author establishes invariants, guarding against null boundaries before entering the core execution loop.`,
        interviewQuestion: `What is the worst-case time and space complexity of this ${detectedName} implementation?`,
        interviewAnswer: `Depending on the input topology, the time complexity typically scales according to the branching factor, while auxiliary space is governed by recursion stack depth or allocated structures.`,
        code: act1Code
      },
      {
        id: 2,
        title: `Act II: The Execution Engine & Big-O Climax`,
        commitSha: 'b202e' + Math.floor(Math.random() * 899 + 100),
        timestamp: 'Scene 2 • Convergence',
        file: fileName,
        durationSec: 26,
        dilemma: `Balancing CPU cache efficiency against algorithmic traversal depth.`,
        tradeoff: `Sequential iterative execution vs recursive branching.`,
        narration: `Now comes the algorithmic climax. The main loop executes with precision. Notice how state mutations occur, driving the problem space toward final convergence without memory leaks.`,
        interviewQuestion: `How would you refactor ${detectedName} to run concurrently or across multiple distributed workers?`,
        interviewAnswer: `To parallelize this logic, isolate read-only shared state and partition mutable ranges into independent worker batches using lock-free message queues or concurrent chunks.`,
        code: act2Code
      }
    ]
  };
}

/* ─── LIVING ARCHITECTURE SIMULATION ENGINE (60 FPS CANVAS) ─── */
function LivingArchitectureCanvas({ film, chapter, progress, isPlaying, playbackSpeed }) {
  const canvasRef = useRef(null);
  const animFrameRef = useRef(null);
  const tickRef = useRef(0);
  const isPlayingRef = useRef(isPlaying);
  const progressRef = useRef(progress);
  const playbackSpeedRef = useRef(playbackSpeed);

  // User Interactive View Mode: 'radar' (Image 1 AI Placement Twin Radar) | 'engine' (Code/AST Execution Engine)
  const [canvasViewMode, setCanvasViewMode] = useState('radar');
  const canvasViewModeRef = useRef('radar');

  useEffect(() => {
    canvasViewModeRef.current = canvasViewMode;
  }, [canvasViewMode]);

  const filmId = film?.id || 'user-film';

  // Real-time Dynamic Archetype & Data Extraction (Auto-upgrades any film or code)
  const currentChapter = chapter || (film?.chapters && film.chapters[0]) || {};
  const rawCode = currentChapter.code || (film?.chapters && film.chapters[0]?.code) || '';
  const cleanCode = rawCode.trim();
  const lowerCode = cleanCode.toLowerCase();

  const arithmeticMatch = cleanCode.match(/(\d+(?:\.\d+)?)\s*([\+\-\*/\%\^])\s*(\d+(?:\.\d+)?)/);
  const isPrint = lowerCode.includes('print') || lowerCode.includes('console.log') || lowerCode.includes('echo') || lowerCode.includes('stdout');
  const strMatch = cleanCode.match(/["'](.*?)["']/);
  const extractedString = strMatch ? strMatch[1] : (cleanCode.replace(/^(print|console\.log)\s*[\(\[]?|[\)\];]?$/gi, '').trim() || 'sowban');

  let simType = film?.simulationType;
  if (!simType || simType === 'memory_stack') {
    if (isPrint) {
      simType = 'runtime_io_stream';
    } else if (arithmeticMatch) {
      simType = 'ast_expression';
    } else if (lowerCode.includes('sort') || lowerCode.includes('swap') || lowerCode.includes('arr[')) {
      simType = 'array_sort';
    } else if (lowerCode.includes('tree') || lowerCode.includes('node') || lowerCode.includes('bst')) {
      simType = 'tree_graph';
    } else if (lowerCode.includes('async') || lowerCode.includes('channel') || lowerCode.includes('queue')) {
      simType = 'event_loop';
    } else {
      simType = (filmId === 'redis' ? 'redis' : (filmId === 'git' ? 'git' : (filmId === 'react' ? 'react' : 'general_execution')));
    }
  }

  // Extract Expression Data on the fly if not already provided
  let exprData = film?.expressionData;
  if (!exprData) {
    if (arithmeticMatch) {
      const l = arithmeticMatch[1];
      const op = arithmeticMatch[2];
      const r = arithmeticMatch[3];
      let res = 0;
      const n1 = parseFloat(l), n2 = parseFloat(r);
      if (op === '+') res = n1 + n2;
      else if (op === '-') res = n1 - n2;
      else if (op === '*') res = n1 * n2;
      else if (op === '/') res = n2 !== 0 ? (n1 / n2) : 'Div/0';
      else if (op === '%') res = n1 % n2;
      else if (op === '^') res = Math.pow(n1, n2);
      exprData = { leftVal: l, op: op, rightVal: r, result: String(res), rawExpr: `${l} ${op} ${r}` };
    } else if (isPrint) {
      exprData = { outputText: extractedString, funcName: lowerCode.includes('console.log') ? 'console.log' : 'print', rawExpr: cleanCode.slice(0, 32) };
    }
  }

  // Keep live refs updated without restarting the continuous 60fps render loop
  useEffect(() => {
    isPlayingRef.current = isPlaying;
    progressRef.current = progress;
    playbackSpeedRef.current = playbackSpeed;
  }, [isPlaying, progress, playbackSpeed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    // Ambient Starfield Particles for Deep Space Backdrop
    const stars = Array.from({ length: 42 }).map((_, i) => ({
      x: (i * 73) % 640,
      y: (i * 47) % 520,
      r: (i % 3 === 0) ? 1.8 : ((i % 2 === 0) ? 1.2 : 0.8),
      color: i % 4 === 0 ? '#38bdf8' : (i % 3 === 0 ? '#d4af37' : (i % 2 === 0 ? '#c084fc' : '#ffffff')),
      speed: 0.15 + (i % 5) * 0.08,
      baseAlpha: 0.35 + (i % 5) * 0.12
    }));

    const render = () => {
      // Continuous smooth tick that NEVER resets to 0!
      tickRef.current += 0.035 * (playbackSpeedRef.current || 1);
      const tick = tickRef.current;
      const curProgress = progressRef.current ?? 0;
      const curIsPlaying = isPlayingRef.current ?? false;
      const activeMode = canvasViewModeRef.current;

      const w = canvas.width = Math.max(300, canvas.offsetWidth || 500);
      const h = canvas.height = Math.max(240, canvas.offsetHeight || 380);

      // Deep dark cosmic canvas backing
      ctx.fillStyle = '#07080d';
      ctx.fillRect(0, 0, w, h);

      // ─── AMBIENT STARFIELD PARTICLES ───
      stars.forEach((star, idx) => {
        const sx = (star.x + tick * star.speed * 8) % w;
        const sy = (star.y + Math.sin(tick + idx) * 3) % h;
        const alpha = star.baseAlpha + Math.sin(tick * 2 + idx) * 0.25;
        ctx.beginPath();
        ctx.arc(sx, sy, star.r, 0, Math.PI * 2);
        ctx.fillStyle = star.color;
        ctx.globalAlpha = Math.max(0.1, Math.min(1, alpha));
        ctx.fill();
      });
      ctx.globalAlpha = 1.0;

      // ═══════════════════════════════════════════════════════════════════════
      // 🎯 MODE 1: LIVING ARCHITECTURE AI PLACEMENT TWIN RADAR (MATCHES IMAGE 1)
      // ═══════════════════════════════════════════════════════════════════════
      if (activeMode === 'radar') {
        const cx = w * 0.5;
        const cy = h * 0.48;
        const R = Math.min(w * 0.38, h * 0.36, 155);

        // 1. 3D Perspective Grid Plane converging to vanishing horizon
        const vpX = cx;
        const vpY = cy - 25;
        ctx.strokeStyle = 'rgba(0, 245, 212, 0.07)';
        ctx.lineWidth = 1;

        // Radiating perspective lines
        const rays = 12;
        for (let i = 0; i < rays; i++) {
          const fx = cx + ((i - (rays - 1) / 2) / (rays / 2)) * (w * 0.55);
          const fy = h;
          ctx.beginPath();
          ctx.moveTo(vpX, vpY);
          ctx.lineTo(fx, fy);
          ctx.stroke();
        }

        // Horizontal perspective rungs
        const rungs = 7;
        for (let j = 1; j <= rungs; j++) {
          const t = Math.pow(j / rungs, 1.8);
          const ry = vpY + (h - vpY) * t;
          const rw = (w * 0.55) * t;
          ctx.beginPath();
          ctx.moveTo(cx - rw, ry);
          ctx.lineTo(cx + rw, ry);
          ctx.stroke();
        }

        // 2. Outer Circular Radar Perimeter with Crosshairs
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(0, 245, 212, 0.75)';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#00f5d4';
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.shadowBlur = 0;

        // Concentric distance range rings
        ctx.strokeStyle = 'rgba(0, 245, 212, 0.18)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, R * 0.35, 0, Math.PI * 2);
        ctx.arc(cx, cy, R * 0.68, 0, Math.PI * 2);
        ctx.stroke();

        // Crosshairs along main axes
        ctx.strokeStyle = 'rgba(0, 245, 212, 0.22)';
        ctx.beginPath();
        ctx.moveTo(cx - R - 6, cy); ctx.lineTo(cx + R + 6, cy);
        ctx.moveTo(cx, cy - R - 6); ctx.lineTo(cx, cy + R + 6);
        ctx.stroke();

        // 3. 60 FPS Rotating Radar Sweep Cone
        const sweepAngle = (tick * 1.6) % (Math.PI * 2);
        const coneWidth = 0.42; // ~24 degrees
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.arc(cx, cy, R, sweepAngle, sweepAngle + coneWidth);
        ctx.closePath();

        const sweepGrad = ctx.createRadialGradient(cx, cy, 5, cx, cy, R);
        sweepGrad.addColorStop(0, 'rgba(0, 245, 212, 0.45)');
        sweepGrad.addColorStop(0.7, 'rgba(0, 245, 212, 0.18)');
        sweepGrad.addColorStop(1, 'rgba(0, 245, 212, 0.0)');
        ctx.fillStyle = sweepGrad;
        ctx.fill();
        ctx.restore();

        // 4. 3 Elliptical 3D Planetary Orbits (tilted multi-axis ellipses)
        // Orbit 1: Cyan/Teal tilted ellipse
        const ang1 = -0.48; // -28 deg
        const rx1 = R * 0.98, ry1 = R * 0.42;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang1);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx1, ry1, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
        ctx.lineWidth = 1.6;
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 6;
        ctx.stroke();
        ctx.restore();

        // Orbit 2: Violet/Purple tilted ellipse
        const ang2 = 0.72; // ~41 deg
        const rx2 = R * 0.90, ry2 = R * 0.40;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang2);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx2, ry2, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.65)';
        ctx.lineWidth = 1.6;
        ctx.shadowColor = '#a855f7';
        ctx.shadowBlur = 6;
        ctx.stroke();
        ctx.restore();

        // Orbit 3: Amber/Blue horizontal ellipse
        const ang3 = 0.05;
        const rx3 = R * 1.05, ry3 = R * 0.35;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang3);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx3, ry3, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.55)';
        ctx.lineWidth = 1.6;
        ctx.shadowColor = '#d4af37';
        ctx.shadowBlur = 6;
        ctx.stroke();
        ctx.restore();

        // 5. 4 Orbiting Company Satellites (Parametric calculation matching tilted orbits)
        const getEllipsePoint = (a, rx, ry, tilt) => {
          const x0 = rx * Math.cos(a);
          const y0 = ry * Math.sin(a);
          return {
            x: cx + x0 * Math.cos(tilt) - y0 * Math.sin(tilt),
            y: cy + x0 * Math.sin(tilt) + y0 * Math.cos(tilt)
          };
        };

        const companyNodes = [
          {
            name: 'MICROSOFT',
            color: '#38bdf8',
            halo: '#0284c7',
            pos: getEllipsePoint(tick * 0.65, rx1, ry1, ang1),
            r: 7
          },
          {
            name: 'TCS PRIME',
            color: '#c084fc',
            halo: '#7e22ce',
            pos: getEllipsePoint(tick * 0.55 + 1.6, rx2, ry2, ang2),
            r: 6.5
          },
          {
            name: 'AMAZON TIER 1',
            color: '#fb923c',
            halo: '#c2410c',
            pos: getEllipsePoint(tick * 0.45 + 3.1, rx3, ry3, ang3),
            r: 7.5
          },
          {
            name: 'GOOGLE CLOUD',
            color: '#38bdf8',
            halo: '#0369a1',
            pos: getEllipsePoint(tick * 0.65 + Math.PI, rx1, ry1, ang1),
            r: 7
          }
        ];

        companyNodes.forEach((node) => {
          // Outer glowing halo
          ctx.beginPath();
          ctx.arc(node.pos.x, node.pos.y, node.r + 5, 0, Math.PI * 2);
          ctx.fillStyle = node.halo;
          ctx.globalAlpha = 0.35 + Math.sin(tick * 2) * 0.15;
          ctx.fill();
          ctx.globalAlpha = 1.0;

          // Inner solid orb
          ctx.beginPath();
          ctx.arc(node.pos.x, node.pos.y, node.r, 0, Math.PI * 2);
          ctx.fillStyle = node.color;
          ctx.shadowColor = node.color;
          ctx.shadowBlur = 12;
          ctx.fill();
          ctx.shadowBlur = 0;

          // Company label pill
          ctx.font = 'bold 8.5px monospace';
          ctx.fillStyle = '#ffffff';
          ctx.textAlign = 'left';
          ctx.fillText(node.name, node.pos.x + node.r + 4, node.pos.y + 3);
        });

        // 6. Central Star Beacon with Radial Pulse
        const corePulse = 5 + Math.sin(tick * 4) * 1.5;
        const coreGlow = ctx.createRadialGradient(cx, cy, 2, cx, cy, 22);
        coreGlow.addColorStop(0, '#ffffff');
        coreGlow.addColorStop(0.3, '#00f5d4');
        coreGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = coreGlow;
        ctx.beginPath();
        ctx.arc(cx, cy, 22, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(cx, cy, corePulse, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#00f5d4';
        ctx.shadowBlur = 14;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Finish radar frame and request next frame
        animFrameRef.current = requestAnimationFrame(render);
        return;
      }

      // ═══════════════════════════════════════════════════════════════════════
      // ⚡ MODE 2: CODE EXECUTION ENGINE & AST REACTOR (CLEAN & CENTERED)
      // ═══════════════════════════════════════════════════════════════════════
      // Fine architectural grid lines
      ctx.strokeStyle = 'rgba(212, 175, 55, 0.05)';
      ctx.lineWidth = 1;
      const step = 28;
      for (let x = 0; x < w; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
      }
      for (let y = 0; y < h; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }

      // Code line stepping analysis
      const codeLines = cleanCode.split('\n').filter(l => l.trim().length > 0);
      const activeLineIdx = Math.min(codeLines.length - 1, Math.floor(curProgress * codeLines.length));
      const activeLineText = codeLines[activeLineIdx] || cleanCode.slice(0, 32);

      /* ─── SCENE: REDIS MULTIPLEXING RADAR ─── */
      if (simType === 'redis') {
        const cx = w * 0.5;
        const cy = h * 0.5;
        const radius = Math.min(w, h) * 0.35;

        // 16 Sockets in outer ring
        const sockets = 16;
        for (let i = 0; i < sockets; i++) {
          const ang = (i / sockets) * Math.PI * 2 + (isPlaying ? tick * 0.12 : 0);
          const sx = cx + Math.cos(ang) * (radius + 28);
          const sy = cy + Math.sin(ang) * (radius + 28);

          const active = Math.sin(tick * 2.5 + i) > 0.15;
          ctx.beginPath();
          ctx.arc(sx, sy, active ? 5.5 : 3.5, 0, Math.PI * 2);
          ctx.fillStyle = active ? '#38bdf8' : 'rgba(212, 175, 55, 0.3)';
          ctx.shadowColor = active ? '#38bdf8' : 'transparent';
          ctx.shadowBlur = active ? 10 : 0;
          ctx.fill();

          if (active && isPlaying) {
            const prog = (tick * 1.8 + i) % 1;
            const px = sx + (cx - sx) * prog;
            const py = sy + (cy - sy) * prog;

            ctx.beginPath();
            ctx.arc(px, py, 2.5, 0, Math.PI * 2);
            ctx.fillStyle = '#f43f5e';
            ctx.shadowColor = '#f43f5e';
            ctx.shadowBlur = 8;
            ctx.fill();

            ctx.beginPath();
            ctx.moveTo(sx, sy);
            ctx.lineTo(cx, cy);
            ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }

        // epoll boundary perimeter
        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.35)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Single Thread Sweep Beam
        const sweep = isPlaying ? tick * 2.8 : 0;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(sweep);

        const sweepGrad = ctx.createLinearGradient(0, 0, radius, 0);
        sweepGrad.addColorStop(0, 'rgba(244, 63, 94, 0.9)');
        sweepGrad.addColorStop(1, 'rgba(244, 63, 94, 0.0)');

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, radius, 0, Math.PI / 4);
        ctx.closePath();
        ctx.fillStyle = sweepGrad;
        ctx.fill();
        ctx.restore();

        // Central Single Thread Core
        ctx.beginPath();
        ctx.arc(cx, cy, 34, 0, Math.PI * 2);
        ctx.fillStyle = '#0e111a';
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 16;
        ctx.fill();
        ctx.stroke();

        ctx.shadowBlur = 0;
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SINGLE', cx, cy - 3);
        ctx.fillStyle = '#f43f5e';
        ctx.fillText('THREAD', cx, cy + 9);

        ctx.font = '10px monospace';
        ctx.fillStyle = 'rgba(56, 189, 248, 0.95)';
        ctx.textAlign = 'left';
        ctx.fillText('● epoll_wait(): NON-BLOCKING POLLING', 14, 24);
        ctx.fillStyle = 'rgba(212, 175, 55, 0.85)';
        ctx.fillText('LOCK CONTENTION: 0.00% (ZERO MUTEX)', 14, 40);
        ctx.fillStyle = 'rgba(52, 211, 153, 0.95)';
        ctx.fillText('THROUGHPUT: 125,480 REQ/SEC', 14, 56);
      }

      /* ─── SCENE: GIT MERKLE DAG ─── */
      else if (simType === 'git') {
        const startX = 60;
        const centerY = h * 0.5;

        const nodes = [
          { name: 'Root', sha: 'e83c', x: startX, y: centerY },
          { name: 'Tree', sha: '7bb8', x: startX + 90, y: centerY },
          { name: 'Blob A', sha: 'd910', x: startX + 180, y: centerY - 45 },
          { name: 'Blob B', sha: '41ca', x: startX + 180, y: centerY + 45 },
          { name: 'Commit', sha: '83f9', x: startX + 270, y: centerY }
        ];

        ctx.strokeStyle = 'rgba(212, 175, 55, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(nodes[0].x, nodes[0].y); ctx.lineTo(nodes[1].x, nodes[1].y); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(nodes[1].x, nodes[1].y); ctx.lineTo(nodes[2].x, nodes[2].y); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(nodes[1].x, nodes[1].y); ctx.lineTo(nodes[3].x, nodes[3].y); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(nodes[2].x, nodes[2].y); ctx.lineTo(nodes[4].x, nodes[4].y); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(nodes[3].x, nodes[3].y); ctx.lineTo(nodes[4].x, nodes[4].y); ctx.stroke();

        nodes.forEach((n, i) => {
          const pulse = isPlaying && ((Math.floor(tick * 2) % nodes.length) === i);
          ctx.beginPath();
          ctx.arc(n.x, n.y, pulse ? 13 : 9, 0, Math.PI * 2);
          ctx.fillStyle = pulse ? '#fdba74' : '#ea580c';
          ctx.shadowColor = '#ea580c';
          ctx.shadowBlur = pulse ? 20 : 6;
          ctx.fill();

          ctx.shadowBlur = 0;
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 9px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(n.name, n.x, n.y - 16);
          ctx.fillStyle = 'rgba(212, 175, 55, 0.7)';
          ctx.fillText(n.sha, n.x, n.y + 20);
        });

        ctx.font = '10px monospace';
        ctx.fillStyle = 'rgba(249, 115, 22, 0.95)';
        ctx.textAlign = 'left';
        ctx.fillText('● MERKLE DAG: SHA-1 CONTENT ADDRESS', 14, 24);
        ctx.fillStyle = 'rgba(52, 211, 153, 0.95)';
        ctx.fillText('TREE DIFF SPEED: O(1) CRYPTOGRAPHIC SNAPSHOT', 14, 40);
      }

      /* ─── SCENE: USER DYNAMIC ARRAY SORTING / PARTITION (Python, Java, etc.) ─── */
      else if (simType === 'array_sort') {
        const cx = w * 0.5;
        const cy = h * 0.5;
        const barCount = 12;
        const barW = Math.min(22, (w * 0.75) / barCount);
        const startX = cx - (barCount * barW) / 2;

        for (let i = 0; i < barCount; i++) {
          const val = Math.sin(i * 0.8 + (isPlaying ? tick * 1.5 : 0)) * 40 + 60;
          const bx = startX + i * barW;
          const by = cy + 40 - val;

          const isComparing = Math.floor((tick * 2.5) % barCount) === i;

          ctx.fillStyle = isComparing ? '#fbbf24' : '#38bdf8';
          ctx.shadowColor = isComparing ? '#fbbf24' : '#38bdf8';
          ctx.shadowBlur = isComparing ? 12 : 4;
          ctx.fillRect(bx + 2, by, barW - 4, val);

          ctx.shadowBlur = 0;
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 8px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(Math.floor(val), bx + barW / 2, by - 6);
        }

        ctx.font = '10px monospace';
        ctx.fillStyle = 'rgba(251, 191, 36, 0.95)';
        ctx.textAlign = 'left';
        ctx.fillText('● ARRAY DYNAMIC PARTITION & SWAP', 14, 24);
        ctx.fillStyle = 'rgba(212, 175, 55, 0.85)';
        ctx.fillText(`ACTIVE POINTER: [i=${Math.floor((tick * 2.5) % barCount)}] | SWAPS: 4`, 14, 40);
      }

      /* ─── SCENE: TREE / GRAPH TOPOLOGY ─── */
      else if (simType === 'tree_graph') {
        const cx = w * 0.5;
        const cy = h * 0.45;

        const treeNodes = [
          { name: 'Root', x: cx, y: cy - 40 },
          { name: 'L1', x: cx - 60, y: cy + 10 },
          { name: 'R1', x: cx + 60, y: cy + 10 },
          { name: 'L2', x: cx - 90, y: cy + 60 },
          { name: 'R2', x: cx - 30, y: cy + 60 }
        ];

        ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(treeNodes[0].x, treeNodes[0].y); ctx.lineTo(treeNodes[1].x, treeNodes[1].y);
        ctx.moveTo(treeNodes[0].x, treeNodes[0].y); ctx.lineTo(treeNodes[2].x, treeNodes[2].y);
        ctx.moveTo(treeNodes[1].x, treeNodes[1].y); ctx.lineTo(treeNodes[3].x, treeNodes[3].y);
        ctx.moveTo(treeNodes[1].x, treeNodes[1].y); ctx.lineTo(treeNodes[4].x, treeNodes[4].y);
        ctx.stroke();

        treeNodes.forEach((n, i) => {
          const visited = (Math.floor(tick * 1.8) % treeNodes.length) >= i;
          ctx.beginPath();
          ctx.arc(n.x, n.y, 11, 0, Math.PI * 2);
          ctx.fillStyle = visited ? '#3b82f6' : '#1e1b26';
          ctx.strokeStyle = '#60a5fa';
          ctx.lineWidth = 2;
          ctx.shadowColor = '#60a5fa';
          ctx.shadowBlur = visited ? 14 : 0;
          ctx.fill(); ctx.stroke();
          ctx.shadowBlur = 0;

          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 8px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(n.name, n.x, n.y + 3);
        });

        ctx.font = '10px monospace';
        ctx.fillStyle = 'rgba(96, 165, 250, 0.95)';
        ctx.textAlign = 'left';
        ctx.fillText('● BINARY SEARCH TREE / DAG TOPOLOGY', 14, 24);
        ctx.fillStyle = 'rgba(212, 175, 55, 0.85)';
        ctx.fillText('TRAVERSAL: PRE-ORDER DEPTH-FIRST', 14, 40);
      }

      /* ─── SCENE: EVENT LOOP / CONCURRENCY ─── */
      else if (simType === 'event_loop') {
        const cx = w * 0.5;
        const cy = h * 0.5;
        const radius = Math.min(w, h) * 0.3;

        ctx.beginPath();
        ctx.arc(cx, cy, radius, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.4)';
        ctx.lineWidth = 2;
        ctx.stroke();

        const tasks = 8;
        for (let i = 0; i < tasks; i++) {
          const ang = (i / tasks) * Math.PI * 2 + (isPlaying ? tick * 0.35 : 0);
          const tx = cx + Math.cos(ang) * radius;
          const ty = cy + Math.sin(ang) * radius;
          ctx.beginPath();
          ctx.arc(tx, ty, 6, 0, Math.PI * 2);
          ctx.fillStyle = (i % 2 === 0) ? '#4ade80' : '#f59e0b';
          ctx.shadowColor = '#4ade80';
          ctx.shadowBlur = 10;
          ctx.fill();
        }

        ctx.shadowBlur = 0;
        ctx.beginPath();
        ctx.arc(cx, cy, 28, 0, Math.PI * 2);
        ctx.fillStyle = '#1e1b26';
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 2;
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#fff4d6';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('WORKER', cx, cy - 2);
        ctx.fillStyle = '#4ade80';
        ctx.fillText('DISPATCH', cx, cy + 9);

        ctx.font = '10px monospace';
        ctx.fillStyle = 'rgba(74, 222, 128, 0.95)';
        ctx.textAlign = 'left';
        ctx.fillText('● ASYNC CHANNEL / ROUTINE BUFFER', 14, 24);
        ctx.fillStyle = 'rgba(212, 175, 55, 0.85)';
        ctx.fillText('ACTIVE TASKS: 8 | DEADLOCK: 0.00%', 14, 40);
      }

      /* ─── SCENE: RUNTIME IO STREAM & STDOUT DISPATCH (FOR PRINT / CONSOLE.LOG) ─── */
      else if (simType === 'runtime_io_stream') {
        const outText = exprData?.outputText || 'sowban';
        const func = exprData?.funcName || 'print';
        const cx = w * 0.5;

        // Top Telemetry Header
        ctx.font = '10px monospace';
        ctx.fillStyle = 'rgba(56, 189, 248, 0.95)';
        ctx.textAlign = 'left';
        ctx.fillText('● PYTHON RUNTIME STREAM & BYTECODE DISPATCH', 14, 22);
        ctx.fillStyle = 'rgba(212, 175, 55, 0.85)';
        ctx.fillText(`TARGET: sys.stdout | ENCODING: UTF-8 | FLUSH: 0.01ms`, 14, 38);

        // Stage 1: Left Node - String Literal Heap Object
        const leftX = cx - 95;
        const topY = 65;

        ctx.fillStyle = '#081326';
        ctx.strokeStyle = '#00f5d4';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(leftX - 55, topY - 16, 110, 32);
        ctx.fillRect(leftX - 55, topY - 16, 110, 32);

        ctx.font = 'bold 8px monospace';
        ctx.fillStyle = '#00f5d4';
        ctx.textAlign = 'center';
        ctx.fillText('PyUnicodeObject', leftX, topY - 4);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px monospace';
        ctx.fillText(`"${outText.slice(0, 14)}"`, leftX, topY + 10);

        // Stage 1: Right Node - Function Dispatcher
        const rightX = cx + 95;
        ctx.fillStyle = '#1c1503';
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(rightX - 55, topY - 16, 110, 32);
        ctx.fillRect(rightX - 55, topY - 16, 110, 32);

        ctx.font = 'bold 8px monospace';
        ctx.fillStyle = '#d4af37';
        ctx.fillText('BUILTIN_FUNCTION', rightX, topY - 4);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px monospace';
        ctx.fillText(`${func}()`, rightX, topY + 10);

        // Center Dispatch Nucleus
        const coreY = topY + 40;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(leftX, topY + 16);
        ctx.lineTo(cx, coreY);
        ctx.lineTo(rightX, topY + 16);
        ctx.stroke();

        // Glowing Core Pulse
        ctx.shadowBlur = 14;
        ctx.shadowColor = '#38bdf8';
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(cx, coreY, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 8px monospace';
        ctx.fillText('EXEC', cx, coreY + 3);

        // Traveling Stream Packets from Core to Terminal
        const termY = coreY + 28;
        const termW = Math.min(340, w * 0.90);
        const termX = cx - termW / 2;
        const termH = 46;

        // Vertical down conduit
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, coreY + 13);
        ctx.lineTo(cx, termY);
        ctx.stroke();

        const pulse = (tick * 2.5) % 1;
        const pY = (coreY + 13) + (termY - (coreY + 13)) * pulse;
        ctx.beginPath();
        ctx.arc(cx, pY, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#4ade80';
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#4ade80';
        ctx.fill();
        ctx.shadowBlur = 0;

        // CRT Standard Output Terminal
        ctx.fillStyle = '#050a08';
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 1;
        ctx.strokeRect(termX, termY, termW, termH);
        ctx.fillRect(termX, termY, termW, termH);

        ctx.font = '9px monospace';
        ctx.fillStyle = '#34d399';
        ctx.textAlign = 'left';
        ctx.fillText(`$ python3 -u ${film.chapters?.[0]?.file || 'eval_runtime.py'}`, termX + 10, termY + 15);

        // Printed Output with Bright Green Highlight
        ctx.font = 'bold 13px monospace';
        ctx.fillStyle = '#4ade80';
        ctx.fillText(`>>> ${outText}`, termX + 10, termY + 34);

        // Blinking Cursor
        if (Math.floor(tick * 3) % 2 === 0) {
          const cursorX = termX + 10 + (outText.length * 8) + 38;
          ctx.fillRect(cursorX, termY + 23, 6, 12);
        }

        // Live Audio/Frequency Waveform along bottom of visualizer
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.4)';
        ctx.lineWidth = 1.5;
        const waveY = termY + termH + 10;
        for (let x = 0; x < w; x += 4) {
          const wy = waveY + Math.sin(x * 0.04 + tick * 3) * 4;
          if (x === 0) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
        }
        ctx.stroke();
      }

      /* ─── SCENE: HOLLYWOOD QUANTUM ARITHMETIC & AST FUSION REACTOR ─── */
      else if (simType === 'ast_expression') {
        const expr = exprData || { leftVal: '5', op: '+', rightVal: '7', result: '12', rawExpr: '5 + 7' };
        const cx = w * 0.5;
        const topY = 65;

        // Radial glow background behind reactor
        const bgGlow = ctx.createRadialGradient(cx, topY, 10, cx, topY, 150);
        bgGlow.addColorStop(0, 'rgba(56, 189, 248, 0.15)');
        bgGlow.addColorStop(1, 'transparent');
        ctx.fillStyle = bgGlow;
        ctx.fillRect(0, 0, w, h);

        const leftX = cx - 75;
        const rightX = cx + 75;
        const opX = cx;
        const opY = topY;

        // Dynamic electric laser tracks connecting operands to operator
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(leftX, topY); ctx.lineTo(opX, opY);
        ctx.moveTo(rightX, topY); ctx.lineTo(opX, opY);
        ctx.stroke();

        // Photon laser energy pulses flowing into the operator core
        const pulse = (tick * 2.2) % 1;
        const p1x = leftX + (opX - leftX) * pulse;
        const p2x = rightX + (opX - rightX) * pulse;
        ctx.beginPath();
        ctx.arc(p1x, opY, 3.5, 0, Math.PI * 2);
        ctx.arc(p2x, opY, 3.5, 0, Math.PI * 2);
        ctx.fillStyle = '#38bdf8';
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;

        // Left Operand Plasma Sphere
        ctx.beginPath();
        ctx.arc(leftX, topY, 18, 0, Math.PI * 2);
        ctx.fillStyle = '#091e3a';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 14;
        ctx.fill(); ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 13px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(expr.leftVal, leftX, topY + 4);

        ctx.font = '8px monospace';
        ctx.fillStyle = '#7dd3fc';
        ctx.fillText('LITERAL R0', leftX, topY + 28);

        // Right Operand Plasma Sphere
        ctx.beginPath();
        ctx.arc(rightX, topY, 18, 0, Math.PI * 2);
        ctx.fillStyle = '#091e3a';
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 14;
        ctx.fill(); ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 13px monospace';
        ctx.fillText(expr.rightVal, rightX, topY + 4);

        ctx.font = '8px monospace';
        ctx.fillStyle = '#7dd3fc';
        ctx.fillText('LITERAL R1', rightX, topY + 28);

        // Center Operator Fusion Core
        ctx.beginPath();
        ctx.arc(opX, opY, 22, 0, Math.PI * 2);
        ctx.fillStyle = '#1c1503';
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = '#d4af37';
        ctx.shadowBlur = 18;
        ctx.fill(); ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#fef08a';
        ctx.font = 'bold 16px monospace';
        ctx.fillText(expr.op || '+', opX, opY + 5);

        ctx.font = 'bold 8px monospace';
        ctx.fillStyle = '#d4af37';
        ctx.fillText('BINARY_OP', opX, opY - 26);

        // Vertical Laser Beam downward to ALU Output Result
        const resY = topY + 56;
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(opX, opY + 22);
        ctx.lineTo(opX, resY - 18);
        ctx.stroke();

        // Result Accumulator Sphere
        ctx.beginPath();
        ctx.arc(opX, resY, 18, 0, Math.PI * 2);
        ctx.fillStyle = '#062817';
        ctx.strokeStyle = '#4ade80';
        ctx.lineWidth = 2;
        ctx.shadowColor = '#4ade80';
        ctx.shadowBlur = 16;
        ctx.fill(); ctx.stroke();
        ctx.shadowBlur = 0;

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 13px monospace';
        ctx.fillText(expr.result, opX, resY + 4);

        // High-Tech CRT Phosphor Terminal Monitor (Compact)
        const termY = resY + 26;
        const termW = Math.min(320, w * 0.88);
        const termX = cx - termW / 2;
        const termH = 44;

        ctx.fillStyle = '#050a08';
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 1;
        ctx.strokeRect(termX, termY, termW, termH);
        ctx.fillRect(termX, termY, termW, termH);

        ctx.font = '9px monospace';
        ctx.fillStyle = '#34d399';
        ctx.textAlign = 'left';
        ctx.fillText(`$ python -u ${film.chapters[0]?.file || 'eval_runtime.py'}`, termX + 8, termY + 15);

        ctx.font = 'bold 12px monospace';
        ctx.fillStyle = '#4ade80';
        ctx.fillText(`>>> ${expr.result}`, termX + 8, termY + 33);

        // Top Telemetry Header
        ctx.font = '10px monospace';
        ctx.fillStyle = 'rgba(56, 189, 248, 0.95)';
        ctx.textAlign = 'left';
        ctx.fillText('● QUANTUM ARITHMETIC & AST BYTECODE REACTOR', 14, 22);
        ctx.fillStyle = 'rgba(212, 175, 55, 0.85)';
        ctx.fillText(`EXPR: ${expr.rawExpr} = ${expr.result} | CONSTANT FOLDING: 100% | 60 FPS`, 14, 38);
      }

      /* ─── SCENE: LIVING MICRO-ARCHITECTURE BUS & CPU REGISTERS (GENERAL CODE) ─── */
      else {
        const cx = w * 0.5;
        const cy = h * 0.5;

        // Left Memory Address Bus Rail with glowing nodes
        const busX = w * 0.18;
        ctx.strokeStyle = 'rgba(212, 175, 55, 0.4)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(busX, 55); ctx.lineTo(busX, h - 55);
        ctx.stroke();

        // Moving Data Packets on Bus Rail
        const busProg = (tick * 1.5) % 1;
        const bpy = 55 + (h - 110) * busProg;
        ctx.beginPath();
        ctx.arc(busX, bpy, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#f59e0b';
        ctx.shadowColor = '#f59e0b';
        ctx.shadowBlur = 10;
        ctx.fill();
        ctx.shadowBlur = 0;

        // 4 Dynamic Stack Frames along the bus
        const frames = [
          { addr: '0x7FFE0', name: 'Main Thread Frame', active: true },
          { addr: '0x7FFE8', name: 'Scope & Invariants', active: progress > 0.3 },
          { addr: '0x7FFF0', name: 'Call Stack Pointer [RSP]', active: progress > 0.6 }
        ];

        frames.forEach((frame, i) => {
          const fy = 65 + i * 42;
          const fw = Math.min(220, w * 0.5);
          const fx = busX + 18;

          ctx.fillStyle = frame.active ? '#15131d' : '#0a090e';
          ctx.strokeStyle = frame.active ? '#d4af37' : '#2b2520';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(fx, fy, fw, 32);
          ctx.fillRect(fx, fy, fw, 32);

          // Connector line from bus to frame
          ctx.beginPath();
          ctx.moveTo(busX, fy + 16); ctx.lineTo(fx, fy + 16);
          ctx.strokeStyle = frame.active ? '#d4af37' : 'rgba(212, 175, 55, 0.2)';
          ctx.stroke();

          ctx.font = 'bold 9px monospace';
          ctx.fillStyle = frame.active ? '#fef08a' : '#736b5e';
          ctx.textAlign = 'left';
          ctx.fillText(`${frame.addr}: ${frame.name}`, fx + 8, fy + 20);
        });

        // Right CPU Register Bank HUD
        const regX = w * 0.72;
        const regY = 70;
        const registers = [
          { reg: 'RAX', val: `0x00${Math.floor(progress * 42).toString(16).padStart(2, '0').toUpperCase()}` },
          { reg: 'RBX', val: '0x004F' },
          { reg: 'RSP', val: '0x7FFE8' },
          { reg: 'RIP', val: '0x0400' }
        ];

        ctx.font = 'bold 9px monospace';
        ctx.fillStyle = '#d4af37';
        ctx.textAlign = 'left';
        ctx.fillText('CPU REGISTERS', regX, regY - 8);

        registers.forEach((r, idx) => {
          const ry = regY + idx * 26;
          ctx.fillStyle = '#0f172a';
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 1;
          ctx.strokeRect(regX, ry, 88, 20);
          ctx.fillRect(regX, ry, 88, 20);

          ctx.fillStyle = '#38bdf8';
          ctx.fillText(`${r.reg}:`, regX + 5, ry + 14);
          ctx.fillStyle = '#ffffff';
          ctx.fillText(r.val, regX + 35, ry + 14);
        });

        // Bottom Digital Waveform Oscilloscope
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.5)';
        ctx.lineWidth = 1.5;
        for (let x = 0; x < w; x += 4) {
          const wy = h * 0.82 + Math.sin(x * 0.04 + tick * 3) * 8 + Math.cos(x * 0.02 - tick) * 4;
          if (x === 0) ctx.moveTo(x, wy); else ctx.lineTo(x, wy);
        }
        ctx.stroke();

        ctx.font = '10px monospace';
        ctx.fillStyle = 'rgba(212, 175, 55, 0.95)';
        ctx.textAlign = 'left';
        ctx.fillText('● DYNAMIC CPU REGISTER & MEMORY PIPELINE', 14, 24);
        ctx.fillStyle = 'rgba(52, 211, 153, 0.95)';
        ctx.fillText('BUS FREQ: 4.8 GHz | STACK DEPTH: 3 FRAMES | ZERO MUTEX LOCKS', 14, 40);
      }

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [film, chapter]);

  const actNumber = String(chapter?.id || 1).padStart(2, '0');

  return (
    <div className="w-full h-full relative overflow-hidden bg-[#07080d] flex flex-col justify-between">
      {/* ─── TOP HEADER (MATCHES IMAGE 1) ─── */}
      <div className="relative z-20 px-3.5 pt-2.5 pb-1 flex items-center justify-between text-xs font-mono pointer-events-auto">
        <div className="flex items-center gap-1.5 text-[#d4af37]">
          <Cpu className="w-3.5 h-3.5 text-[#d4af37] shrink-0" />
          <span className="font-bold tracking-wider text-[10px] sm:text-[11px] uppercase">
            LIVING ARCHITECTURE SIMULATION
          </span>
        </div>

        {/* View Switcher: Radar vs Engine Toggle */}
        <div className="flex items-center gap-2">
          <div className="flex items-center p-0.5 rounded-lg bg-[#0e0e16] border border-[#2b2520]">
            <button
              onClick={() => setCanvasViewMode('radar')}
              className={`px-2 py-0.5 rounded text-[10px] font-mono transition-all ${
                canvasViewMode === 'radar'
                  ? 'bg-[#00f5d4]/20 text-[#00f5d4] border border-[#00f5d4]/40 font-bold shadow-[0_0_8px_rgba(0,245,212,0.3)]'
                  : 'text-[#8e8576] hover:text-[#d4af37]'
              }`}
              title="Show Image 1 AI Placement Twin Radar"
            >
              🎯 RADAR
            </button>
            <button
              onClick={() => setCanvasViewMode('engine')}
              className={`px-2 py-0.5 rounded text-[10px] font-mono transition-all ${
                canvasViewMode === 'engine'
                  ? 'bg-[#d4af37]/20 text-[#fef08a] border border-[#d4af37]/40 font-bold shadow-[0_0_8px_rgba(212,175,55,0.3)]'
                  : 'text-[#8e8576] hover:text-[#d4af37]'
              }`}
              title="Show Bytecode Execution Engine"
            >
              ⚡ ENGINE
            </button>
          </div>

          <div className="px-2 py-0.5 rounded border border-[#00f5d4]/40 bg-[#00f5d4]/10 text-[#00f5d4] text-[9px] font-mono font-bold tracking-wider shrink-0 shadow-[0_0_10px_rgba(0,245,212,0.15)]">
            60 FPS HARDWARE ACCELERATED
          </div>
        </div>
      </div>

      {/* ─── 60 FPS HARDWARE ACCELERATED CANVAS ─── */}
      <div className="w-full flex-1 relative min-h-0">
        <canvas ref={canvasRef} className="w-full h-full block" />

        {/* Dynamic Center Badge (When in Radar Mode) */}
        {canvasViewMode === 'radar' && (
          <div className="absolute top-2 left-1/2 -translate-x-1/2 pointer-events-none">
            <div className="px-3.5 py-1 rounded-full bg-[#05111d]/90 border border-[#00f5d4]/60 shadow-[0_0_15px_rgba(0,245,212,0.3)] text-[#00f5d4] text-[10px] font-mono font-bold tracking-widest uppercase flex items-center gap-1.5">
              <span>★</span>
              <span>94.8% AI READINESS</span>
              <span>★</span>
            </div>
          </div>
        )}
      </div>

      {/* ─── BOTTOM CONCEPT MODEL FOOTER CARD (MATCHES IMAGE 1) ─── */}
      <div className="relative z-20 px-3 pb-2.5 pt-1 pointer-events-none">
        <div className="p-2.5 sm:p-3 rounded-xl bg-[#0a0a12]/95 border border-[#2b2520] shadow-lg flex items-center justify-between">
          <div>
            <div className="text-[9px] font-mono text-[#d4af37] uppercase tracking-widest mb-0.5">
              CONCEPT MODEL :
            </div>
            <div className="text-xs sm:text-[13px] font-sans font-bold text-white tracking-wide">
              {canvasViewMode === 'radar' 
                ? 'AI Placement Twin & Dynamic Readiness Index' 
                : `${film.title || 'Runtime Execution Engine'}`}
            </div>
          </div>

          <div className="text-right font-mono shrink-0 pl-3">
            <div className="text-[9px] text-[#d4af37] tracking-wider uppercase">ACT</div>
            <div className="text-sm sm:text-base font-bold text-[#d4af37] leading-tight">{actNumber}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ─── MAIN CODECINEMA™ LIVING CODE THEATER COMPONENT ─── */
export default function CodeCinema({ setActiveTab, user }) {
  // Saved / Dynamic Film List
  const [allFilms, setAllFilms] = useState(() => {
    try {
      const saved = localStorage.getItem('lumixora_custom_cinema_films');
      if (saved) {
        const parsed = JSON.parse(saved);
        return [...parsed, ...CANONICAL_FILMS];
      }
    } catch (e) {}
    return CANONICAL_FILMS;
  });

  // 5 Stages: 'premiere' | 'opening_curtains' | 'countdown' | 'playing' | 'paused'
  const [cinemaStage, setCinemaStage] = useState('premiere');
  const [selectedFilmIndex, setSelectedFilmIndex] = useState(0);
  const [selectedChapterIndex, setSelectedChapterIndex] = useState(0);
  
  // Shared Synchronized Playback Engine Timeline
  const [timelineTime, setTimelineTime] = useState(0); // Elapsed seconds in chapter
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(true);
  const [isScoreEnabled, setIsScoreEnabled] = useState(true);
  const [countdownNumber, setCountdownNumber] = useState(null);
  const [cameraAngle, setCameraAngle] = useState('dual'); // 'dual' | 'radar' | 'teleprompter'
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [isWidescreen, setIsWidescreen] = useState(true);
  const [lightsDimmed, setLightsDimmed] = useState(true);
  const [showEndCredits, setShowEndCredits] = useState(false);
  const [showIntermissionQuiz, setShowIntermissionQuiz] = useState(false);
  const [quizAnswered, setQuizAnswered] = useState(null);
  
  // Code-to-Movie Director Studio Modal
  const [isDirectorStudioOpen, setIsDirectorStudioOpen] = useState(false);
  const [studioCode, setStudioCode] = useState(CODE_PRESETS.python_quicksort.code);
  const [studioLang, setStudioLang] = useState('Python');
  const [studioTitle, setStudioTitle] = useState('');
  const [isDirectingMovie, setIsDirectingMovie] = useState(false);

  // Interactive AI Director & Fork Sandbox
  const [showAskDirector, setShowAskDirector] = useState(false);
  const [directorQuestion, setDirectorQuestion] = useState('');
  const [directorAnswer, setDirectorAnswer] = useState('');
  const [isAskingAi, setIsAskingAi] = useState(false);
  const [showForkModal, setShowForkModal] = useState(false);
  const [forkedCode, setForkedCode] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  const film = allFilms[selectedFilmIndex] || allFilms[0];
  const chapter = film.chapters[selectedChapterIndex] || film.chapters[0];
  const fullCode = chapter.code;
  const chapterDuration = chapter.durationSec || 25;

  // Dynamic Narration Upgrade (If cached film has generic commentary for expressions)
  const cleanFullCode = fullCode.trim();
  const activeArith = cleanFullCode.match(/(\d+(?:\.\d+)?)\s*([\+\-\*\/\%\^])\s*(\d+(?:\.\d+)?)/);
  const isCalcOrPrint = cleanFullCode.toLowerCase().includes('print') || activeArith;
  let effectiveNarration = chapter.narration;

  if (isCalcOrPrint && (
    chapter.narration.includes('algorithmicengine') || 
    chapter.narration.includes('initialization block') || 
    chapter.narration.includes('null boundaries') ||
    chapter.narration.includes('STR and IO') ||
    chapter.narration.includes('binary operator \'EVAL\'') ||
    (cleanFullCode.toLowerCase().includes('print') && chapter.narration.includes('binary operator'))
  )) {
    if (activeArith) {
      const l = activeArith[1], op = activeArith[2], r = activeArith[3];
      const res = op === '+' ? (Number(l) + Number(r)) : (op === '*' ? (Number(l) * Number(r)) : (Number(l) - Number(r)));
      effectiveNarration = chapter.id === 1
        ? `Act I: Lexical Tokenization & AST Construction. The Python parser evaluates '${cleanFullCode}'. Operands ${l} and ${r} fuse through binary operator '${op}'. Compile-time constant folding evaluates ${l} ${op} ${r} into ${res} before runtime bytecode dispatch.`
        : `Act II: PVM Bytecode & Stdout Flush. Opcode BINARY_OP executes in 1 clock cycle. Operands resolve to ${res}, and the standard output stream flushes '${res}' to stdout in 0.01ms without heap allocation.`;
    } else {
      const strMatch = cleanFullCode.match(/["'](.*?)["']/);
      const val = strMatch ? strMatch[1] : 'output';
      effectiveNarration = `Act I: Python Runtime & Stdout Stream. The parser compiles '${cleanFullCode}', loads string literal "${val}" from the heap, and flushes directly to sys.stdout in 0.01ms.`;
    }
  }

  const isPlaying = cinemaStage === 'playing';
  const progressRatio = Math.min(1, Math.max(0, timelineTime / chapterDuration));
  const displayedCodeLength = Math.floor(fullCode.length * Math.min(1, progressRatio * 1.3));

  // Reset timeline on film or chapter change
  useEffect(() => {
    setTimelineTime(0);
    setShowEndCredits(false);
    setShowIntermissionQuiz(false);
    setQuizAnswered(null);
    if (cinemaStage !== 'premiere') {
      setCinemaStage('playing');
    }
  }, [selectedFilmIndex, selectedChapterIndex]);

  // Synchronized Master Timeline Clock
  useEffect(() => {
    let interval = null;
    if (isPlaying) {
      interval = setInterval(() => {
        setTimelineTime((prev) => {
          const next = prev + 0.1 * playbackSpeed;
          if (next >= chapterDuration) {
            setCinemaStage('paused');
            cinemaAudio.stopScore();
            if (selectedChapterIndex >= film.chapters.length - 1) {
              setShowEndCredits(true);
            } else {
              setShowIntermissionQuiz(true);
            }
            return chapterDuration;
          }
          return next;
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isPlaying, chapterDuration, playbackSpeed, selectedChapterIndex, film.chapters.length]);

  // Synchronized Voice Narration (with Graceful Offline Fallback)
  useEffect(() => {
    if (isVoiceEnabled && isPlaying && cinemaStage === 'playing') {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(effectiveNarration);
        utterance.rate = 1.0 * playbackSpeed;
        utterance.pitch = 1.0;
        try {
          const voices = window.speechSynthesis.getVoices();
          if (voices && voices.length > 0) {
            const highQualityVoice = voices.find(v => 
              v.lang.startsWith('en') && 
              (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Samantha') || v.name.includes('Daniel') || v.name.includes('Siri'))
            ) || voices.find(v => v.lang.startsWith('en'));
            if (highQualityVoice) utterance.voice = highQualityVoice;
          }
        } catch (e) {}
        window.speechSynthesis.speak(utterance);
      }
    } else {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    }
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [isVoiceEnabled, isPlaying, cinemaStage, effectiveNarration, playbackSpeed]);

  // 🎬 Stage 02: Curtains Open & Vintage SMPTE 3-2-1 Countdown Trigger
  const triggerOpenCurtainsAndCountdown = () => {
    setCinemaStage('opening_curtains');
    cinemaAudio.playDeepNote();

    setTimeout(() => {
      setCinemaStage('countdown');
      setCountdownNumber(3);
      cinemaAudio.playCountdownBeep(440);

      const c2 = setTimeout(() => {
        setCountdownNumber(2);
        cinemaAudio.playCountdownBeep(554);
      }, 850);

      const c1 = setTimeout(() => {
        setCountdownNumber(1);
        cinemaAudio.playCountdownBeep(659);
      }, 1700);

      const cGo = setTimeout(() => {
        setCountdownNumber(null);
        cinemaAudio.playCountdownBeep(880);
        setCinemaStage('playing');
        if (isScoreEnabled) {
          cinemaAudio.startScore();
        }
      }, 2550);
    }, 1100);
  };

  const togglePlayPause = () => {
    if (cinemaStage === 'premiere') {
      triggerOpenCurtainsAndCountdown();
      return;
    }
    if (timelineTime >= chapterDuration) {
      setTimelineTime(0);
      setCinemaStage('playing');
      if (isScoreEnabled) cinemaAudio.startScore();
      return;
    }
    if (isPlaying) {
      setCinemaStage('paused');
      cinemaAudio.stopScore();
    } else {
      setCinemaStage('playing');
      if (isScoreEnabled) cinemaAudio.startScore();
    }
  };

  const handleNextChapter = () => {
    if (selectedChapterIndex < film.chapters.length - 1) {
      setSelectedChapterIndex(selectedChapterIndex + 1);
    } else if (selectedFilmIndex < allFilms.length - 1) {
      setSelectedFilmIndex(selectedFilmIndex + 1);
      setSelectedChapterIndex(0);
    }
  };

  const handlePrevChapter = () => {
    if (selectedChapterIndex > 0) {
      setSelectedChapterIndex(selectedChapterIndex - 1);
    }
  };

  // 🎬 Render Custom Film From User Code (Direct Studio)
  const handleRenderUserFilm = () => {
    if (!studioCode.trim()) return;
    setIsDirectingMovie(true);

    setTimeout(() => {
      const generatedFilm = directMovieFromUserCode(studioCode, studioLang, studioTitle);
      
      const updated = [generatedFilm, ...allFilms];
      setAllFilms(updated);
      setSelectedFilmIndex(0);
      setSelectedChapterIndex(0);
      setCinemaStage('premiere');
      setIsDirectingMovie(false);
      setIsDirectorStudioOpen(false);

      // Cache custom films in localStorage
      try {
        const customOnly = updated.filter(f => f.isUserFilm);
        localStorage.setItem('lumixora_custom_cinema_films', JSON.stringify(customOnly.slice(0, 5)));
      } catch (e) {}
    }, 450);
  };

  // Stage 04: Pause & Ask AI Director
  const handlePauseAndAsk = (presetQ = null) => {
    setCinemaStage('paused');
    cinemaAudio.stopScore();
    setShowAskDirector(true);

    const questionToAsk = presetQ || directorQuestion || `Why did ${film.creator} make this specific architectural decision at this moment?`;
    setDirectorQuestion(questionToAsk);
    setIsAskingAi(true);

    setTimeout(() => {
      setDirectorAnswer(`[AI Director Analysis at ${timelineTime.toFixed(1)}s in ${chapter.file}]:\n\nIn this execution block, the author minimizes algorithmic complexity by maintaining strict state invariants. By avoiding uncontrolled allocations inside the hot loop, memory addresses remain cache-resident.\n\nFrom a system architecture perspective, this prevents unbounded thread stalls and guarantees deterministic O(1) or O(log N) latency bounds under high concurrency.`);
      setIsAskingAi(false);
    }, 550);
  };

  // Stage 05: Fork the Scene into Runnable Sandbox
  const handleForkScene = () => {
    setCinemaStage('paused');
    cinemaAudio.stopScore();
    setForkedCode(fullCode);
    setShowForkModal(true);
  };

  // Keyboard Shortcuts: Spacebar (Play/Pause), F (Fullscreen Theater), Esc (Exit), C (Curtains Toggle)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.code === 'Space') {
        e.preventDefault();
        togglePlayPause();
      } else if (e.code === 'KeyF') {
        e.preventDefault();
        setIsFullscreen(prev => !prev);
      } else if (e.code === 'KeyC') {
        e.preventDefault();
        setCinemaStage(prev => (prev === 'premiere' ? 'playing' : 'premiere'));
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        setTimelineTime(prev => Math.max(0, prev - 5));
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        setTimelineTime(prev => Math.min(chapterDuration, prev + 5));
      } else if (e.code === 'KeyM') {
        e.preventDefault();
        setIsScoreEnabled(prev => {
          if (prev) cinemaAudio.stopScore();
          else if (cinemaStage === 'playing') cinemaAudio.startScore();
          return !prev;
        });
      } else if (e.code === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [cinemaStage, timelineTime, chapterDuration, isFullscreen]);

  const areCurtainsClosed = cinemaStage === 'premiere';

  return (
    <div className={`min-h-screen ${lightsDimmed && !areCurtainsClosed ? 'bg-[#020203]' : 'bg-[#060608]'} text-[#ede8de] font-serif selection:bg-[#d4af37]/30 selection:text-[#fff4d6] transition-all flex flex-col justify-between overflow-x-hidden ${isFullscreen ? 'fixed inset-0 z-50 p-0 bg-black' : 'p-3 sm:p-6 lg:p-8 pb-32 sm:pb-36 lg:pb-24'}`}>
      
      {/* ─── AUDITORIUM PROSCENIUM ARCH & CEILING ─── */}
      <div className="w-full max-w-7xl mx-auto flex flex-col items-center relative z-20">
        
        {/* Burnished Brass Arch Plaque Header */}
        <div className="w-full flex items-center justify-between border-b border-[#d4af37]/20 pb-3 mb-4 text-xs font-mono">
          <div className="flex items-center gap-2.5 text-[#d4af37]">
            <Clapperboard className="w-4 h-4 text-[#d4af37]" />
            <span className="font-serif font-black tracking-widest uppercase text-sm sm:text-base text-[#f5ebd7]">
              CodeCinema™
            </span>
            <span className="text-[#8e8576] hidden sm:inline">• Universal Code-to-Movie Engine</span>
            <span className="px-2 py-0.5 rounded border border-[#d4af37]/40 bg-[#d4af37]/10 text-[9px] font-mono tracking-wider font-bold text-[#d4af37]">
              ALL LANGUAGES
            </span>
          </div>

          {/* Quick Header Actions: "Direct Your Own Movie" & Fullscreen */}
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setIsDirectorStudioOpen(true)}
              className="px-3.5 py-1.5 rounded-lg border border-[#d4af37] bg-gradient-to-r from-[#d4af37]/20 to-[#b38728]/30 hover:brightness-125 text-xs text-[#fff4d6] font-mono font-bold flex items-center gap-2 cursor-pointer transition-all shadow-[0_0_12px_rgba(212,175,55,0.2)]"
            >
              <Wand2 className="w-3.5 h-3.5 text-[#d4af37]" />
              <span>Direct Your Code Movie</span>
            </button>

            <button
              onClick={() => setCinemaStage(prev => prev === 'premiere' ? 'playing' : 'premiere')}
              className="px-3 py-1.5 rounded-lg border border-[#d4af37]/30 bg-[#121118] hover:bg-[#1f1d28] text-xs text-[#d4af37] font-mono flex items-center gap-1.5 cursor-pointer transition-all"
              title="Toggle Proscenium Curtains [C]"
            >
              <span>🎭</span>
              <span className="hidden sm:inline">{areCurtainsClosed ? 'Retract Curtains' : 'Close Curtains'}</span>
            </button>

            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1.5 rounded-lg border border-[#d4af37]/30 bg-[#121118] hover:bg-[#1f1d28] text-[#d4af37] cursor-pointer transition-all"
              title="Fullscreen Cinema [F]"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Film Repertoire Selection Marquee (Includes User Custom Films) */}
        <div className="w-full flex items-center gap-3 overflow-x-auto pb-2 custom-scrollbar mb-4">
          
          {/* Create Film Action Pill */}
          <button
            onClick={() => setIsDirectorStudioOpen(true)}
            className="px-4 py-2 rounded-xl border border-dashed border-[#d4af37]/60 bg-[#14121a] hover:bg-[#201d29] text-left shrink-0 transition-all flex items-center gap-2.5 cursor-pointer text-[#d4af37]"
          >
            <PlusCircle className="w-4 h-4 text-[#d4af37]" />
            <div>
              <div className="text-xs font-mono font-bold text-[#f5ebd7]">+ Direct Film</div>
              <div className="text-[10px] font-mono text-[#a39785]">Any Language</div>
            </div>
          </button>

          {allFilms.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => {
                setSelectedFilmIndex(idx);
                setSelectedChapterIndex(0);
                setCinemaStage('premiere');
              }}
              className={`px-4 py-2 rounded-xl border text-left shrink-0 transition-all flex items-center gap-3 cursor-pointer ${
                selectedFilmIndex === idx
                  ? 'border-[#d4af37] bg-[#1a171d] text-[#fff4d6] shadow-[0_0_15px_rgba(212,175,55,0.15)] scale-[1.01]'
                  : 'border-[#332b27] bg-[#0d0c10] text-[#9c9384] hover:text-[#ede8de] hover:border-[#63554b]'
              }`}
            >
              <div 
                className="w-7 h-7 rounded-lg flex items-center justify-center font-serif font-black text-xs text-white shadow shrink-0"
                style={{ background: item.accentColor }}
              >
                {item.title.charAt(0)}
              </div>
              <div>
                <div className="text-xs font-serif font-bold text-[#f5ebd7] leading-tight truncate max-w-[200px]">
                  {item.title.split(':')[0]}
                </div>
                <div className="text-[10px] font-mono text-[#a39785]">
                  {item.creator} • {item.language || 'C'}
                </div>
              </div>
            </button>
          ))}
        </div>

      </div>

      {/* ─── THE MAIN CINEMASCOPE 2.39:1 VIRTUAL AUDITORIUM STAGE ─── */}
      <div className="w-full max-w-7xl mx-auto flex-1 flex flex-col justify-center relative z-10 my-2">
        
        {/* Dynamic Bias "Ambilight" Theater Glow behind Screen */}
        <div 
          className="absolute inset-0 pointer-events-none -z-10 blur-[130px] opacity-25 transition-all duration-1000"
          style={{ background: isPlaying ? `radial-gradient(circle at 50% 40%, ${film.accentColor} 0%, transparent 70%)` : 'transparent' }}
        />

        {/* 🎬 THE PROSCENIUM FRAME & 2.39:1 CURVED SILVER SCREEN 🎬 */}
        <div className={`w-full relative overflow-hidden bg-black shadow-[0_30px_100px_rgba(0,0,0,0.98)] border border-[#2b2520] ${isFullscreen ? 'h-[78vh]' : 'h-[440px] sm:h-[490px] md:h-[530px] rounded-2xl'}`}>
          {/* 2.39:1 Anamorphic Cinema Letterbox Bars & Projector Vignette */}
          {isWidescreen && !areCurtainsClosed && (
            <>
              <div className="pointer-events-none absolute inset-x-0 top-0 h-3 sm:h-4 bg-black/95 z-20 border-b border-[#d4af37]/10" />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-3 sm:h-4 bg-black/95 z-20 border-t border-[#d4af37]/10" />
              <div className="pointer-events-none absolute inset-0 z-10 shadow-[inset_0_0_90px_rgba(0,0,0,0.85)]" />
            </>
          )}
          {/* Cinema Closed Captions / Subtitles */}
          {showSubtitles && !areCurtainsClosed && !showEndCredits && !showIntermissionQuiz && (cinemaStage === 'playing' || cinemaStage === 'paused') && effectiveNarration && (
            <div className="pointer-events-none absolute inset-x-4 sm:inset-x-12 bottom-6 sm:bottom-8 z-30 flex justify-center">
              <div className="max-w-3xl px-4 py-2 rounded-lg bg-black/80 backdrop-blur-sm border border-[#d4af37]/25 text-center shadow-xl">
                <p className="text-xs sm:text-sm font-sans font-medium text-[#fff4d6] leading-snug tracking-wide">
                  {effectiveNarration}
                </p>
              </div>
            </div>
          )}

          {/* Intermission "Plot Twist" Quiz */}
          {showIntermissionQuiz && (
            <div className="absolute inset-0 z-40 bg-black/90 backdrop-blur-md flex items-center justify-center p-6">
              <div className="max-w-lg w-full rounded-2xl bg-[#100f16] border border-[#d4af37]/40 p-6 text-center space-y-4 shadow-2xl">
                <div className="text-[10px] font-mono uppercase tracking-[0.25em] text-[#d4af37]">
                  Intermission • Director's Checkpoint
                </div>
                <h3 className="text-lg font-bold text-[#fff4d6]">
                  Why does {chapter.title || 'this act'} matter at runtime?
                </h3>
                <div className="grid grid-cols-1 gap-2 text-left">
                  {[
                    { id: 'a', label: 'It prevents blocking the main execution thread / preserves O(n) or O(log n) flow.', correct: true },
                    { id: 'b', label: 'It bypasses memory allocation completely with zero state.', correct: false }
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => setQuizAnswered(opt.correct ? 'correct' : 'wrong')}
                      className={`p-3 rounded-xl border text-xs font-sans transition-all cursor-pointer ${
                        quizAnswered === null
                          ? 'bg-[#181620] border-[#2b2520] text-[#ede8de] hover:border-[#d4af37]/60'
                          : opt.correct
                            ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                            : 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    onClick={() => {
                      setShowIntermissionQuiz(false);
                      handleNextChapter();
                    }}
                    className="px-5 py-2 rounded-lg bg-[#d4af37] text-[#1a140d] text-xs font-mono font-bold hover:bg-[#e5c158] cursor-pointer"
                  >
                    Continue to Act {selectedChapterIndex + 2} →
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Rolling Cinema End Credits */}
          {showEndCredits && (
            <div className="absolute inset-0 z-40 bg-black/95 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center space-y-5">
              <div className="text-[10px] font-mono uppercase tracking-[0.35em] text-[#d4af37]">
                Fin • End Credits
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#fff4d6] tracking-wide">
                {film.title}
              </h2>
              <div className="space-y-1.5 text-xs font-mono text-[#c2b6a2]">
                <p>Directed by <span className="text-[#d4af37]">Lumixora CodeCinema</span></p>
                <p>Runtime Engine <span className="text-[#ede8de]">{film.language || 'Architecture'}</span></p>
                <p>Acts Completed <span className="text-emerald-400">{film.chapters.length} / {film.chapters.length}</span></p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => {
                    setShowEndCredits(false);
                    setSelectedChapterIndex(0);
                    setTimelineTime(0);
                    setCinemaStage('playing');
                  }}
                  className="px-4 py-2 rounded-lg border border-[#d4af37]/40 bg-[#181620] text-[#d4af37] text-xs font-mono font-bold hover:bg-[#252130] cursor-pointer"
                >
                  ↺ Watch Again
                </button>
                <button
                  onClick={() => {
                    setShowEndCredits(false);
                    setSelectedFilmIndex((prev) => (prev + 1) % allFilms.length);
                    setSelectedChapterIndex(0);
                  }}
                  className="px-5 py-2 rounded-lg bg-[#d4af37] text-[#1a140d] text-xs font-mono font-bold hover:bg-[#e5c158] cursor-pointer"
                >
                  Play Next Feature →
                </button>
              </div>
            </div>
          )}
          
          {/* Top 35mm Perforated Letterbox Strip */}
          <div className="absolute top-0 left-0 right-0 h-6 bg-[#0a0a0c] z-30 flex items-center justify-between px-3 border-b border-[#1f1d24] pointer-events-none select-none">
            <span className="text-[9px] font-mono text-[#d4af37]/80 tracking-widest uppercase">
              🎞️ 35MM 4-PERF • {film.id.toUpperCase()} • ACT {chapter.id}
            </span>
            <div className="flex items-center gap-2 opacity-50">
              {[...Array(14)].map((_, i) => (
                <div key={i} className="w-3 h-1.5 bg-[#25242d] rounded-[1px]" />
              ))}
            </div>
            <span className="text-[9px] font-mono text-[#6c675e] hidden sm:inline">
              SOUNDTRACK OPTICAL STEREO
            </span>
          </div>

          {/* Bottom 35mm Perforated Letterbox Strip */}
          <div className="absolute bottom-0 left-0 right-0 h-6 bg-[#0a0a0c] z-30 flex items-center justify-between px-3 border-t border-[#1f1d24] pointer-events-none select-none">
            <div className="flex items-center gap-2 opacity-50">
              {[...Array(14)].map((_, i) => (
                <div key={i} className="w-3 h-1.5 bg-[#25242d] rounded-[1px]" />
              ))}
            </div>
            <span className="text-[9px] font-mono text-[#d4af37]/80 tracking-widest">
              LUMIXORA CINEMA 70MM • DOLBY ATMOS
            </span>
          </div>

          {/* 🎭 PHYSICALLY CONVINCING CRIMSON VELVET CURTAINS 🎭 */}
          <div 
            className="absolute inset-y-0 left-0 w-1/2 z-40 transition-transform duration-1000 ease-in-out origin-left pointer-events-none shadow-[25px_0_60px_rgba(0,0,0,0.95)]"
            style={{
              transform: areCurtainsClosed ? 'translateX(0)' : 'translateX(-100%)',
              background: 'repeating-linear-gradient(90deg, #35060a 0px, #5e0d14 20px, #7a111a 35px, #42080d 50px)',
              borderRight: '3px solid #d4af37'
            }}
          >
            <div className="w-full h-full bg-gradient-to-b from-black/50 via-transparent to-black/70" />
          </div>

          <div 
            className="absolute inset-y-0 right-0 w-1/2 z-40 transition-transform duration-1000 ease-in-out origin-right pointer-events-none shadow-[-25px_0_60px_rgba(0,0,0,0.95)]"
            style={{
              transform: areCurtainsClosed ? 'translateX(0)' : 'translateX(100%)',
              background: 'repeating-linear-gradient(90deg, #35060a 0px, #5e0d14 20px, #7a111a 35px, #42080d 50px)',
              borderLeft: '3px solid #d4af37'
            }}
          >
            <div className="w-full h-full bg-gradient-to-b from-black/50 via-transparent to-black/70" />
          </div>

          {/* ─── STAGE 01: THE PREMIERE (MARQUEE BILLBOARD) ─── */}
          {areCurtainsClosed && (
            <div className="absolute inset-0 z-45 bg-[#08070a]/90 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center animate-fade-in">
              <div className="max-w-2xl w-full border border-[#d4af37]/40 bg-[#121017] p-6 sm:p-8 rounded-2xl shadow-2xl relative">
                
                {/* Vintage Brass Corner Accents */}
                <div className="absolute top-2 left-2 text-[#d4af37] text-xs">╔</div>
                <div className="absolute top-2 right-2 text-[#d4af37] text-xs">╗</div>
                <div className="absolute bottom-2 left-2 text-[#d4af37] text-xs">╚</div>
                <div className="absolute bottom-2 right-2 text-[#d4af37] text-xs">╝</div>

                <div className="text-[10px] font-mono tracking-[0.3em] uppercase text-[#d4af37] mb-1 font-bold">
                  ★ {film.isUserFilm ? 'USER CODE PREMIERE' : 'LUMIXORA PREMIERE SCREENING'} ★
                </div>

                <h2 className="text-2xl sm:text-4xl font-serif font-black text-[#fff4d6] tracking-tight">
                  {film.title}
                </h2>

                <div className="text-xs font-mono text-[#a89c89] mt-1 mb-3">
                  Directed by {film.creator} • {film.language} • {film.runtime}
                </div>

                <div className="p-3 bg-[#0a090e] border border-[#d4af37]/20 rounded-xl text-xs text-[#d6cdbe] mb-4 text-left leading-relaxed">
                  <strong className="text-[#e55353] block mb-0.5 uppercase tracking-wider text-[10px] font-mono">
                    The Engineering Crisis:
                  </strong>
                  {film.crisis}
                </div>

                {/* Target Learning Outcomes */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mb-6 text-left">
                  {film.learningOutcomes.map((item, idx) => (
                    <div key={idx} className="p-2 rounded-lg bg-[#181620] border border-[#d4af37]/15 text-[11px] text-[#c2b6a2]">
                      <span className="text-[#d4af37] font-bold block mb-0.5">0{idx + 1}</span>
                      {item}
                    </div>
                  ))}
                </div>

                {/* Stage 02 Trigger: Admit One Button */}
                <button
                  onClick={triggerOpenCurtainsAndCountdown}
                  className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b38728] hover:brightness-110 text-[#1a140d] font-serif font-black text-sm tracking-wider uppercase shadow-[0_0_30px_rgba(212,175,55,0.4)] flex items-center justify-center gap-3 cursor-pointer transform hover:scale-[1.02] active:scale-95 transition-all mx-auto"
                >
                  <Play className="w-4 h-4 fill-[#1a140d]" />
                  <span>Admit One • Retract Curtains & Roll Film</span>
                </button>
              </div>
            </div>
          )}

          {/* ─── STAGE 02: VINTAGE SMPTE 3... 2... 1... COUNTDOWN ─── */}
          {countdownNumber !== null && (
            <div className="absolute inset-0 z-50 bg-[#060608] flex flex-col items-center justify-center pointer-events-none animate-fade-in">
              <div className="relative w-44 h-44 rounded-full border-4 border-[#d4af37]/60 flex items-center justify-center animate-spin" style={{ animationDuration: '1s' }}>
                <div className="absolute top-0 bottom-0 w-0.5 bg-[#d4af37]/60" />
                <div className="absolute left-0 right-0 h-0.5 bg-[#d4af37]/60" />
                <div className="w-32 h-32 rounded-full border border-[#d4af37]/30" />
              </div>

              <div className="absolute text-8xl sm:text-9xl font-mono font-black text-[#fff4d6] drop-shadow-[0_0_35px_rgba(212,175,55,0.8)]">
                {countdownNumber}
              </div>

              <div className="mt-8 text-xs font-mono font-bold tracking-[0.35em] uppercase text-[#d4af37]">
                70MM FILM LEADER • {film.id.toUpperCase()}
              </div>
            </div>
          )}

          {/* ─── STAGE 03: LIVING ARCHITECTURE (SYNCHRONIZED SCREEN) ─── */}
          <div className="w-full h-full relative z-10 pt-6 pb-6">
            
            {/* ANGLE 1: DUAL SCREEN (RADAR + TELEPROMPTER) */}
            {cameraAngle === 'dual' && (
              <div className="w-full h-full grid grid-cols-1 md:grid-cols-12">
                {/* Left Deck (6 Cols): Living Architectural Radar */}
                <div className="md:col-span-6 h-full relative border-r border-[#2b2520]">
                  <LivingArchitectureCanvas 
                    film={film}
                    chapter={chapter}
                    progress={progressRatio}
                    isPlaying={isPlaying && countdownNumber === null}
                    playbackSpeed={playbackSpeed}
                  />
                </div>

                {/* Right Deck (6 Cols): 70mm Synchronized Code Projector */}
                <div className="md:col-span-6 h-full bg-[#08080c] flex flex-col overflow-hidden">
                  <div className="px-4 py-2 bg-[#0e0d14] border-b border-[#2b2520] flex items-center justify-between text-xs font-mono">
                    <div className="flex items-center gap-2 text-[#d4af37]">
                      <Terminal className="w-3.5 h-3.5 text-[#d4af37]" />
                      <span className="font-bold text-[#f5ebd7]">{chapter.file}</span>
                      <span className="text-[10px] text-[#7d7568]">• {film.language || 'C'}</span>
                    </div>
                    <div className="text-[10px] text-[#4ade80] font-bold uppercase tracking-wider flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-[#4ade80] animate-pulse" />
                      <span>{isPlaying ? 'EXECUTING LIVE' : 'PAUSED'}</span>
                    </div>
                  </div>

                  <div className="p-4 sm:p-5 font-mono text-xs sm:text-[13px] leading-relaxed overflow-x-auto flex-1 overflow-y-auto custom-scrollbar bg-[#050508]">
                    <div className="space-y-1">
                      {fullCode.split('\n').map((lineText, lineIdx, allLines) => {
                        const activeLineIdx = Math.min(allLines.length - 1, Math.floor(progressRatio * allLines.length));
                        const isLineActive = isPlaying && lineIdx === activeLineIdx;
                        return (
                          <div 
                            key={lineIdx} 
                            className={`flex items-center px-2 py-0.5 rounded transition-all ${
                              isLineActive 
                                ? 'bg-[#d4af37]/20 border-l-2 border-[#d4af37] text-[#fff4d6] shadow-[0_0_12px_rgba(212,175,55,0.25)] font-bold' 
                                : 'text-[#c2b6a2] hover:text-[#ede8de]'
                            }`}
                          >
                            <span className="w-7 text-[10px] text-[#6b6456] select-none font-mono shrink-0">
                              {lineIdx + 1}
                            </span>
                            <span className="flex-1 font-mono">
                              {lineText || ' '}
                              {isLineActive && (
                                <span className="inline-block w-2 h-3.5 bg-[#d4af37] ml-1.5 animate-pulse align-middle" />
                              )}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  {/* Live Execution & Variable Watch Strip */}
                  <div className="px-4 py-2 border-t border-[#2b2520] bg-[#0a0910] flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-[#a69882]">
                    <span>
                      Line <strong className="text-[#d4af37]">{Math.min(fullCode.split('\n').length, Math.floor(progressRatio * fullCode.split('\n').length) + 1)}</strong>/{fullCode.split('\n').length}
                    </span>
                    <span>
                      Progress <strong className="text-emerald-400">{Math.round(progressRatio * 100)}%</strong>
                    </span>
                    <span>
                      Speed <strong className="text-[#fff4d6]">{playbackSpeed}x</strong>
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* ANGLE 2: FULL ARCHITECTURE RADAR (IMAX VIEW) */}
            {cameraAngle === 'radar' && (
              <div className="w-full h-full relative">
                <LivingArchitectureCanvas 
                  film={film}
                  chapter={chapter}
                  progress={progressRatio}
                  isPlaying={isPlaying && countdownNumber === null}
                  playbackSpeed={playbackSpeed}
                />
              </div>
            )}

            {/* ANGLE 3: MASTER 35MM CODE PROJECTOR */}
            {cameraAngle === 'teleprompter' && (
              <div className="w-full h-full bg-[#050508] flex flex-col overflow-hidden">
                <div className="px-5 py-2.5 bg-[#0e0d14] border-b border-[#2b2520] flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center gap-2 text-[#d4af37]">
                    <Terminal className="w-4 h-4 text-[#d4af37]" />
                    <span className="font-bold text-white">{chapter.file}</span>
                    <span className="text-[#8e8576]">[{film.title}]</span>
                  </div>
                  <div className="text-[11px] text-[#d4af37] font-mono">
                    COMMIT #{chapter.commitSha}
                  </div>
                </div>
                <div className="p-6 font-mono text-sm leading-relaxed overflow-auto flex-1 bg-[#050508] text-[#4ade80] custom-scrollbar">
                  <pre>
                    <code>
                      {fullCode.slice(0, displayedCodeLength || fullCode.length)}
                      {isPlaying && (
                        <span className="inline-block w-3 h-5 bg-[#4ade80] ml-1 animate-pulse align-middle" />
                      )}
                    </code>
                  </pre>
                </div>
              </div>
            )}

          </div>

          {/* 🎙️ STAGE 04: AI DIRECTOR SUBTITLE OVERLAY 🎙️ */}
          <div className="absolute bottom-9 left-1/2 -translate-x-1/2 max-w-2xl w-[92%] z-30 pointer-events-none">
            <div className="bg-[#0b0a10]/95 backdrop-blur-md px-5 py-2.5 rounded-xl border border-[#d4af37]/30 shadow-2xl text-center">
              <div className="text-[10px] font-mono font-bold uppercase tracking-widest text-[#d4af37] mb-0.5">
                AI DIRECTOR COMMENTARY • [{film.creator}]
              </div>
              <p className="text-xs sm:text-sm text-[#fef08a] font-serif font-medium leading-relaxed drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                "{effectiveNarration}"
              </p>
            </div>
          </div>

          {/* Anamorphic Blue Streak Lens Flare */}
          <div 
            className="absolute top-1/2 left-0 right-0 h-0.5 pointer-events-none opacity-20 z-25"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(56, 189, 248, 0.7), transparent)' }}
          />
        </div>

        {/* 🪑 AUDITORIUM SEATS FOREGROUND SILHOUETTES 🪑 */}
        <div className="w-full flex items-end justify-center gap-3 sm:gap-6 -mt-3 sm:-mt-5 relative z-25 pointer-events-none opacity-85 select-none">
          {[...Array(9)].map((_, i) => (
            <div 
              key={i} 
              className="w-10 sm:w-16 h-8 sm:h-12 rounded-t-2xl border-t border-[#d4af37]/25 shadow-2xl flex flex-col items-center justify-between"
              style={{
                background: 'linear-gradient(180deg, #181418 0%, #080709 100%)',
                boxShadow: isPlaying ? `0 -4px 15px ${film.accentColor}33` : 'none'
              }}
            >
              <div className="w-7 sm:w-11 h-1.5 rounded-full bg-[#d4af37]/15 mt-1" />
            </div>
          ))}
        </div>

        {/* ─── VINTAGE THEATER CONSOLE (SYNCHRONIZED CONTROLS BAR) ─── */}
        <div className={`p-4 rounded-2xl bg-[#100f16] border border-[#d4af37]/30 shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4 relative z-30 mt-3 ${isFullscreen ? 'max-w-4xl mx-auto mb-4 w-[92%]' : ''}`}>
          
          {/* Timeline & Chapter Status */}
          <div className="flex items-center gap-3 text-left">
            <div 
              className="w-10 h-10 rounded-xl flex items-center justify-center font-serif font-black text-white shadow shrink-0"
              style={{ background: film.accentColor }}
            >
              <Film className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-serif font-bold text-[#f5ebd7] truncate max-w-[200px] sm:max-w-xs">{chapter.title}</span>
                <span className="px-2 py-0.5 rounded bg-[#d4af37]/20 text-[#d4af37] text-[9px] font-mono font-bold uppercase tracking-wider">
                  Act {chapter.id}/{film.chapters.length}
                </span>
              </div>
              {/* Synchronized Timeline Counter */}
              <div className="text-[11px] font-mono text-[#a89c89] flex items-center gap-2 mt-0.5">
                <span>{timelineTime.toFixed(1)}s / {chapterDuration}.0s</span>
                <div className="w-24 h-1.5 bg-[#25222d] rounded-full overflow-hidden inline-block">
                  <div className="h-full bg-[#d4af37] transition-all" style={{ width: `${progressRatio * 100}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* Cinema Deck Buttons */}
          <div className="flex items-center gap-2 flex-wrap justify-center">
            
            {/* Multi-Camera Angle Selector */}
            <div className="flex items-center gap-1 bg-[#09080e] p-1 rounded-lg border border-[#2b2520]">
              <button
                onClick={() => setCameraAngle('dual')}
                className={`p-1.5 rounded text-[10px] font-mono font-bold transition-all cursor-pointer ${cameraAngle === 'dual' ? 'bg-[#d4af37]/25 text-[#d4af37]' : 'text-[#7d7568] hover:text-[#ede8de]'}`}
                title="Camera 1: Dual Screen"
              >
                <Tv className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setCameraAngle('radar')}
                className={`p-1.5 rounded text-[10px] font-mono font-bold transition-all cursor-pointer ${cameraAngle === 'radar' ? 'bg-[#d4af37]/25 text-[#d4af37]' : 'text-[#7d7568] hover:text-[#ede8de]'}`}
                title="Camera 2: Architecture Radar"
              >
                <Activity className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setCameraAngle('teleprompter')}
                className={`p-1.5 rounded text-[10px] font-mono font-bold transition-all cursor-pointer ${cameraAngle === 'teleprompter' ? 'bg-[#d4af37]/25 text-[#d4af37]' : 'text-[#7d7568] hover:text-[#ede8de]'}`}
                title="Camera 3: Code Teleprompter"
              >
                <Terminal className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              onClick={handlePrevChapter}
              disabled={selectedChapterIndex === 0}
              className="p-2 rounded-lg bg-[#1a1722] hover:bg-[#282433] disabled:opacity-20 text-[#ede8de] cursor-pointer"
              title="Previous Act"
            >
              <SkipBack className="w-4 h-4" />
            </button>

            {/* Main Play/Pause Button */}
            <button
              onClick={togglePlayPause}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b38728] hover:brightness-110 text-[#1a140d] font-serif font-black text-xs shadow-lg flex items-center gap-2 cursor-pointer transform active:scale-95 transition-all"
            >
              {isPlaying ? (
                <>
                  <Pause className="w-4 h-4 fill-[#1a140d]" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-[#1a140d]" />
                  <span>{timelineTime >= chapterDuration ? 'Replay' : 'Play'}</span>
                </>
              )}
            </button>

            <button
              onClick={handleNextChapter}
              className="p-2 rounded-lg bg-[#1a1722] hover:bg-[#282433] text-[#ede8de] cursor-pointer"
              title="Next Act"
            >
              <SkipForward className="w-4 h-4" />
            </button>

            {/* Playback Speed Multiplier */}
            <div className="flex items-center gap-1 bg-[#09080e] p-1 rounded-lg border border-[#2b2520]">
              {[1, 2, 5].map((spd) => (
                <button
                  key={spd}
                  onClick={() => setPlaybackSpeed(spd)}
                  className={`px-2 py-1 rounded text-[10px] font-mono font-bold transition-all cursor-pointer ${
                    playbackSpeed === spd ? 'bg-[#d4af37] text-[#1a140d]' : 'text-[#7d7568] hover:text-[#ede8de]'
                  }`}
                >
                  {spd}x
                </button>
              ))}
            </div>

            {/* Stage 04: Pause & Ask AI Director Button */}
            <button
              onClick={() => handlePauseAndAsk()}
              className="px-3 py-2 rounded-lg border border-[#d4af37]/40 bg-[#1e1b26] hover:bg-[#2a2636] text-[#d4af37] text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
              title="Pause & Ask AI Director"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Ask Director</span>
            </button>

            {/* Stage 05: Fork Scene Button */}
            <button
              onClick={handleForkScene}
              className="px-3 py-2 rounded-lg border border-[#f43f5e]/40 bg-[#251016] hover:bg-[#38161f] text-[#f43f5e] text-xs font-mono font-bold flex items-center gap-1.5 cursor-pointer"
              title="Fork This Moment into Runnable Editor"
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>Fork Scene</span>
            </button>

            {/* Cinema Subtitles (CC) & 2.39:1 Letterbox Toggle */}
            <button
              onClick={() => setShowSubtitles(prev => !prev)}
              className={`px-2.5 py-2 rounded-lg border text-[10px] font-mono font-bold transition-all cursor-pointer ${
                showSubtitles ? 'bg-[#d4af37]/20 border-[#d4af37]/40 text-[#d4af37]' : 'bg-[#181620] border-[#2b2520] text-[#7d7568]'
              }`}
              title="Toggle Cinema Subtitles (CC)"
            >
              CC
            </button>
            <button
              onClick={() => setIsWidescreen(prev => !prev)}
              className={`px-2.5 py-2 rounded-lg border text-[10px] font-mono font-bold transition-all cursor-pointer ${
                isWidescreen ? 'bg-[#d4af37]/20 border-[#d4af37]/40 text-[#d4af37]' : 'bg-[#181620] border-[#2b2520] text-[#7d7568]'
              }`}
              title="Toggle 2.39:1 Anamorphic Letterbox"
            >
              2.39:1
            </button>
            <button
              onClick={() => setLightsDimmed(prev => !prev)}
              className={`px-2.5 py-2 rounded-lg border text-[10px] font-mono font-bold transition-all cursor-pointer ${
                lightsDimmed ? 'bg-[#d4af37]/20 border-[#d4af37]/40 text-[#d4af37]' : 'bg-[#181620] border-[#2b2520] text-[#7d7568]'
              }`}
              title="Dim Theater Lights"
            >
              Lights
            </button>

            {/* Audio Score Toggle */}
            <button
              onClick={() => {
                if (isScoreEnabled) {
                  cinemaAudio.stopScore();
                  setIsScoreEnabled(false);
                } else {
                  setIsScoreEnabled(true);
                  if (isPlaying) cinemaAudio.startScore();
                }
              }}
              className={`p-2 rounded-lg border transition-all cursor-pointer ${
                isScoreEnabled ? 'bg-[#d4af37]/20 border-[#d4af37]/40 text-[#d4af37]' : 'bg-[#181620] border-[#2b2520] text-[#7d7568]'
              }`}
              title="Hans Zimmer Score"
            >
              {isScoreEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* ─── PEDAGOGICAL DOSSIER & FAANG WHITEBOARD ANALYSIS (Below Stage) ─── */}
        {!isFullscreen && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6 text-left">
            
            {/* Box 1: The Architectural Dilemma & Solution */}
            <div className="p-5 rounded-xl bg-[#0f0e14] border border-[#2b2520] space-y-3">
              <div className="flex items-center gap-2 border-b border-[#2b2520] pb-2 text-[#d4af37]">
                <Scale className="w-4 h-4 text-[#d4af37]" />
                <h3 className="text-xs font-serif font-black uppercase tracking-wider text-[#f5ebd7]">
                  The Architectural Trade-Off
                </h3>
              </div>

              <div className="p-3 rounded-lg bg-[#07070a] border border-[#1f1d24] text-xs text-[#d6cdbe]">
                <strong className="text-[#f43f5e] block mb-0.5 font-mono text-[10px] uppercase">Why Standard Solutions Failed:</strong>
                {chapter.dilemma}
              </div>

              <div className="p-3 rounded-lg bg-[#07070a] border border-[#1f1d24] text-xs text-[#d6cdbe]">
                <strong className="text-[#4ade80] block mb-0.5 font-mono text-[10px] uppercase">The Breakthrough Innovation:</strong>
                {chapter.tradeoff}
              </div>
            </div>

            {/* Box 2: Staff Engineer Whiteboard Question */}
            <div className="p-5 rounded-xl bg-[#0f0e14] border border-[#2b2520] space-y-3">
              <div className="flex items-center justify-between border-b border-[#2b2520] pb-2">
                <div className="flex items-center gap-2 text-[#d4af37]">
                  <Award className="w-4 h-4 text-[#d4af37]" />
                  <h3 className="text-xs font-serif font-black uppercase tracking-wider text-[#f5ebd7]">
                    L5/L6 Staff Engineer Question
                  </h3>
                </div>
                <span className="text-[10px] font-mono text-[#a89c89]">Google / Meta Whiteboard</span>
              </div>

              <div className="p-3 rounded-lg bg-[#14121a] border border-[#d4af37]/20 text-xs font-mono font-bold text-[#fef08a]">
                Q: {chapter.interviewQuestion}
              </div>

              <div className="p-3 rounded-lg bg-[#07070a] border border-[#1f1d24] text-xs text-[#d6cdbe] leading-relaxed">
                <strong className="text-[#f5ebd7] block mb-0.5 font-mono text-[10px] uppercase">Model Solution:</strong>
                {chapter.interviewAnswer}
              </div>
            </div>

          </div>
        )}

      </div>

      {/* ─── CODE-TO-MOVIE DIRECTOR STUDIO MODAL (ANY LANGUAGE) ─── */}
      {isDirectorStudioOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-fade-in text-left">
          <div className="bg-[#121017] border border-[#d4af37] rounded-2xl max-w-3xl w-full p-6 sm:p-8 relative shadow-2xl flex flex-col max-h-[92vh]">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#2b2520] pb-4 mb-4">
              <div className="flex items-center gap-3 text-[#d4af37]">
                <div className="w-10 h-10 rounded-xl bg-[#d4af37]/15 border border-[#d4af37]/40 flex items-center justify-center">
                  <Wand2 className="w-5 h-5 text-[#d4af37]" />
                </div>
                <div>
                  <h3 className="text-base font-serif font-black text-[#fff4d6] uppercase tracking-wider">
                    CodeCinema™ Director Studio
                  </h3>
                  <p className="text-xs text-[#a89c89] font-mono">
                    Paste ANY code in ANY language ➔ Watch it as an epic Hollywood 70mm movie
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsDirectorStudioOpen(false)}
                className="w-8 h-8 rounded-full bg-[#1e1b26] text-[#a89c89] hover:text-white flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Quick Language & Template Presets */}
            <div className="mb-4">
              <div className="text-[11px] font-mono text-[#a89c89] uppercase tracking-wider mb-2 font-bold">
                Quick Test Templates or Custom Code:
              </div>
              <div className="flex flex-wrap gap-2">
                {[
                  { key: 'python_expression', name: 'Python • print(5 + 7) Evaluator' },
                  { key: 'python_quicksort', name: 'Python • QuickSort' },
                  { key: 'java_lru', name: 'Java • LRU Cache' },
                  { key: 'go_workers', name: 'Go • Concurrent Workers' },
                  { key: 'rust_tree', name: 'Rust • Binary Search Tree' },
                  { key: 'ts_debounce', name: 'TypeScript • Debounce Engine' }
                ].map((item) => (
                  <button
                    key={item.key}
                    onClick={() => {
                      const preset = CODE_PRESETS[item.key];
                      setStudioCode(preset.code);
                      setStudioLang(preset.language);
                      setStudioTitle(preset.title);
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[#181622] border border-[#d4af37]/20 hover:border-[#d4af37]/60 text-xs font-mono text-[#d4af37] cursor-pointer transition-all"
                  >
                    {item.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Title & Language Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
              <div className="sm:col-span-2">
                <label className="text-[10px] font-mono text-[#a89c89] uppercase tracking-wider block mb-1">
                  Movie Title (Optional):
                </label>
                <input
                  type="text"
                  placeholder="e.g. Dijkstra's Algorithm: The Shortest Path Odyssey"
                  value={studioTitle}
                  onChange={(e) => setStudioTitle(e.target.value)}
                  className="w-full bg-[#08080c] border border-[#2b2520] rounded-xl px-3 py-2 text-xs text-[#f5ebd7] focus:outline-none focus:border-[#d4af37]"
                />
              </div>

              <div>
                <label className="text-[10px] font-mono text-[#a89c89] uppercase tracking-wider block mb-1">
                  Programming Language:
                </label>
                <select
                  value={studioLang}
                  onChange={(e) => setStudioLang(e.target.value)}
                  className="w-full bg-[#08080c] border border-[#2b2520] rounded-xl px-3 py-2 text-xs text-[#f5ebd7] focus:outline-none focus:border-[#d4af37]"
                >
                  <option value="Python">Python</option>
                  <option value="JavaScript">JavaScript</option>
                  <option value="TypeScript">TypeScript</option>
                  <option value="Java">Java</option>
                  <option value="C++">C++</option>
                  <option value="C">C</option>
                  <option value="Go">Go</option>
                  <option value="Rust">Rust</option>
                  <option value="SQL">SQL</option>
                  <option value="PHP">PHP</option>
                  <option value="Swift">Swift</option>
                  <option value="Kotlin">Kotlin</option>
                </select>
              </div>
            </div>

            {/* Code Input Editor */}
            <div className="flex-1 flex flex-col mb-4">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#a89c89] mb-1">
                <span>Type or Paste Your Program Below:</span>
                <span className="text-[#d4af37]">{studioCode.split('\n').length} lines</span>
              </div>
              <textarea
                value={studioCode}
                onChange={(e) => setStudioCode(e.target.value)}
                placeholder="// Paste any algorithm, class, or function here..."
                className="w-full flex-1 bg-[#050508] border border-[#2b2520] rounded-xl p-4 font-mono text-xs text-[#4ade80] focus:outline-none focus:border-[#d4af37] resize-none min-h-[200px] sm:min-h-[240px] custom-scrollbar"
              />
            </div>

            {/* Direct Movie Render Button */}
            <div className="pt-3 border-t border-[#2b2520] flex items-center justify-between">
              <span className="text-[10px] font-mono text-[#7d7568]">
                Generates: Cinema Acts • Living Silicon Radar • Director Narration • Interview Questions
              </span>

              <button
                onClick={handleRenderUserFilm}
                disabled={isDirectingMovie || !studioCode.trim()}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b38728] hover:brightness-110 disabled:opacity-50 text-[#1a140d] font-serif font-black text-xs uppercase tracking-wider shadow-lg flex items-center gap-2.5 cursor-pointer transform active:scale-95 transition-all"
              >
                <Film className="w-4 h-4 fill-[#1a140d]" />
                <span>{isDirectingMovie ? 'Directing Movie...' : '🎞️ Render Movie Premiere'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── STAGE 04: PAUSE & ASK AI DIRECTOR MODAL ─── */}
      {showAskDirector && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fade-in text-left">
          <div className="bg-[#121017] border border-[#d4af37]/40 rounded-2xl max-w-2xl w-full p-6 relative shadow-2xl flex flex-col">
            <div className="flex items-center justify-between border-b border-[#2b2520] pb-3 mb-4">
              <div className="flex items-center gap-2 text-[#d4af37]">
                <MessageSquare className="w-5 h-5 text-[#d4af37]" />
                <h3 className="text-sm font-serif font-black text-[#f5ebd7] uppercase tracking-wider">
                  AI Director's Consultation Desk
                </h3>
              </div>
              <button
                onClick={() => setShowAskDirector(false)}
                className="text-[#a89c89] hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-[#a89c89] mb-3">
              Film paused at <span className="text-[#d4af37] font-mono">{timelineTime.toFixed(1)}s</span> in <span className="text-[#f5ebd7] font-mono">{chapter.file}</span>. Inquire about the architectural decisions behind this moment:
            </p>

            <div className="flex flex-wrap gap-1.5 mb-3">
              {[
                "Why reject POSIX thread mutex locks?",
                "What happens if a socket buffer overflows?",
                "How does this memory structure behave under heavy scale?"
              ].map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handlePauseAndAsk(q)}
                  className="px-2.5 py-1 rounded-lg bg-[#1a1724] border border-[#d4af37]/20 text-[10px] text-[#d4af37] hover:bg-[#252233] cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-[#09080e] border border-[#2b2520] font-mono text-xs text-[#d6cdbe] min-h-[160px] whitespace-pre-wrap leading-relaxed custom-scrollbar overflow-y-auto">
              {isAskingAi ? 'Connecting to AI Director neural model...' : directorAnswer}
            </div>

            <div className="mt-4 pt-3 border-t border-[#2b2520] flex items-center justify-between">
              <span className="text-[10px] font-mono text-[#7d7568]">Powered by Lumixora AI Architecture Engine</span>
              <button
                onClick={() => {
                  setShowAskDirector(false);
                  setCinemaStage('playing');
                  if (isScoreEnabled) cinemaAudio.startScore();
                }}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b38728] text-[#1a140d] font-serif font-black text-xs cursor-pointer"
              >
                Resume Film ▶
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ─── STAGE 05: FORK THIS SCENE RUNNABLE SANDBOX ─── */}
      {showForkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-fade-in text-left">
          <div className="bg-[#121017] border border-[#d4af37]/40 rounded-2xl max-w-3xl w-full p-6 sm:p-8 relative shadow-2xl flex flex-col max-h-[90vh]">
            <div className="flex items-center justify-between border-b border-[#2b2520] pb-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#251016] border border-[#f43f5e]/40 text-[#f43f5e] flex items-center justify-center font-bold">
                  <GitBranch className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-serif font-black text-[#f5ebd7]">
                    Fork This Scene: {chapter.title}
                  </h3>
                  <p className="text-xs text-[#a89c89] font-mono">
                    Forked from {film.title} (Commit #{chapter.commitSha})
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowForkModal(false)}
                className="w-8 h-8 rounded-full bg-[#1e1b26] text-[#a89c89] hover:text-white flex items-center justify-center cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-[#c2b6a2] mb-3">
              You now control the codebase. Modify the algorithms below, explore alternate implementations, or port into the Lumixora Code Editor:
            </p>

            <textarea
              value={forkedCode}
              onChange={(e) => setForkedCode(e.target.value)}
              className="w-full flex-1 bg-[#050508] border border-[#2b2520] rounded-xl p-4 font-mono text-xs text-[#4ade80] focus:outline-none focus:border-[#d4af37] resize-none min-h-[280px] custom-scrollbar"
            />

            <div className="mt-4 pt-3 border-t border-[#2b2520] flex items-center justify-between">
              <button
                onClick={() => {
                  navigator.clipboard.writeText(forkedCode);
                  setCopiedCode(true);
                  setTimeout(() => setCopiedCode(false), 2000);
                }}
                className="px-4 py-2 rounded-xl bg-[#1e1b26] hover:bg-[#2a2636] text-[#ede8de] font-mono text-xs flex items-center gap-2 cursor-pointer"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-[#4ade80]" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? 'Copied to Clipboard' : 'Copy Code'}</span>
              </button>

              <button
                onClick={() => {
                  setShowForkModal(false);
                  if (setActiveTab) setActiveTab('code-editor');
                }}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#d4af37] to-[#b38728] text-[#1a140d] font-serif font-black text-xs flex items-center gap-2 cursor-pointer shadow-lg"
              >
                <span>Launch in Lumixora Code Editor</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

function Scale(props) {
  return (
    <svg 
      {...props} 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round"
    >
      <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/>
      <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/>
      <path d="M7 21h10"/>
      <path d="M12 3v18"/>
      <path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>
    </svg>
  );
}
