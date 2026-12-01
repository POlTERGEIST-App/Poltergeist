import { useRef, useState } from "react";
import { useAnalysis } from "@/hooks/useAnalysis";
import { Upload } from "lucide-react";

interface DropzoneProps {
  variant?: "compact" | "full";
}

export function Dropzone({ variant = "compact" }: DropzoneProps) {
  const { runFile } = useAnalysis();
  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileSelect = (file: File) => {
    setSelectedFile(file);
    // Validate and run
    const validExtensions = [".csv", ".json"];
    const fileExt = "." + file.name.split(".").pop()?.toLowerCase();

    if (!validExtensions.includes(fileExt)) {
      setSelectedFile(null);
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setSelectedFile(null);
      return;
    }

    runFile(file);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.currentTarget.files || []);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" || e.key === " ") {
      inputRef.current?.click();
    }
  };

  if (variant === "compact") {
    return (
      <label
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`hairline flex cursor-pointer items-center gap-3 rounded-lg border-2 border-dashed bg-transparent p-4 transition-all ${
          isDragging
            ? "border-accent bg-glass"
            : "border-hairline hover:border-text-dim"
        }`}
        role="button"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        aria-describedby="dropzone-hint"
      >
        <input
          ref={inputRef}
          type="file"
          accept=".csv,.json"
          onChange={handleInputChange}
          className="hidden"
          aria-label="Upload network log file"
        />
        <Upload size={20} className="text-text-dim flex-shrink-0" />
        <div className="flex-1 text-sm">
          {selectedFile ? (
            <div className="flex items-center justify-between">
              <span className="font-mono text-text">{selectedFile.name}</span>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  setSelectedFile(null);
                }}
                className="text-xs text-text-dim hover:text-text"
              >
                Remove
              </button>
            </div>
          ) : (
            <>
              <div id="dropzone-hint" className="font-mono text-text">
                Drop a .csv or .json log here, or browse
              </div>
              <div className="text-xs text-text-dim">Max 10MB</div>
            </>
          )}
        </div>
      </label>
    );
  }

  return (
    <label
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`hairline flex flex-col items-center justify-center gap-4 rounded-sm border-2 border-dashed bg-glass py-12 transition-all focus-within:border-accent focus-within:ring-2 focus-within:ring-accent ${
        isDragging ? "border-accent" : "border-hairline"
      }`}
      role="button"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-describedby="dropzone-hint-full"
    >
      <input
        ref={inputRef}
        type="file"
        accept=".csv,.json"
        onChange={handleInputChange}
        className="hidden"
        aria-label="Upload network log file"
      />
      <Upload size={48} className="text-accent" />
      <div className="text-center">
        <div
          id="dropzone-hint-full"
          className="font-display text-text"
          style={{ fontSize: "28px" }}
        >
          Drop a .csv or .json log here
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            inputRef.current?.click();
          }}
          className="text-text-dim hover:text-text underline text-sm mt-2"
        >
          or browse your files
        </button>
        <div className="mt-4 font-mono text-xs text-text-dim">
          Max 10MB · CSV or JSON ·{" "}
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              // This would open a schema drawer
            }}
            className="text-accent hover:underline"
          >
            View expected format
          </button>
        </div>
      </div>
    </label>
  );
}
