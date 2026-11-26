export function GrainOverlay() {
  return (
    <svg
      className="grain-overlay"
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
          />
        </filter>
      </defs>
      <rect width="400" height="400" filter="url(#turbulence)" />
    </svg>
  )
}
