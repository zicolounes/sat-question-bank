import React from 'react';
import clsx from 'clsx';

/**
 * Line grid drawn with an SVG pattern (port of Magic UI's GridPattern).
 * Fills its positioned parent; decorative only. Color comes from the `stroke-*` class.
 *
 * @param {{ width?: number, height?: number, x?: number, y?: number, strokeDasharray?: string,
 *           squares?: Array<[number, number]>, className?: string }} props
 */
export function GridPattern({
  width = 40,
  height = 40,
  x = -1,
  y = -1,
  strokeDasharray = '0',
  squares,
  className,
  ...props
}) {
  const id = React.useId();
  return (
    <svg
      aria-hidden="true"
      className={clsx('pointer-events-none absolute inset-0 h-full w-full fill-ink/[0.04] stroke-ink/[0.12]', className)}
      {...props}
    >
      <defs>
        <pattern id={id} width={width} height={height} patternUnits="userSpaceOnUse" x={x} y={y}>
          <path d={`M.5 ${height}V.5H${width}`} fill="none" strokeDasharray={strokeDasharray} />
        </pattern>
      </defs>
      <rect width="100%" height="100%" strokeWidth={0} fill={`url(#${id})`} />
      {squares ? (
        <svg x={x} y={y} className="overflow-visible">
          {squares.map(([sx, sy]) => (
            <rect
              strokeWidth="0"
              key={`${sx}-${sy}`}
              width={width - 1}
              height={height - 1}
              x={sx * width + 1}
              y={sy * height + 1}
            />
          ))}
        </svg>
      ) : null}
    </svg>
  );
}
