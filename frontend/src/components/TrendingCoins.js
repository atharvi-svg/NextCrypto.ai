import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Flame } from 'lucide-react';
import { formatPercent, changeColor } from '@/lib/format';
import { CardSkeleton } from '@/components/states';
import { cn } from '@/lib/utils';

export const TrendingCoins = ({ data, loading }) => {
  const navigate = useNavigate();

  if (loading || !data) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
      </div>
    );
  }

  const coins = (data.coins || []).map((c) => c.item);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4" data-testid="trending-coins">
      {coins.map((coin, idx) => {
        const change = coin.data?.price_change_percentage_24h?.usd;
        return (
          <motion.button
            key={coin.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.04, duration: 0.3 }}
            onClick={() => navigate(`/coin/${coin.id}`)}
            className="border border-border/60 rounded-sm bg-card p-4 text-left hover:border-primary/60 transition-colors group"
            data-testid={`trending-coin-${coin.id}`}
          >
            <div className="flex items-center gap-3">
              <span className="text-xs text-muted-foreground mono">#{idx + 1}</span>
              <img src={coin.large || coin.thumb} alt={coin.name} className="h-9 w-9 rounded-full" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold truncate group-hover:text-primary transition-colors">{coin.name}</span>
                  <span className="text-xs text-muted-foreground uppercase mono">{coin.symbol}</span>
                </div>
                <span className="text-xs text-muted-foreground mono">Rank #{coin.market_cap_rank ?? '—'}</span>
              </div>
              <Flame className="h-4 w-4 text-primary shrink-0" />
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-sm mono font-medium">{coin.data?.price ? `$${Number(coin.data.price).toPrecision(6)}` : '—'}</span>
              {change !== undefined && (
                <span className={cn('text-sm mono font-medium', changeColor(change))}>{formatPercent(change)}</span>
              )}
            </div>
          </motion.button>
        );
      })}
    </div>
  );
};
