import React from 'react';
import { Button } from '@/components/ui/button';
import { RefreshCcw, Home, AlertTriangle } from 'lucide-react';
export interface ErrorFallbackProps {
  error?: Error | { message?: string; name?: string; statusText?: string } | null;
  resetErrorBoundary?: () => void;
  onRetry?: () => void;
  onGoHome?: () => void;
  title?: string;
  message?: string;
  statusMessage?: string;
}
export function ErrorFallback({
  error,
  resetErrorBoundary,
  onRetry,
  onGoHome,
  title,
  message,
  statusMessage
}: ErrorFallbackProps) {
  const handleRetry = onRetry || resetErrorBoundary;
  const handleHome = onGoHome || (() => { window.location.href = '/'; });
  const displayMessage = message || (error as any)?.message || (error as any)?.statusText || "Une erreur inattendue est survenue dans le paysage ECTI-Sketch.";
  const displayTitle = title || "Oups! Terrains instables.";
  const displayStatus = statusMessage || (error as any)?.name || "";
  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-6 text-center animate-in fade-in zoom-in duration-500">
        <div className="relative inline-block">
          <div className="absolute inset-0 text-earth opacity-20 animate-sketch-pulse">
            <AlertTriangle size={120} strokeWidth={1} />
          </div>
          <AlertTriangle className="relative text-earth mx-auto" size={80} strokeWidth={1.5} />
        </div>
        <div className="space-y-2">
          <h1 className="text-4xl font-display text-forest">{displayTitle}</h1>
          {displayStatus && (
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{displayStatus}</p>
          )}
          <p className="text-muted-foreground italic">
            Il semble que notre croquis ECTI ait pris un tournant inattendu.
          </p>
        </div>
        <div className="sketch-card bg-destructive/5 border-destructive/20 p-4 text-left overflow-hidden">
          <p className="text-xs font-mono text-destructive break-all line-clamp-4">
            {displayMessage}
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          {handleRetry && (
            <Button
              onClick={handleRetry}
              className="sketch-border bg-forest hover:bg-forest-dark text-white gap-2"
            >
              <RefreshCcw size={18} />
              Réessayer
            </Button>
          )}
          <Button
            variant="outline"
            onClick={handleHome}
            className="sketch-border gap-2"
          >
            <Home size={18} />
            Retour à l'accueil
          </Button>
        </div>
        <p className="text-[10px] text-muted-foreground uppercase tracking-widest pt-4">
          ECTI-Sketch Module de Stabilisation v1.2.0
        </p>
      </div>
    </div>
  );
}
export default ErrorFallback;