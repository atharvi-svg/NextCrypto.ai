import { formatCurrency, formatCompact } from '@/lib/format';
import { EmptyState } from '@/components/states';
import { ExternalLink } from 'lucide-react';
import { cn } from '@/lib/utils';

const spreadColor = (s) => {
  if (s === null || s === undefined) return 'text-muted-foreground';
  return s < 0.5 ? 'text-gain' : s < 2 ? 'text-primary' : 'text-loss';
};

export const ExchangeMarkets = ({ tickers = [] }) => {
  if (!tickers || tickers.length === 0) {
    return <EmptyState label="NO_EXCHANGE_DATA" />;
  }
  const rows = tickers.slice(0, 25);
  return (
    <div className="border border-border/60 rounded-sm bg-card overflow-x-auto" data-testid="exchange-markets">
      <table className="w-full text-sm min-w-[720px]">
        <thead>
          <tr className="border-b border-border/60 text-muted-foreground text-xs uppercase tracking-wider">
            <th className="px-4 py-3 text-left">Exchange</th>
            <th className="px-4 py-3 text-left">Pair</th>
            <th className="px-4 py-3 text-right">Price</th>
            <th className="px-4 py-3 text-right">Volume (24h)</th>
            <th className="px-4 py-3 text-right">Vol %</th>
            <th className="px-4 py-3 text-right">Spread</th>
            <th className="px-4 py-3 text-right">Trade</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((t, i) => {
            const volPct = t.volume && rows[0].converted_volume?.usd
              ? (t.converted_volume?.usd / rows.reduce((s, r) => s + (r.converted_volume?.usd || 0), 0)) * 100
              : null;
            return (
              <tr key={`${t.market?.identifier}-${i}`} className="border-b border-border/40 last:border-0 hover:bg-secondary/40 transition-colors" data-testid={`ticker-row-${i}`}>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    {t.market?.logo && <img src={t.market.logo} alt="" className="h-5 w-5 rounded-full" />}
                    <span className="font-medium">{t.market?.name}</span>
                  </div>
                </td>
                <td className="px-4 py-3 mono uppercase">{t.base?.length > 10 ? `${t.base.slice(0, 6)}…` : t.base}/{t.target}</td>
                <td className="px-4 py-3 text-right mono">{formatCurrency(t.converted_last?.usd)}</td>
                <td className="px-4 py-3 text-right mono">{formatCompact(t.converted_volume?.usd)}</td>
                <td className="px-4 py-3 text-right mono text-muted-foreground">{volPct !== null ? `${volPct.toFixed(2)}%` : '—'}</td>
                <td className={cn('px-4 py-3 text-right mono', spreadColor(t.bid_ask_spread_percentage))}>
                  {t.bid_ask_spread_percentage !== null && t.bid_ask_spread_percentage !== undefined ? `${t.bid_ask_spread_percentage.toFixed(2)}%` : '—'}
                </td>
                <td className="px-4 py-3 text-right">
                  {t.trade_url ? (
                    <a href={t.trade_url} target="_blank" rel="noopener noreferrer" className="inline-flex text-muted-foreground hover:text-primary" onClick={(e) => e.stopPropagation()}>
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  ) : '—'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};
