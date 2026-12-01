import { useEffect, useRef } from "react";

export function StippleEdge() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      const dpr = Math.min(window.devicePixelRatio, 2);
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);

      // Seeded random
      let seed = 42;
      const random = () => {
        seed = (seed * 9301 + 49297) % 233280;
        return seed / 233280;
      };

      // Dark sky background
      ctx.fillStyle = "rgba(8, 8, 10, 1)";
      ctx.fillRect(0, 0, width, height);

      // Terrain surface using 3 sine waves
      const horizonY = height * 0.4;
      const getTerrainY = (x: number): number => {
        const t = x / width;
        const wave1 = Math.sin(t * Math.PI * 2) * (height * 0.08);
        const wave2 = Math.sin(t * Math.PI * 4 + 1) * (height * 0.06);
        const wave3 = Math.sin(t * Math.PI * 6 + 2) * (height * 0.04);
        return horizonY + wave1 + wave2 + wave3;
      };

      // Stipple dots on terrain
      const targetDotCount = Math.min(
        4000,
        Math.round(((width * height) / 1280 / 720) * 3000)
      );
      const dotsPerPixel = targetDotCount / (width * (height - horizonY));

      for (let x = 0; x < width; x += 3) {
        const surfaceY = getTerrainY(x);
        for (let y = surfaceY; y < height; y += 2) {
          if (
            random() <
            dotsPerPixel * (1 - (y - surfaceY) / (height - surfaceY))
          ) {
            const depthRatio = (y - surfaceY) / (height - surfaceY);
            const alpha = 0.6 - depthRatio * 0.5; // Fades with depth
            const size = 0.4 + random() * 0.5;

            ctx.fillStyle = `rgba(242, 239, 233, ${alpha})`;
            ctx.fillRect(
              x + (random() - 0.5) * 3,
              y + (random() - 0.5) * 2,
              size,
              size
            );
          }
        }
      }
    };

    draw();

    // Handle window resize
    const handleResize = () => {
      draw();
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="fixed bottom-0 left-0 w-full"
      style={{
        height: "200px",
        opacity: 0.06,
        pointerEvents: "none",
        zIndex: 0,
      }}
      aria-hidden="true"
    />
  );
}
