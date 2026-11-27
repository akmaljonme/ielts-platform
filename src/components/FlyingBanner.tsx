// Ikki logoli bayroqni tortib uchadigan samolyot. Faqat bezak: bosishga xalaqit bermaydi.
const W = 160;
const H = 80;
const STRIPS = 20;
const SW = W / STRIPS;

export function FlyingBanner() {
  return (
    <div aria-hidden className="fly-layer">
      <div className="fly-rig">
        <div className="fly-bob flex items-center">
          <div className="flex" style={{ width: W, height: H }}>
            {Array.from({ length: STRIPS }, (_, i) => {
              const fromPlane = STRIPS - 1 - i;
              return (
                <span
                  key={i}
                  className="fly-strip"
                  style={
                    {
                      width: SW + 0.5,
                      marginRight: -0.5,
                      height: H,
                      backgroundImage: "url(/brand/flag.png)",
                      backgroundSize: `${W}px ${H}px`,
                      backgroundPosition: `${-i * SW}px 0`,
                      "--a": `${1.5 + fromPlane * 0.3}px`,
                      animationDelay: `${-fromPlane * 0.09}s`,
                    } as React.CSSProperties
                  }
                />
              );
            })}
          </div>
          <svg width="46" height="80" viewBox="0 0 46 80" className="-ml-px shrink-0">
            <path d="M0 2 L46 40 L0 78" fill="none" stroke="#fff" strokeWidth="4" />
            <path d="M0 2 L46 40 L0 78" fill="none" stroke="#253031" strokeWidth="1.5" />
          </svg>
          <svg width="100" height="52" viewBox="-2 -2 100 52" className="-ml-[3px] shrink-0">
            <g stroke="#fff" strokeWidth="3" strokeLinejoin="round" paintOrder="stroke">
            <path d="M4 6 L18 6 L26 20 L4 22 Z" fill="#fe5e41" />
            <path
              d="M0 24 C0 19 6 18 14 18 L66 16 C82 16 94 21 94 26 C94 31 84 34 68 34 L12 32 C5 32 0 29 0 24 Z"
              fill="#253031"
            />
            <path d="M40 27 L62 27 L44 46 L34 46 Z" fill="#fe5e41" />
            </g>
            <path d="M70 20 C76 20 82 22 86 25 L70 25 Z" fill="#ebebeb" />
            <g fill="#ebebeb">
              <circle cx="30" cy="23" r="1.8" />
              <circle cx="40" cy="22.6" r="1.8" />
              <circle cx="50" cy="22.2" r="1.8" />
              <circle cx="60" cy="21.8" r="1.8" />
            </g>
          </svg>
        </div>
      </div>
    </div>
  );
}
