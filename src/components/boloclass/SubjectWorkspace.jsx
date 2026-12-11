import React, { useState } from 'react';
import { Play } from 'lucide-react';

export default function SubjectWorkspace({ category, subject, code, onChangeCode }) {
  // Mathematics interactive derivative evaluator
  const [mathX, setMathX] = useState(3);
  // Engineering Ohm's Law interactive calculator
  const [voltage, setVoltage] = useState(12);
  const [resistance, setResistance] = useState(4);
  // Programming JS isolated evaluation
  const [execOutput, setExecOutput] = useState('');

  if (category === 'mathematics') {
    const fx = mathX * mathX;
    const dfx = 2 * mathX;
    return (
      <div className="space-y-4 text-xs">
        <p className="text-[#5C5852]">
          Interactive Derivative Explorer for <strong>f(x) = x²</strong> (f'(x) = 2x):
        </p>
        <div className="flex items-center gap-4">
          <label className="font-semibold">x = {mathX}</label>
          <input
            type="range"
            min="-10"
            max="10"
            value={mathX}
            onChange={(e) => setMathX(Number(e.target.value))}
            className="flex-1 accent-[#31AAA9]"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-[#FFFCF4] border border-[#171615]/10 rounded">
            <span className="text-[#5C5852] block">Value f(x)</span>
            <strong className="text-base">{fx}</strong>
          </div>
          <div className="p-3 bg-[#FFFCF4] border border-[#171615]/10 rounded">
            <span className="text-[#5C5852] block">Instantaneous Slope f'(x)</span>
            <strong className="text-base text-[#31AAA9]">{dfx}</strong>
          </div>
        </div>
      </div>
    );
  }

  if (category === 'engineering') {
    const current = (voltage / Math.max(0.5, resistance)).toFixed(2);
    const power = (voltage * Number(current)).toFixed(2);
    return (
      <div className="space-y-4 text-xs">
        <p className="text-[#5C5852]">Interactive Ohm’s Law Circuit Lab (I = V / R):</p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="font-semibold block mb-1">Voltage (V): {voltage} V</label>
            <input
              type="range"
              min="1"
              max="24"
              value={voltage}
              onChange={(e) => setVoltage(Number(e.target.value))}
              className="w-full accent-[#31AAA9]"
            />
          </div>
          <div>
            <label className="font-semibold block mb-1">Resistance (R): {resistance} Ω</label>
            <input
              type="range"
              min="1"
              max="20"
              value={resistance}
              onChange={(e) => setResistance(Number(e.target.value))}
              className="w-full accent-[#6C1A1A]"
            />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="p-3 bg-[#FFFCF4] border border-[#171615]/10 rounded">
            <span className="text-[#5C5852] block">Current (I)</span>
            <strong className="text-base text-[#31AAA9]">{current} A</strong>
          </div>
          <div className="p-3 bg-[#FFFCF4] border border-[#171615]/10 rounded">
            <span className="text-[#5C5852] block">Power (P = V · I)</span>
            <strong className="text-base text-[#6C1A1A]">{power} W</strong>
          </div>
        </div>
      </div>
    );
  }

  if (category === 'programming') {
    const handleRunJs = () => {
      try {
        const logs = [];
        const customConsole = { log: (...args) => logs.push(args.join(' ')) };
        // Isolated Function execution for JavaScript snippets only
        const fn = new Function('console', code);
        fn(customConsole);
        setExecOutput(logs.length > 0 ? logs.join('\n') : 'Executed cleanly (no console output).');
      } catch (err) {
        setExecOutput(`Note: Java/compiled snippets cannot run directly in browser. (${err.message})`);
      }
    };

    return (
      <div className="space-y-3 text-xs">
        <textarea
          rows={5}
          value={code}
          onChange={(e) => onChangeCode(e.target.value)}
          className="w-full p-3 font-mono text-xs bg-[#FFFCF4] border border-[#171615]/15 rounded focus:outline-none focus:border-[#31AAA9]"
        />
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] text-[#5C5852]">
            Browser JS runs live; Java snippets can be edited as study notes.
          </span>
          <button
            type="button"
            onClick={handleRunJs}
            className="px-3 py-1.5 rounded bg-[#31AAA9] text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <Play className="w-3 h-3" />
            <span>Run JS</span>
          </button>
        </div>
        {execOutput && (
          <pre className="p-3 bg-[#FFFCF4] border border-[#171615]/10 rounded font-mono text-[11px] whitespace-pre-wrap">
            {execOutput}
          </pre>
        )}
      </div>
    );
  }

  // Theory / Science fallback
  return (
    <div className="space-y-2 text-xs">
      <p className="text-[#5C5852]">Structured Reflection ({subject}):</p>
      <textarea
        rows={4}
        value={code}
        onChange={(e) => onChangeCode(e.target.value)}
        className="w-full p-3 text-xs bg-[#FFFCF4] border border-[#171615]/15 rounded focus:outline-none focus:border-[#31AAA9]"
      />
    </div>
  );
}
