import React from 'react';

interface HeaderProps {
  currentStep: number;
  totalSteps: number;
}

const Header: React.FC<HeaderProps> = ({ currentStep, totalSteps }) => {
  return (
    <header className="w-full max-w-6xl mx-auto px-6 sm:px-10 pt-6 pb-2 flex items-center justify-between bg-transparent relative z-20">
      <div className="flex items-center shrink-0">
        <img
          src="https://i.ibb.co/zT3RhhT9/CAISHEN-NO-FONDO-AZUL-1.png"
          alt="Caishen Capital Group"
          className="h-10 sm:h-12 md:h-14 w-auto object-contain"
          referrerPolicy="no-referrer"
        />
      </div>

      <span className="text-xs sm:text-sm font-medium text-slate-500 tabular-nums whitespace-nowrap shrink-0">
        Paso <strong className="font-semibold text-[#1d1c2d]">{currentStep}</strong> de {totalSteps}
      </span>
    </header>
  );
};

export default Header;
