import { useTranslation } from 'react-i18next';

function polarToCartesian(cx, cy, radius, angleInDegrees) {
  const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
  return {
    x: cx + radius * Math.cos(angleInRadians),
    y: cy + radius * Math.sin(angleInRadians),
  };
}

function describeArc(cx, cy, radius, startAngle, endAngle) {
  const start = polarToCartesian(cx, cy, radius, endAngle);
  const end = polarToCartesian(cx, cy, radius, startAngle);
  const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1';
  return [
    'M',
    start.x.toFixed(2),
    start.y.toFixed(2),
    'A',
    radius,
    radius,
    0,
    largeArcFlag,
    0,
    end.x.toFixed(2),
    end.y.toFixed(2),
  ].join(' ');
}

const HOUR_TICKS = Array.from({ length: 12 }, (_, index) => index * 30);

export function ErrandClockDial({
  hourAngle,
  minuteAngle,
  secondAngle,
  arcStartDeg,
  arcSpanDeg,
  durationHours,
}) {
  const { t } = useTranslation(['dashboard', 'common']);
  const cx = 110;
  const cy = 110;
  const arcRadius = 86;
  const arcPath = describeArc(
    cx,
    cy,
    arcRadius,
    arcStartDeg,
    arcStartDeg + arcSpanDeg
  );

  return (
    <div
      dir="ltr"
      className="relative mx-auto flex h-[196px] w-[196px] items-center justify-center sm:h-[220px] sm:w-[220px] msw-ltr-isolate"
      role="img"
      aria-label={t('customerDashboard.planner.liveWindow.clockAria', {
        hours: durationHours,
      })}
    >
      <svg
        viewBox="0 0 220 220"
        className="h-full w-full overflow-visible"
        aria-hidden="true"
      >
        {/* Outer dial ring */}
        <circle
          cx={cx}
          cy={cy}
          r={100}
          fill="var(--color-surface)"
          stroke="var(--color-border)"
          strokeWidth="2"
        />

        {/* Subtle inner track for the booking window arc */}
        <circle
          cx={cx}
          cy={cy}
          r={arcRadius}
          fill="none"
          stroke="var(--color-surface-muted)"
          strokeWidth="8"
        />

        {/* Hour tick marks */}
        {HOUR_TICKS.map((deg) => {
          const isCardinal = deg % 90 === 0;
          const outer = polarToCartesian(cx, cy, 95, deg);
          const inner = polarToCartesian(cx, cy, isCardinal ? 86 : 90, deg);
          return (
            <line
              key={deg}
              x1={inner.x}
              y1={inner.y}
              x2={outer.x}
              y2={outer.y}
              stroke={isCardinal ? 'var(--color-border-strong)' : 'var(--color-border)'}
              strokeWidth={isCardinal ? 2.4 : 1.5}
              strokeLinecap="round"
            />
          );
        })}

        {/* Active booking duration arc in Meshwari Teal */}
        <path
          d={arcPath}
          fill="none"
          stroke="var(--color-primary-text)"
          strokeWidth="8"
          strokeLinecap="round"
          className="transition-all duration-300"
        />

        {/* Hour hand */}
        <line
          x1={cx}
          y1={cy}
          x2={cx}
          y2={cy - 46}
          stroke="var(--color-text-primary)"
          strokeWidth="4.2"
          strokeLinecap="round"
          transform={`rotate(${hourAngle} ${cx} ${cy})`}
        />

        {/* Minute hand */}
        <line
          x1={cx}
          y1={cy}
          x2={cx}
          y2={cy - 66}
          stroke="var(--color-primary-text)"
          strokeWidth="3"
          strokeLinecap="round"
          transform={`rotate(${minuteAngle} ${cx} ${cy})`}
        />

        {/* Second hand in Fresh Lime */}
        <line
          x1={cx}
          y1={cy + 14}
          x2={cx}
          y2={cy - 74}
          stroke="var(--color-accent)"
          strokeWidth="1.8"
          strokeLinecap="round"
          transform={`rotate(${secondAngle} ${cx} ${cy})`}
        />

        {/* Center pivot */}
        <circle cx={cx} cy={cy} r="5.5" fill="var(--color-text-primary)" />
        <circle cx={cx} cy={cy} r="2.2" fill="var(--color-accent)" />
      </svg>
    </div>
  );
}

export default ErrandClockDial;
