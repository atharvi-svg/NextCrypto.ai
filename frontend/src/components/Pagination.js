import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const Pagination = ({ page, onPageChange, hasNext = true, totalPages }) => {
  return (
    <div className="flex items-center justify-between gap-4 pt-2" data-testid="pagination">
      <Button
        variant="outline"
        className="rounded-sm gap-1"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        data-testid="pagination-prev"
      >
        <ChevronLeft className="h-4 w-4" /> Prev
      </Button>
      <span className="text-sm text-muted-foreground mono" data-testid="pagination-current">
        Page {page}{totalPages ? ` / ${totalPages}` : ''}
      </span>
      <Button
        variant="outline"
        className="rounded-sm gap-1"
        disabled={!hasNext}
        onClick={() => onPageChange(page + 1)}
        data-testid="pagination-next"
      >
        Next <ChevronRight className="h-4 w-4" />
      </Button>
    </div>
  );
};
