import { useNavigate } from 'react-router-dom';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { formatCurrency, formatPercent, changeColor } from '@/lib/format';
import { CardSkeleton } from '@/components/states';
import { cn } from '@/lib/utils';

const List = ({ title, coins, icon: Icon, accent, testId }) => {
  const navigate = useNavigate();
  return (
    <div className="border border-border/60 rounded-sm bg-card" data-testid={testId}>
      <div className="flex items-center gap-2 px-4 py-3 border-b border-border/60">
        <Icon className={cn('h-4 w-4', accent)} />
        <h3 className="text-sm font-semibold uppercase tracking-wider">{title}</h3>
      </div>
      <div>
        {coins.map((coin, i) => {
          const change = coin.price_change_percentage_24h_in_currency ?? coin.price_change_percentage_24h;
          return (
            <button
              key={coin.id}
              onClick={() => navigate(`/coin/${coin.id}`)}
              className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-secondary/60 border-b border-border/30 last:border-0 transition-colors"
              data-testid={`${testId}-coin-${coin.id}`}
            >
              <span className="text-xs text-muted-foreground mono w-4">{i + 1}</span>
              <img src={coin.image} alt={coin.name} className="h-6 w-6 rounded-full" />
              <span className="font-medium text-sm truncate flex-1 text-left">{coin.name}</span>
              <span className="text-sm mono">{formatCurrency(coin.current_price)}</span>
              <span className={cn('text-sm mono w-20 text-right', changeColor(change))}>{formatPercent(change)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export const GainersLosers = ({ coins = [], loading }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <CardSkeleton className="h-64" />
        <CardSkeleton className="h-64" />
      </div>
    );
  }

  const withChange = coins.filter((c) => c.price_change_percentage_24h_in_currency !== null && c.price_change_percentage_24h_in_currency !== undefined);
  const gainers = [...withChange].sort((a, b) => b.price_change_percentage_24h_in_currency - a.price_change_percentage_24h_in_currency).slice(0, 8);
  const losers = [...withChange].sort((a, b) => a.price_change_percentage_24h_in_currency - b.price_change_percentage_24h_in_currency).slice(0, 8);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4" data-testid="gainers-losers">
      <List title="Biggest Gainers" coins={gainers} icon={TrendingUp} accent="text-gain" testId="gainers-list" />
      <List title="Biggest Losers" coins={losers} icon={TrendingDown} accent="text-loss" testId="losers-list" />
    </div>
  );
};
