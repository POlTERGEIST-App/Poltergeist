import { useReactFlow } from "@xyflow/react";
import { ZoomIn, ZoomOut, Maximize2 } from "lucide-react";

/**
 * Custom controls for React Flow: Zoom in, Zoom out, Fit view.
 * Bottom-right, 40px square buttons, hairline frame, real button elements.
 */
export function ControlsBar() {
  const { zoomIn, zoomOut, fitView } = useReactFlow();

  return (
    <div
      className="absolute flex flex-col gap-px border border-hairline bg-bg/50"
      style={{
        bottom: "16px",
        right: "16px",
        padding: "4px",
        borderRadius: "2px",
        backdropFilter: "blur(18px)",
      }}
    >
      <button
        onClick={() => zoomIn()}
        aria-label="Zoom in"
        className="w-10 h-10 flex items-center justify-center hover:bg-glass transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-0"
      >
        <ZoomIn size={16} className="text-text" />
      </button>
      <button
        onClick={() => zoomOut()}
        aria-label="Zoom out"
        className="w-10 h-10 flex items-center justify-center hover:bg-glass transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-0"
      >
        <ZoomOut size={16} className="text-text" />
      </button>
      <button
        onClick={() => fitView({ padding: 0.35 })}
        aria-label="Fit view"
        className="w-10 h-10 flex items-center justify-center hover:bg-glass transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-0"
      >
        <Maximize2 size={16} className="text-text" />
      </button>
    </div>
  );
}
