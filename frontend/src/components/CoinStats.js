import { formatCurrency, formatCompact, formatSupply } from '@/lib/format';

const Stat = ({ label, value, testId }) => (
  <div className="flex items-center justify-between py-3 border-b border-border/40 last:border-0" data-testid={testId}>
    <span className="text-sm text-muted-foreground">{label}</span>
    <span className="text-sm font-medium mono">{value}</span>
  </div>
);

export const CoinStats = ({ coin }) => {
  const md = coin.market_data;
  const symbol = coin.symbol;
  return (
    <div className="border border-border/60 rounded-sm bg-card p-4 sm:p-6" data-testid="coin-stats">
      <h3 className="text-sm font-semibold uppercase tracking-wider mb-2">Market Statistics</h3>
      <Stat testId="stat-rank" label="Market Rank" value={coin.market_cap_rank ? `#${coin.market_cap_rank}` : '—'} />
      <Stat testId="stat-marketcap" label="Market Cap" value={formatCompact(md.market_cap?.usd)} />
      <Stat testId="stat-fdv" label="Fully Diluted Valuation" value={formatCompact(md.fully_diluted_valuation?.usd)} />
      <Stat testId="stat-volume" label="24h Trading Volume" value={formatCompact(md.total_volume?.usd)} />
      <Stat testId="stat-circulating" label="Circulating Supply" value={formatSupply(md.circulating_supply, symbol)} />
      <Stat testId="stat-total-supply" label="Total Supply" value={md.total_supply ? formatSupply(md.total_supply, symbol) : '∞'} />
      <Stat testId="stat-max-supply" label="Max Supply" value={md.max_supply ? formatSupply(md.max_supply, symbol) : '∞'} />
      <Stat testId="stat-ath" label="All-Time High" value={formatCurrency(md.ath?.usd)} />
      <Stat testId="stat-atl" label="All-Time Low" value={formatCurrency(md.atl?.usd)} />
    </div>
  );
};
