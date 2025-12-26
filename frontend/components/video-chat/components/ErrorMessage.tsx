interface ErrorMessageProps {
  message: string;
  onDismiss?: () => void;
  onRetry?: () => void;
}

/**
 * Reusable error message component with optional dismiss and retry actions
 */
export function ErrorMessage({ message, onDismiss, onRetry }: ErrorMessageProps) {
  return (
    <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-4 text-center">
      <p className="text-sm text-destructive">{message}</p>
      <div className="mt-2 flex justify-center gap-2">
        {onRetry && (
          <button onClick={onRetry} className="text-sm underline hover:no-underline">
            Try again
          </button>
        )}
        {onDismiss && (
          <button onClick={onDismiss} className="text-sm underline hover:no-underline">
            Dismiss
          </button>
        )}
      </div>
    </div>
  );
}
