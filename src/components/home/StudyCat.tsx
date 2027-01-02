/** Dashboarddagi kitobxon mushuk. */
export function StudyCat({ thinking }: { thinking: boolean }) {
  return (
    <svg
      role="img"
      aria-label="IDROK kitobxon mushugi"
      viewBox="0 0 120 120"
      className="h-20 w-20 shrink-0 sm:h-28 sm:w-28"
    >
      <circle cx="60" cy="60" r="58" fill="#ffe7cf" />
      <path
        fill="#ffac62"
        d="M13 61Q5 40 17 12Q32 14 43 27Q60 22 77 27Q90 13 104 12Q114 39 107 61Q107 90 60 93Q13 90 13 61"
      />
      <path fill="#fb7658" d="M19 41L21 22L36 32ZM101 41L99 22L84 32Z" />
      <path
        fill="#c16030"
        d="M45 27L53 39L52 25L60 24L65 41L69 25L76 27L69 43L55 43Z"
      />
      <path
        fill="#fff6e5"
        d="M18 66Q22 55 41 62Q53 66 60 54Q67 66 79 62Q98 55 102 66Q95 90 60 88Q25 90 18 66"
      />
      <g stroke="#372e34" strokeWidth="3" fill="none" strokeLinecap="round">
        <circle cx="39" cy="55" r="15" />
        <circle cx="81" cy="55" r="15" />
        <path d="M54 54Q60 49 66 54M54 73Q59 76 60 70Q62 76 67 73M26 70L10 68M26 74L13 78M94 70L110 68M94 74L107 78" />
        {thinking ? (
          <path d="M35 54l0 -3M77 54l0 -3" />
        ) : (
          <path d="M34 56Q39 48 44 56M76 56Q81 48 86 56" />
        )}
      </g>
      <path fill="#57353a" d="M55 65Q60 62 65 65L60 71Z" />
      <path
        fill="#ce4020"
        d="M21 81Q42 78 60 89Q78 78 99 81L94 107Q79 105 60 115Q41 105 26 107Z"
      />
      <path fill="#fc653b" d="M60 89Q79 78 99 81L94 107Q78 105 60 115Z" />
      <g fill="#fff6e5">
        <ellipse cx="23" cy="94" rx="9" ry="8" />
        <ellipse cx="97" cy="94" rx="9" ry="8" />
      </g>
    </svg>
  );
}
