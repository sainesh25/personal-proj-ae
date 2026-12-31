function Piglet({ x, color, party }: { x: number; color: string; party: boolean }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <ellipse cx="0" cy="134" rx="48" ry="39" fill={color} />
      <ellipse cx="-25" cy="163" rx="15" ry="10" fill="#da739d" />
      <ellipse cx="25" cy="163" rx="15" ry="10" fill="#da739d" />
      <path d="M-49 75Q-71 20-51 24Q-25 29-16 51M49 75Q71 20 51 24Q25 29 16 51" fill={color} stroke="#df82a7" strokeWidth="3" />
      <ellipse cx="0" cy="87" rx="56" ry="47" fill={color} stroke="#df82a7" strokeWidth="3" />
      <ellipse cx="-33" cy="100" rx="11" ry="6" fill="#ee8eb0" />
      <ellipse cx="33" cy="100" rx="11" ry="6" fill="#ee8eb0" />
      <g fill="#522839">
        <circle cx="-22" cy="83" r="4.5" />
        <circle cx="22" cy="83" r="4.5" />
      </g>
      <ellipse cx="0" cy="101" rx="19" ry="13" fill="#f48eaf" />
      <g fill="#9b4d70">
        <ellipse cx="-6" cy="101" rx="2.8" ry="4" />
        <ellipse cx="6" cy="101" rx="2.8" ry="4" />
      </g>
      <path d="M-8 119Q0 126 8 119" fill="none" stroke="#9b4d70" strokeWidth="2.5" strokeLinecap="round" />
      {party && (
        <g>
          <path d="M-23 49L-3 11L24 46Q0 55-23 49Z" fill="#ffe0a3" />
          <path d="M-17 38L15 33" stroke="#f399bc" strokeWidth="5" />
          <circle cx="-3" cy="11" r="6" fill="#f399bc" />
        </g>
      )}
    </g>
  );
}

export function Piglets({ party = false }: { party?: boolean }) {
  return (
    <svg
      className={party ? "piglet-frame" : "piglet-frame piglet-frame--hug"}
      viewBox="0 0 320 182"
      role="img"
      aria-label={party ? "Two pink piglets in New Year party hats" : "Two pink piglets sharing a hug"}
    >
      <Piglet x={party ? 88 : 108} color="#ffc2d6" party={party} />
      <Piglet x={party ? 232 : 212} color="#ffacc8" party={party} />
      {party ? (
        <path className="piglet-frame__accent" d="M160 45Q162 60 175 62Q162 64 160 79Q158 64 145 62Q158 60 160 45Z" fill="#ffe0a3" />
      ) : (
        <>
          <path d="M131 138Q152 157 173 140M189 138Q168 157 147 140" fill="none" stroke="#f18eaf" strokeWidth="15" strokeLinecap="round" />
          <path className="piglet-frame__accent" d="M160 29C140 15 151 1 160 11C169 1 180 15 160 29Z" fill="#ff8eb7" />
        </>
      )}
    </svg>
  );
}
