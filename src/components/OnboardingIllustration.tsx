import React from 'react';

interface IllustrationProps {
  step: number;
  className?: string;
}

export default function OnboardingIllustration({ step, className = "w-full max-h-[160px]" }: IllustrationProps) {
  // Return different SVG structures based on step to give a live premium feel
  switch (step) {
    case 1: // Welcome 
      return (
        <div className={`flex justify-center items-center ${className}`}>
          <svg viewBox="0 0 200 160" className="w-full h-full max-h-[150px] text-blue-600" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            {/* Background elements */}
            <circle cx="100" cy="80" r="50" className="fill-blue-50/50 stroke-none" />
            <path d="M100,50 C130,45 150,70 145,100 C140,120 110,130 90,125" className="stroke-indigo-100 fill-none" strokeWidth="4" strokeDasharray="4 8" />
            
            {/* Waving Character (minimal, clean modern silhouette) */}
            {/* Legs */}
            <path d="M92 140 L92 115" stroke="currentColor" strokeWidth="4" />
            <path d="M108 140 L108 115" stroke="currentColor" strokeWidth="4" />
            {/* Torso */}
            <rect x="88" y="75" width="24" height="40" rx="6" className="fill-indigo-600 stroke-indigo-600" />
            {/* Left Arm (Resting) */}
            <path d="M88 80 C76 85 74 95 76 105" className="stroke-indigo-600" strokeWidth="3" />
            {/* Head */}
            <circle cx="100" cy="56" r="13" className="fill-blue-100 stroke-blue-600" />
            {/* Smiling mouth and closed eyes (happy) */}
            <path d="M97 58 Q100 62 103 58" className="stroke-blue-600" strokeWidth="1.5" />
            <circle cx="96" cy="54" r="1.2" className="fill-blue-600 stroke-none" />
            <circle cx="104" cy="54" r="1.2" className="fill-blue-600 stroke-none" />
            
            {/* Right Arm (Waving) */}
            <path d="M112 80 C125 75 135 60 135 48" className="stroke-indigo-600 animate-bounce" strokeWidth="3" />
            <path d="M130 46 L135 42 L140 46" className="stroke-indigo-600" strokeWidth="2" />
            
            {/* Sprightly sparks/birds */}
            <path d="M40 40 Q45 42 50 40 Q45 45 40 40" className="fill-blue-500/30 stroke-none" />
            <path d="M155 35 Q160 37 165 35 Q160 40 155 35" className="fill-violet-500/30 stroke-none" />
            <circle cx="148" cy="72" r="3.5" className="fill-amber-400 stroke-none" />
          </svg>
        </div>
      );

    case 2: // Personal info
    case 3: // Age Group
      return (
        <div className={`flex justify-center items-center ${className}`}>
          <svg viewBox="0 0 200 160" className="w-full h-full max-h-[140px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="100" cy="80" r="50" className="fill-indigo-50/50 stroke-none" />
            
            {/* User Identity Card Graphic */}
            <rect x="60" y="45" width="80" height="70" rx="8" className="fill-white stroke-indigo-600" strokeWidth="2" />
            <rect x="68" y="53" width="64" height="6" rx="2" className="fill-blue-500 stroke-none" />
            
            {/* Profile circular avatar inside the card */}
            <circle cx="100" cy="78" r="10" className="fill-blue-50 stroke-blue-600" />
            
            {/* Lines representing fields */}
            <line x1="72" y1="98" x2="105" y2="98" className="stroke-slate-300" strokeWidth="3" />
            <line x1="72" y1="106" x2="128" y2="106" className="stroke-slate-200" strokeWidth="3" />
            <circle cx="122" cy="78" r="4" className="fill-green-400 stroke-none" />
          </svg>
        </div>
      );

    case 4: // Location Detail
      return (
        <div className={`flex justify-center items-center ${className}`}>
          <svg viewBox="0 0 200 160" className="w-full h-full max-h-[140px] text-indigo-600" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="100" cy="80" r="45" className="fill-blue-50/50 stroke-none" />
            
            {/* Globe latitude/longitude layout */}
            <circle cx="100" cy="80" r="40" className="stroke-blue-200" strokeWidth="1" />
            <path d="M60 80 A40 40 0 0 0 140 80 A40 40 0 0 0 60 80 Z" className="stroke-blue-200" strokeWidth="1" />
            <path d="M100 40 A40 40 0 0 0 100 120" className="stroke-blue-200" strokeWidth="1" />
            
            {/* Soft Radar Rings */}
            <circle cx="100" cy="72" r="12" className="stroke-indigo-100 fill-none" strokeWidth="2" strokeDasharray="3 3" />
            
            {/* Prominent Location Pin */}
            <g className="animate-bounce">
              <path d="M100 44 C91 44 84 51 84 60 C84 72 100 90 100 90 C100 90 116 72 116 60 C116 51 109 44 100 44 Z" className="fill-indigo-600 stroke-indigo-700" strokeWidth="1.5" />
              <circle cx="100" cy="58" r="4.5" className="fill-white stroke-none" />
            </g>
          </svg>
        </div>
      );

    case 5: // Academic Level
    case 6: // Occupation Profile
      return (
        <div className={`flex justify-center items-center ${className}`}>
          <svg viewBox="0 0 200 160" className="w-full h-full max-h-[140px] text-blue-600" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="100" cy="80" r="45" className="fill-indigo-50/50 stroke-none" />
            
            {/* Laptop and Book */}
            <rect x="65" y="65" width="70" height="42" rx="4" className="fill-white stroke-slate-700" strokeWidth="2.5" />
            <line x1="55" y1="107" x2="145" y2="107" className="stroke-slate-700" strokeWidth="4" />
            <line x1="88" y1="107" x2="84" y2="114" className="stroke-slate-700" strokeWidth="3" />
            <line x1="112" y1="107" x2="116" y2="114" className="stroke-slate-700" strokeWidth="3" />
            
            {/* Monitor screen details */}
            <rect x="71" y="70" width="58" height="28" rx="1.5" className="fill-slate-50 stroke-none" />
            <path d="M78 84 Q100 74 122 84" className="stroke-indigo-500 fill-none" strokeWidth="2" />
            <circle cx="100" cy="82" r="3" className="fill-blue-500 stroke-none" />
            
            {/* Graduation Cap floating in from corner */}
            <g transform="translate(110, 32)">
              <polygon points="25,5 45,12 25,19 5,12" className="fill-indigo-600 stroke-indigo-800" strokeWidth="1" />
              <rect x="17" y="14" width="16" height="8" rx="1" className="fill-indigo-800 stroke-none" />
              <path d="M38 12 L38 25" className="stroke-amber-400" strokeWidth="1.5" />
              <circle cx="38" cy="26" r="1.5" className="fill-amber-400 stroke-none" />
            </g>
          </svg>
        </div>
      );

    case 7: // Languages
      return (
        <div className={`flex justify-center items-center ${className}`}>
          <svg viewBox="0 0 200 160" className="w-full h-full max-h-[140px]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="100" cy="80" r="45" className="fill-purple-50/50 stroke-none" />
            
            {/* Translation Chat Bubbles */}
            <path d="M60 55 H110 C115 55 119 59 119 64 V86 C119 91 115 95 110 95 H85 L65 108 V95 H60 C55 95 51 91 51 86 V64 C51 59 55 55 60 55 Z" className="fill-white stroke-indigo-600" strokeWidth="2" />
            
            <path d="M140 105 H90 C85 105 81 101 81 96 V84" className="stroke-blue-500" strokeDasharray="3 3" />
            <path d="M140 105 H100 C95 105 91 101 91 96 V80 C91 75 95 71 100 71 H140 C145 71 149 75 149 80 V96 C149 101 145 105 140 105 Z" className="fill-blue-50 stroke-blue-600" strokeWidth="2" />
            
            {/* Simple typography curves representation (A and अ or custom) */}
            <text x="68" y="80" fontFamily="'Space Grotesk', sans-serif" fontSize="16" fontWeight="bold" fill="#4f46e5" stroke="none">A</text>
            <text x="110" y="93" fontFamily="'Space Grotesk', sans-serif" fontSize="15" fontWeight="bold" fill="#2563eb" stroke="none">あ</text>
          </svg>
        </div>
      );

    case 8: // Secure verification
      return (
        <div className={`flex justify-center items-center ${className}`}>
          <svg viewBox="0 0 200 160" className="w-full h-full max-h-[140px] text-emerald-600" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="100" cy="80" r="45" className="fill-emerald-50/50 stroke-none" />
            
            {/* Shield with double circles */}
            <path d="M100 40 C115 40 133 46 133 46 C133 46 137 78 123 98 C113 112 100 118 100 118 C100 118 87 112 77 98 C63 78 67 46 67 46 C67 46 85 40 100 40 Z" className="fill-white stroke-indigo-600" strokeWidth="2" />
            
            {/* Key lock pattern */}
            <circle cx="100" cy="74" r="8" className="fill-none stroke-indigo-600" strokeWidth="3" />
            <path d="M100 82 V92" className="stroke-indigo-600" strokeWidth="3" />
            
            {/* Checkmark badge */}
            <circle cx="132" cy="98" r="14" className="fill-emerald-500 stroke-none" />
            <path d="M125 98 L130 103 L140 93" className="stroke-white" strokeWidth="2.5" />
          </svg>
        </div>
      );

    case 9: // Profile Avatar configuration
      return (
        <div className={`flex justify-center items-center ${className}`}>
          <svg viewBox="0 0 200 160" className="w-full h-full max-h-[140px] text-violet-600" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="100" cy="80" r="45" className="fill-violet-50/30 stroke-none" />
            
            {/* Camera body and lens */}
            <rect x="62" y="58" width="76" height="48" rx="6" className="fill-white stroke-violet-600" strokeWidth="2.5" />
            <path d="M84 58 L88 48 H112 L116 58" className="fill-violet-50 stroke-violet-600" strokeWidth="2" />
            
            {/* Outer Lens */}
            <circle cx="100" cy="82" r="16" className="fill-violet-50 stroke-violet-600" strokeWidth="2" />
            {/* Shutter glass reflection */}
            <circle cx="100" cy="82" r="8" className="fill-indigo-600 stroke-none" />
            <circle cx="98" cy="79" r="2.5" className="fill-white stroke-none" />
            
            {/* Little flash light */}
            <circle cx="125" cy="68" r="3.5" className="fill-amber-400 stroke-none" />
          </svg>
        </div>
      );

    case 10: // Review Dashboard
    default:
      return (
        <div className={`flex justify-center items-center ${className}`}>
          <svg viewBox="0 0 200 160" className="w-full h-full max-h-[140px] text-blue-600" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="100" cy="80" r="45" className="fill-blue-50/50 stroke-none" />
            
            {/* Clipboard holding a list */}
            <rect x="68" y="44" width="64" height="76" rx="6" className="fill-white stroke-slate-700" strokeWidth="2.5" />
            <rect x="85" y="38" width="30" height="10" rx="2" className="fill-slate-700 stroke-none" />
            
            {/* Double Check Icon on top */}
            <circle cx="125" cy="48" r="12" className="fill-indigo-600 stroke-none" />
            <path d="M119 48 L123 52 L131 43" className="stroke-white" strokeWidth="2.5" strokeLinecap="round" />
            
            {/* List entries */}
            <line x1="80" y1="65" x2="115" y2="65" className="stroke-indigo-600" strokeWidth="3" />
            <line x1="80" y1="77" x2="110" y2="77" className="stroke-slate-300" strokeWidth="2" />
            <line x1="80" y1="87" x2="118" y2="87" className="stroke-indigo-100" strokeWidth="2.5" />
            <line x1="80" y1="97" x2="102" y2="97" className="stroke-slate-200" strokeWidth="2" />
          </svg>
        </div>
      );
  }
}
