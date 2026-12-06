import React from 'react';

const FlowingWaveBackground: React.FC = () => {
  // 14 parallel flowing contour waves in #c7d2fe, strokeWidth 1.65, opacity 0.82 -> 0.25
  const primaryWaves = Array.from({ length: 14 }, (_, index) => {
    const t = index / 13;
    const opacity = Number((0.82 - t * (0.82 - 0.25)).toFixed(3));
    const offset = index * 22;

    const startY = 760 - offset * 0.85;
    const cp1X = 360 + index * 10;
    const cp1Y = 480 + offset * 0.55;
    const cp2X = 960 - index * 12;
    const cp2Y = 740 - offset * 1.15;
    const endY = 230 + offset * 0.45;

    const d = `M -120 ${startY} C ${cp1X} ${cp1Y}, ${cp2X} ${cp2Y}, 1560 ${endY}`;
    return { id: `primary-${index}`, d, opacity };
  });

  // 9 upper counter-curves in #cbd5e1, strokeWidth 1.4
  const counterWaves = Array.from({ length: 9 }, (_, index) => {
    const t = index / 8;
    const opacity = Number((0.55 - t * 0.32).toFixed(3));
    const offset = index * 26;

    const startX = -80 + index * 32;
    const startY = -40 + offset * 0.6;
    const cp1X = 420 + offset * 0.8;
    const cp1Y = 260 - offset * 0.45;
    const cp2X = 980 - offset * 0.5;
    const cp2Y = 60 + offset * 0.9;
    const endY = 390 - offset * 0.6;

    const d = `M ${startX} ${startY} C ${cp1X} ${cp1Y}, ${cp2X} ${cp2Y}, 1540 ${endY}`;
    return { id: `counter-${index}`, d, opacity };
  });

  return (
    <div
      className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#f8fafc]"
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="w-full h-full"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g>
          {counterWaves.map((wave) => (
            <path
              key={wave.id}
              d={wave.d}
              stroke="#cbd5e1"
              strokeWidth="1.4"
              strokeOpacity={wave.opacity}
              strokeLinecap="round"
            />
          ))}
        </g>
        <g>
          {primaryWaves.map((wave) => (
            <path
              key={wave.id}
              d={wave.d}
              stroke="#c7d2fe"
              strokeWidth="1.65"
              strokeOpacity={wave.opacity}
              strokeLinecap="round"
            />
          ))}
        </g>
      </svg>
    </div>
  );
};

export default FlowingWaveBackground;
