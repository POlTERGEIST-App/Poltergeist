import { useEffect, useRef, useState } from "react";

export function HeroPoster() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const resizeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleResize = () => {
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }
      resizeTimeoutRef.current = setTimeout(() => {
        draw();
      }, 300);
    };

    window.addEventListener("resize", handleResize);
    draw();

    return () => {
      window.removeEventListener("resize", handleResize);
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }
    };
  }, []);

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

    // ~60 tiny star dots in upper sky
    ctx.fillStyle = "rgba(242, 239, 233, 0.4)";
    for (let i = 0; i < 60; i++) {
      const x = random() * width;
      const y = random() * (height * 0.4);
      const size = 0.3 + random() * 0.5;
      ctx.fillRect(x, y, size, size);
    }

    // Terrain surface using 3 sine waves
    const horizonY = height * 0.58;
    const getTerrainY = (x: number): number => {
      const t = x / width;
      const wave1 = Math.sin(t * Math.PI * 2) * (height * 0.08);
      const wave2 = Math.sin(t * Math.PI * 4 + 1) * (height * 0.06);
      const wave3 = Math.sin(t * Math.PI * 6 + 2) * (height * 0.04);
      return horizonY + wave1 + wave2 + wave3;
    };

    // Stipple dots on terrain
    const targetDotCount = Math.min(
      9000,
      Math.round(((width * height) / 1280 / 720) * 8000),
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
          const alpha = 0.7 - depthRatio * 0.55; // 0.7 at surface, ~0.15 at bottom
          const size = 0.5 + random() * 0.6;

          ctx.fillStyle = `rgba(242, 239, 233, ${alpha})`;
          ctx.fillRect(
            x + (random() - 0.5) * 3,
            y + (random() - 0.5) * 2,
            size,
            size,
          );
        }
      }
    }

    // Ghost figure at ~68% of width, standing on terrain
    const ghostX = width * 0.68;
    const ghostBaseY = getTerrainY(ghostX);
    const ghostHeight = height * 0.28;

    // Main ghost silhouette (~1,800 dots)
    const drawGhost = (
      x: number,
      y: number,
      scale: number,
      opacity: number,
    ) => {
      const dots = Math.round(1800 * scale * scale);
      const ghostWidth = ghostHeight * 0.5 * scale;

      // Hood and shoulders polygon (simplified)
      for (let i = 0; i < dots; i++) {
        const angle = random() * Math.PI * 2;
        const radius = random() * (ghostWidth / 2);
        const px = x + Math.cos(angle) * radius;
        const py =
          y +
          Math.sin(angle) *
            (ghostHeight * scale * 0.4 - Math.abs(radius) * 0.5);

        // Fade into terrain at bottom
        const terrainAtX = getTerrainY(px);
        if (py > terrainAtX) {
          const fadeOut = Math.max(
            0,
            1 - (py - terrainAtX) / (ghostHeight * scale * 0.2),
          );
          if (random() > fadeOut) continue;
        }

        const alpha = (0.4 + random() * 0.3) * opacity;
        const size = 0.6 + random() * 0.5;
        ctx.fillStyle = `rgba(242, 239, 233, ${alpha})`;
        ctx.fillRect(Math.round(px), Math.round(py), size, size);
      }
    };

    // Main ghost
    drawGhost(ghostX, ghostBaseY - ghostHeight, 1, 1);

    // Echo ghost (60% scale, 35% opacity, offset left)
    drawGhost(
      ghostX - ghostHeight * 0.4,
      ghostBaseY - ghostHeight * 0.6 * 0.7,
      0.6,
      0.35,
    );
  };

  return (
    <canvas
      ref={canvasRef}
      className="h-full w-full"
      style={{
        maskImage: `
          linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.15) 20%, black 40%, black 100%),
          linear-gradient(90deg, transparent 0%, rgba(0,0,0,0.1) 15%, black 30%, black 100%)
        `,
        maskComposite: "intersect",
      }}
    />
  );
}
