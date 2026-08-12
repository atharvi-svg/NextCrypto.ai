import { AlertTriangle, RotateCw, SearchX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';

export const ErrorState = ({ message, onRetry }) => (
  <div
    className="flex flex-col items-center justify-center gap-4 py-16 text-center border border-border/60 rounded-sm bg-card"
    data-testid="error-state"
  >
    <AlertTriangle className="h-10 w-10 text-loss" />
    <div>
      <p className="font-semibold text-lg">Something went wrong</p>
      <p className="text-sm text-muted-foreground mono mt-1">
        {message || '[ CONNECTION_FAILED ]'}
      </p>
    </div>
    {onRetry && (
      <Button onClick={onRetry} variant="outline" className="rounded-sm gap-2" data-testid="retry-button">
        <RotateCw className="h-4 w-4" /> Retry
      </Button>
    )}
  </div>
);

export const EmptyState = ({ label = 'NO_DATA_FOUND' }) => (
  <div
    className="flex flex-col items-center justify-center gap-3 py-16 text-center"
    data-testid="empty-state"
  >
    <SearchX className="h-8 w-8 text-muted-foreground" />
    <p className="text-sm text-muted-foreground mono">[ {label} ]</p>
  </div>
);

export const StatSkeleton = () => (
  <div className="border border-border/60 rounded-sm bg-card p-5 space-y-3">
    <Skeleton className="h-3 w-24 bg-secondary" />
    <Skeleton className="h-7 w-32 bg-secondary" />
    <Skeleton className="h-3 w-16 bg-secondary" />
  </div>
);

export const TableRowSkeleton = ({ cols = 8 }) => (
  <tr className="border-b border-border/40">
    {Array.from({ length: cols }).map((_, i) => (
      <td key={i} className="px-4 py-4">
        <Skeleton className="h-4 w-full bg-secondary" />
      </td>
    ))}
  </tr>
);

export const CardSkeleton = ({ className = '' }) => (
  <div className={`border border-border/60 rounded-sm bg-card p-5 space-y-3 ${className}`}>
    <Skeleton className="h-4 w-1/2 bg-secondary" />
    <Skeleton className="h-4 w-2/3 bg-secondary" />
    <Skeleton className="h-4 w-1/3 bg-secondary" />
  </div>
);
