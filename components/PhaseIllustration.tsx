import React from 'react';
import { StepKey } from '../types';

interface PhaseIllustrationProps {
  stepKey: StepKey;
  className?: string;
}

const PhaseIllustration: React.FC<PhaseIllustrationProps> = ({ stepKey, className = 'w-28 h-24' }) => {
  switch (stepKey) {
    case 'front':
      return (
        <svg viewBox="0 0 140 100" fill="none" className={className} aria-hidden="true">
          {/* Soft offset depth shadow plate */}
          <rect x="24" y="20" width="96" height="62" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
          {/* Main ID card */}
          <rect x="18" y="14" width="96" height="62" rx="10" fill="#ffffff" stroke="#1d1c2d" strokeWidth="1.75" />
          {/* Portrait frame with #ceff04 accent */}
          <rect x="28" y="25" width="26" height="32" rx="5" fill="#ceff04" fillOpacity="0.38" stroke="#1d1c2d" strokeWidth="1.5" />
          <circle cx="41" cy="36" r="5" stroke="#1d1c2d" strokeWidth="1.5" fill="#ffffff" />
          <path d="M32 52C32 47.5 36 45 41 45C46 45 50 47.5 50 52" stroke="#1d1c2d" strokeWidth="1.5" strokeLinecap="round" />
          {/* Credential lines */}
          <line x1="63" y1="29" x2="98" y2="29" stroke="#1d1c2d" strokeWidth="1.75" strokeLinecap="round" />
          <line x1="63" y1="38" x2="92" y2="38" stroke="#1d1c2d" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.6" />
          <line x1="63" y1="46" x2="84" y2="46" stroke="#1d1c2d" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.6" />
          <line x1="63" y1="55" x2="100" y2="55" stroke="#1d1c2d" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.35" />
          {/* Verification corner seal */}
          <circle cx="110" cy="18" r="10" fill="#ceff04" stroke="#1d1c2d" strokeWidth="1.6" />
          <path d="M106 18.2L108.8 21L114.5 15.2" stroke="#1d1c2d" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'back':
      return (
        <svg viewBox="0 0 140 100" fill="none" className={className} aria-hidden="true">
          <rect x="24" y="20" width="96" height="62" rx="10" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.2" />
          <rect x="18" y="14" width="96" height="62" rx="10" fill="#ffffff" stroke="#1d1c2d" strokeWidth="1.75" />
          {/* Magnetic / optical strip */}
          <rect x="18" y="24" width="96" height="11" fill="#1d1c2d" />
          {/* Security hologram chip in #ceff04 */}
          <rect x="28" y="42" width="18" height="14" rx="3" fill="#ceff04" stroke="#1d1c2d" strokeWidth="1.5" />
          <path d="M33 42V56M41 42V56M28 49H46" stroke="#1d1c2d" strokeWidth="1.1" strokeOpacity="0.55" />
          {/* Barcode bars */}
          <g stroke="#1d1c2d" strokeLinecap="round">
            <line x1="56" y1="43" x2="56" y2="55" strokeWidth="2" />
            <line x1="61" y1="43" x2="61" y2="55" strokeWidth="1.2" />
            <line x1="65" y1="43" x2="65" y2="55" strokeWidth="2.2" />
            <line x1="71" y1="43" x2="71" y2="55" strokeWidth="1.4" />
            <line x1="76" y1="43" x2="76" y2="55" strokeWidth="2" />
            <line x1="82" y1="43" x2="82" y2="55" strokeWidth="1.2" />
            <line x1="87" y1="43" x2="87" y2="55" strokeWidth="2" />
            <line x1="93" y1="43" x2="93" y2="55" strokeWidth="1.4" />
            <line x1="98" y1="43" x2="98" y2="55" strokeWidth="1.8" />
          </g>
          {/* MRZ bottom data lines */}
          <line x1="28" y1="64" x2="102" y2="64" stroke="#1d1c2d" strokeWidth="1.4" strokeDasharray="4 3" strokeOpacity="0.55" />
          <line x1="28" y1="69" x2="90" y2="69" stroke="#1d1c2d" strokeWidth="1.4" strokeDasharray="3 3" strokeOpacity="0.4" />
        </svg>
      );

    case 'residence':
      return (
        <svg viewBox="0 0 140 100" fill="none" className={className} aria-hidden="true">
          {/* Document sheet */}
          <path
            d="M36 12H86L102 28V84C102 86.7614 99.7614 89 97 89H36C33.2386 89 31 86.7614 31 84V17C31 14.2386 33.2386 12 36 12Z"
            fill="#ffffff"
            stroke="#1d1c2d"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path d="M86 12V24C86 26.2091 87.7909 28 90 28H102" stroke="#1d1c2d" strokeWidth="1.6" strokeLinejoin="round" />
          {/* Minimalist house emblem with #ceff04 accent */}
          <path d="M44 43L57 32L70 43V57H44V43Z" fill="#ceff04" fillOpacity="0.45" stroke="#1d1c2d" strokeWidth="1.6" strokeLinejoin="round" />
          <rect x="53.5" y="47" width="7" height="10" rx="1" fill="#ffffff" stroke="#1d1c2d" strokeWidth="1.4" />
          {/* Address & utility lines */}
          <line x1="78" y1="40" x2="92" y2="40" stroke="#1d1c2d" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="78" y1="48" x2="90" y2="48" stroke="#1d1c2d" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.55" />
          <line x1="44" y1="67" x2="90" y2="67" stroke="#1d1c2d" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.7" />
          <line x1="44" y1="75" x2="76" y2="75" stroke="#1d1c2d" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.45" />
          {/* Location badge */}
          <circle cx="102" cy="70" r="11" fill="#ceff04" stroke="#1d1c2d" strokeWidth="1.6" />
          <path d="M102 64.5C99.7 64.5 97.8 66.4 97.8 68.7C97.8 71.8 102 76 102 76C102 76 106.2 71.8 106.2 68.7C106.2 66.4 104.3 64.5 102 64.5Z" stroke="#1d1c2d" strokeWidth="1.5" fill="#ffffff" />
          <circle cx="102" cy="68.5" r="1.4" fill="#1d1c2d" />
        </svg>
      );

    case 'selfie':
      return (
        <svg viewBox="0 0 140 100" fill="none" className={className} aria-hidden="true">
          {/* Biometric framing brackets */}
          <path d="M34 28V18C34 15.8 35.8 14 38 14H48" stroke="#1d1c2d" strokeWidth="1.75" strokeLinecap="round" />
          <path d="M106 28V18C106 15.8 104.2 14 102 14H92" stroke="#1d1c2d" strokeWidth="1.75" strokeLinecap="round" />
          <path d="M34 72V82C34 84.2 35.8 86 38 86H48" stroke="#1d1c2d" strokeWidth="1.75" strokeLinecap="round" />
          <path d="M106 72V82C106 84.2 104.2 86 102 86H92" stroke="#1d1c2d" strokeWidth="1.75" strokeLinecap="round" />
          {/* Face oval */}
          <ellipse cx="70" cy="49" rx="22" ry="27" fill="#ffffff" stroke="#1d1c2d" strokeWidth="1.75" />
          {/* Subtle #ceff04 biometric scan band */}
          <rect x="44" y="45" width="52" height="8" rx="4" fill="#ceff04" fillOpacity="0.45" />
          {/* Minimalist facial contour */}
          <circle cx="62" cy="43" r="2" fill="#1d1c2d" />
          <circle cx="78" cy="43" r="2" fill="#1d1c2d" />
          <path d="M70 43V52" stroke="#1d1c2d" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.6" />
          <path d="M63 59C65.2 61.5 74.8 61.5 77 59" stroke="#1d1c2d" strokeWidth="1.6" strokeLinecap="round" />
          {/* Active focus nodes */}
          <circle cx="34" cy="50" r="3.5" fill="#ceff04" stroke="#1d1c2d" strokeWidth="1.4" />
          <circle cx="106" cy="50" r="3.5" fill="#ceff04" stroke="#1d1c2d" strokeWidth="1.4" />
        </svg>
      );

    case 'review':
      return (
        <svg viewBox="0 0 140 100" fill="none" className={className} aria-hidden="true">
          {/* Stacked document outline */}
          <rect x="34" y="20" width="60" height="68" rx="9" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.4" />
          <rect x="42" y="14" width="60" height="68" rx="9" fill="#ffffff" stroke="#1d1c2d" strokeWidth="1.75" />
          {/* Checklist rows */}
          <line x1="54" y1="32" x2="88" y2="32" stroke="#1d1c2d" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="54" y1="43" x2="84" y2="43" stroke="#1d1c2d" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.65" />
          <line x1="54" y1="54" x2="78" y2="54" stroke="#1d1c2d" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.65" />
          <line x1="54" y1="65" x2="72" y2="65" stroke="#1d1c2d" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.45" />
          {/* Shield check seal */}
          <path
            d="M98 46L113 52V64C113 73.5 106.5 80.5 98 84C89.5 80.5 83 73.5 83 64V52L98 46Z"
            fill="#ceff04"
            stroke="#1d1c2d"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M92.5 64.5L96.5 68.5L104 60"
            stroke="#1d1c2d"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
};

export default PhaseIllustration;
