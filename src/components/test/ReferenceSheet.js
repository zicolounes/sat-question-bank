/* Geometry formulas a student can look up during Math. Drawn and written for this app. */

const draw = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.75, strokeLinejoin: 'round', strokeLinecap: 'round' };
const dashed = { ...draw, strokeDasharray: '4 4' };
const T = ({ x, y, children, anchor = 'middle' }) => (
  <text x={x} y={y} textAnchor={anchor} fontSize="14" fontStyle="italic" fill="currentColor">
    {children}
  </text>
);
const V = ({ children }) => <i>{children}</i>;
const Frac = ({ top, bottom }) => (
  <span className="mx-1 inline-flex flex-col items-center align-middle text-sm leading-tight">
    <span>{top}</span>
    <span className="border-t border-current px-1">{bottom}</span>
  </span>
);

const ITEMS = [
  {
    name: 'Circle',
    figure: (
      <>
        <circle cx="60" cy="45" r="34" {...draw} />
        <path d="M60 45H94" {...draw} />
        <circle cx="60" cy="45" r="2" fill="currentColor" />
        <T x={77} y={39}>r</T>
      </>
    ),
    formula: (
      <>
        Area = π<V>r</V>²
        <br />
        Circumference = 2π<V>r</V>
      </>
    ),
  },
  {
    name: 'Rectangle',
    figure: (
      <>
        <rect x="18" y="20" width="84" height="46" {...draw} />
        <T x={60} y={82}>ℓ</T>
        <T x={110} y={48}>w</T>
      </>
    ),
    formula: <>Area = <V>ℓw</V></>,
  },
  {
    name: 'Triangle',
    figure: (
      <>
        <path d="M16 68H104L46 14Z" {...draw} />
        <path d="M46 14V68" {...dashed} />
        <T x={54} y={50}>h</T>
        <T x={60} y={84}>b</T>
      </>
    ),
    formula: <>Area = <Frac top="1" bottom="2" /><V>bh</V></>,
  },
  {
    name: 'Right triangle',
    figure: (
      <>
        <path d="M24 16V68H98Z" {...draw} />
        <path d="M24 59H33V68" {...draw} />
        <T x={14} y={46}>a</T>
        <T x={60} y={84}>b</T>
        <T x={68} y={36}>c</T>
      </>
    ),
    formula: <><V>a</V>² + <V>b</V>² = <V>c</V>²</>,
  },
  {
    name: '45°-45°-90° triangle',
    figure: (
      <>
        <path d="M34 14V68H88Z" {...draw} />
        <path d="M34 59H43V68" {...draw} />
        <T x={24} y={46}>s</T>
        <T x={60} y={84}>s</T>
        <T x={78} y={38}>s√2</T>
      </>
    ),
    formula: <>Sides <V>s</V>, <V>s</V>, <V>s</V>√2</>,
  },
  {
    name: '30°-60°-90° triangle',
    figure: (
      <>
        <path d="M22 26V68H100Z" {...draw} />
        <path d="M22 59H31V68" {...draw} />
        <T x={12} y={52}>x</T>
        <T x={60} y={84}>x√3</T>
        <T x={70} y={42}>2x</T>
      </>
    ),
    formula: <>Sides <V>x</V>, <V>x</V>√3, 2<V>x</V>. The shortest side is across from 30°.</>,
  },
  {
    name: 'Rectangular box',
    figure: (
      <>
        <path d="M16 34H80V72H16ZM16 34L36 16H100L80 34M100 16V54L80 72" {...draw} />
        <T x={48} y={87}>ℓ</T>
        <T x={98} y={72}>w</T>
        <T x={110} y={40}>h</T>
      </>
    ),
    formula: <>Volume = <V>ℓwh</V></>,
  },
  {
    name: 'Cylinder',
    figure: (
      <>
        <ellipse cx="58" cy="20" rx="30" ry="9" {...draw} />
        <path d="M28 20V68A30 9 0 0088 68V20" {...draw} />
        <path d="M58 20H88" {...draw} />
        <T x={72} y={16}>r</T>
        <T x={99} y={48}>h</T>
      </>
    ),
    formula: <>Volume = π<V>r</V>²<V>h</V></>,
  },
  {
    name: 'Sphere',
    figure: (
      <>
        <circle cx="60" cy="45" r="34" {...draw} />
        <path d="M26 45A34 10 0 0094 45" {...draw} />
        <path d="M26 45A34 10 0 0194 45" {...dashed} />
        <path d="M60 45H94" {...draw} />
        <T x={77} y={40}>r</T>
      </>
    ),
    formula: <>Volume = <Frac top="4" bottom="3" />π<V>r</V>³</>,
  },
  {
    name: 'Cone',
    figure: (
      <>
        <path d="M28 66L58 10L88 66" {...draw} />
        <ellipse cx="58" cy="66" rx="30" ry="9" {...draw} />
        <path d="M58 10V66H88" {...dashed} />
        <T x={50} y={48}>h</T>
        <T x={73} y={62}>r</T>
      </>
    ),
    formula: <>Volume = <Frac top="1" bottom="3" />π<V>r</V>²<V>h</V></>,
  },
  {
    name: 'Pyramid',
    figure: (
      <>
        <path d="M18 66H76L102 48L58 10L18 66M58 10L76 66M58 10L102 48" {...draw} />
        <path d="M18 66L44 48H102M58 10L44 48M58 10V57" {...dashed} />
        <T x={47} y={82}>ℓ</T>
        <T x={97} y={68}>w</T>
        <T x={65} y={46}>h</T>
      </>
    ),
    formula: <>Volume = <Frac top="1" bottom="3" /><V>ℓwh</V></>,
  },
];

export function ReferenceSheet() {
  return (
    <div>
      <dl className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
        {ITEMS.map((item) => (
          <div key={item.name}>
            <svg viewBox="0 0 120 92" className="w-full max-w-[9rem] text-ink" aria-hidden="true">
              {item.figure}
            </svg>
            <dt className="mt-1 text-sm font-bold">{item.name}</dt>
            <dd className="text-base">{item.formula}</dd>
          </div>
        ))}
      </dl>
      <ul className="mt-6 space-y-1 border-t border-line pt-4 text-base">
        <li>A full circle is 360°, or 2π radians.</li>
        <li>The angles of a triangle add up to 180°.</li>
      </ul>
    </div>
  );
}
