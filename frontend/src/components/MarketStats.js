import { TrendingUp, TrendingDown, Coins, BarChart3, Bitcoin, DollarSign } from 'lucide-react';
import { formatCompact, formatNumber, formatPercent, changeColor } from '@/lib/format';
import { StatSkeleton } from '@/components/states';
import { cn } from '@/lib/utils';

const StatCard = ({ label, value, sub, subColor, icon: Icon, testId }) => (
  <div
    className="border border-border/60 rounded-sm bg-card p-5 flex flex-col justify-between gap-3 hover:border-border transition-colors"
    data-testid={testId}
  >
    <div className="flex items-center justify-between">
      <span className="text-xs font-medium uppercase tracking-widest text-muted-foreground">{label}</span>
      {Icon && <Icon className="h-4 w-4 text-muted-foreground" />}
    </div>
    <div>
      <div className="text-2xl font-bold mono">{value}</div>
      {sub && <div className={cn('text-sm mono mt-1', subColor)}>{sub}</div>}
    </div>
  </div>
);

export const MarketStats = ({ data, loading }) => {
  if (loading || !data) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4" data-testid="market-stats-loading">
        {Array.from({ length: 6 }).map((_, i) => <StatSkeleton key={i} />)}
      </div>
    );
  }

  const d = data.data;
  const mcChange = d.market_cap_change_percentage_24h_usd;
  const btcDom = d.market_cap_percentage?.btc;
  const ethDom = d.market_cap_percentage?.eth;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4" data-testid="market-stats">
      <StatCard
        testId="stat-total-marketcap"
        label="Market Cap"
        value={formatCompact(d.total_market_cap?.usd)}
        sub={formatPercent(mcChange)}
        subColor={changeColor(mcChange)}
        icon={DollarSign}
      />
      <StatCard
        testId="stat-24h-change"
        label="24h Change"
        value={formatPercent(mcChange)}
        sub={mcChange >= 0 ? 'Trending up' : 'Trending down'}
        subColor={changeColor(mcChange)}
        icon={mcChange >= 0 ? TrendingUp : TrendingDown}
      />
      <StatCard
        testId="stat-total-volume"
        label="24h Volume"
        value={formatCompact(d.total_volume?.usd)}
        icon={BarChart3}
      />
      <StatCard
        testId="stat-btc-dominance"
        label="BTC Dominance"
        value={`${btcDom?.toFixed(1)}%`}
        sub={`ETH ${ethDom?.toFixed(1)}%`}
        subColor="text-muted-foreground"
        icon={Bitcoin}
      />
      <StatCard
        testId="stat-active-cryptos"
        label="Active Coins"
        value={formatNumber(d.active_cryptocurrencies)}
        icon={Coins}
      />
      <StatCard
        testId="stat-markets"
        label="Markets"
        value={formatNumber(d.markets)}
        icon={BarChart3}
      />
    </div>
  );
};
