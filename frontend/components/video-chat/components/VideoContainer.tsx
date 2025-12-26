import type { VideoContainerId } from "../types";

interface VideoContainerProps {
  containerId: VideoContainerId;
  label: string;
  className?: string;
}

/**
 * Container component for displaying video streams
 */
export function VideoContainer({ containerId, label, className = "" }: VideoContainerProps) {
  return (
    <div className={`rounded-lg border bg-muted/50 p-4 ${className}`}>
      <h3 className="mb-2 text-sm font-medium">{label}</h3>
      <div
        id={containerId}
        className="min-h-[200px] rounded-md bg-background flex flex-wrap gap-4 p-4"
      />
    </div>
  );
}
