export function GrainOverlay() {
  return (
    <svg
      className="fixed inset-0 pointer-events-none"
      style={{
        opacity: 0.025,
        mixBlendMode: "soft-light",
      }}
      viewBox="0 0 400 400"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <filter id="turbulence">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.9"
            numOctaves="4"
            result="noise"
            seed="42"
          />
          <feColorMatrix in="noise" type="saturate" values="0" />
        </filter>
      </defs>
      <rect width="400" height="400" fill="#F2EFE9" filter="url(#turbulence)" />
    </svg>
  );
}
