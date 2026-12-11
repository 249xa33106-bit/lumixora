import React from 'react';
import { GraduationCap, Code2, FlaskConical, Briefcase, Rocket } from 'lucide-react';

const ORBITAL_ICONS = [
  { id: 'research', Icon: FlaskConical, label: 'Research', pos: 'top-10 left-2 sm:left-6' },
  { id: 'education', Icon: GraduationCap, label: 'Education', pos: 'top-1 left-14 sm:left-20' },
  { id: 'coding', Icon: Code2, label: 'Coding', pos: '-top-2 left-1/2 -translate-x-1/2' },
  { id: 'careers', Icon: Briefcase, label: 'Careers', pos: 'top-2 right-12 sm:right-16' },
  { id: 'innovation', Icon: Rocket, label: 'Innovation', pos: 'top-14 right-2 sm:right-6' }
];

export default function FounderHero3D({ darkMode = false }) {
  return (
    <div className="relative w-full h-56 sm:h-64 flex items-center justify-center select-none">
      {/* Subtle orbital ring */}
      <div
        className={`absolute w-64 h-44 rounded-full border border-dashed ${
          darkMode ? 'border-[#C6A15B]/25' : 'border-[#064B32]/15'
        } pointer-events-none`}
      />

      {/* 5 Orbital Icons */}
      {ORBITAL_ICONS.map(({ id, Icon, label, pos }) => (
        <div
          key={id}
          title={label}
          className={`absolute ${pos} w-9 h-9 rounded-full flex items-center justify-center border shadow-sm transition-transform duration-300 hover:-translate-y-0.5 ${
            darkMode
              ? 'bg-[#0D261C] border-[#C6A15B]/35 text-[#F5F0E9]'
              : 'bg-[#FCF9F5] border-[#E4DDD3] text-[#064B32]'
          }`}
        >
          <Icon className="w-4 h-4 stroke-[1.75]" />
        </div>
      ))}

      {/* Centerpiece: Floating 3D Lumixora Emblem */}
      <div className="relative flex flex-col items-center justify-center mt-4">
        <div
          className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-[22px] flex items-center justify-center shadow-2xl transform -rotate-6 transition-transform duration-500 hover:rotate-0"
          style={{
            background: 'linear-gradient(145deg, #0D7650 0%, #064B32 58%, #043222 100%)',
            boxShadow: darkMode
              ? '0 22px 40px -10px rgba(0, 0, 0, 0.75), inset 0 1px 2px rgba(198, 161, 91, 0.5)'
              : '0 22px 38px -10px rgba(6, 75, 50, 0.42), inset 0 1px 2px rgba(255, 255, 255, 0.35)',
            border: '1.5px solid rgba(198, 161, 91, 0.55)'
          }}
        >
          <img
            src="/lumixora_logo_3d.png"
            alt="Lumixora Emblem"
            className="w-14 h-14 sm:w-16 sm:h-16 object-contain drop-shadow-md"
          />
        </div>

        {/* Circular Forest-Green & Champagne-Gold Pedestal */}
        <div className="relative -mt-2 flex flex-col items-center">
          <div
            className="w-36 sm:w-44 h-5 rounded-full"
            style={{
              background: 'linear-gradient(90deg, #C6A15B 0%, #E5D1A0 50%, #C6A15B 100%)',
              boxShadow: '0 4px 12px rgba(198, 161, 91, 0.35)'
            }}
          />
          <div
            className="w-44 sm:w-52 h-4 -mt-2 rounded-full"
            style={{
              background: 'linear-gradient(90deg, #043222 0%, #064B32 50%, #043222 100%)',
              boxShadow: '0 10px 20px rgba(6, 75, 50, 0.28)'
            }}
          />
        </div>
      </div>
    </div>
  );
}
