import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowUpDown, ArrowUp, ArrowDown, Search } from 'lucide-react';
import { MiniSparkline } from '@/components/MiniSparkline';
import { TableRowSkeleton, EmptyState } from '@/components/states';
import { formatCurrency, formatCompact, formatPercent, changeColor, formatSupply } from '@/lib/format';
import { cn } from '@/lib/utils';

const columns = [
  { key: 'market_cap_rank', label: '#', sortable: true, align: 'left', className: 'w-12' },
  { key: 'name', label: 'Coin', sortable: true, align: 'left' },
  { key: 'current_price', label: 'Price', sortable: true, align: 'right' },
  { key: 'price_change_percentage_1h_in_currency', label: '1h', sortable: true, align: 'right' },
  { key: 'price_change_percentage_24h_in_currency', label: '24h', sortable: true, align: 'right' },
  { key: 'price_change_percentage_7d_in_currency', label: '7d', sortable: true, align: 'right' },
  { key: 'market_cap', label: 'Market Cap', sortable: true, align: 'right' },
  { key: 'total_volume', label: '24h Volume', sortable: true, align: 'right' },
  { key: 'circulating_supply', label: 'Circulating Supply', sortable: true, align: 'right' },
  { key: 'sparkline', label: 'Last 7d', sortable: false, align: 'right' },
];

export const CoinTable = ({ coins = [], loading, showSearch = true }) => {
  const navigate = useNavigate();
  const [sortKey, setSortKey] = useState('market_cap_rank');
  const [sortDir, setSortDir] = useState('asc');
  const [filter, setFilter] = useState('');

  const toggleSort = (key) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'market_cap_rank' || key === 'name' ? 'asc' : 'desc');
    }
  };

  const processed = useMemo(() => {
    let list = [...coins];
    if (filter.trim()) {
      const q = filter.trim().toLowerCase();
      list = list.filter(
        (c) => c.name.toLowerCase().includes(q) || c.symbol.toLowerCase().includes(q)
      );
    }
    list.sort((a, b) => {
      let av = a[sortKey];
      let bv = b[sortKey];
      if (sortKey === 'name') {
        av = a.name.toLowerCase();
        bv = b.name.toLowerCase();
      }
      if (av === null || av === undefined) return 1;
      if (bv === null || bv === undefined) return -1;
      if (av < bv) return sortDir === 'asc' ? -1 : 1;
      if (av > bv) return sortDir === 'asc' ? 1 : -1;
      return 0;
    });
    return list;
  }, [coins, filter, sortKey, sortDir]);

  const SortIcon = ({ colKey }) => {
    if (sortKey !== colKey) return <ArrowUpDown className="h-3 w-3 opacity-40" />;
    return sortDir === 'asc' ? <ArrowUp className="h-3 w-3 text-primary" /> : <ArrowDown className="h-3 w-3 text-primary" />;
  };

  return (
    <div className="space-y-4" data-testid="coin-table">
      {showSearch && (
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            data-testid="coin-table-filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Filter loaded coins..."
            className="w-full bg-card border border-border/60 rounded-sm pl-9 pr-3 py-2 text-sm outline-none focus:border-primary/70 focus:ring-1 focus:ring-primary/40"
          />
        </div>
      )}

      <div className="border border-border/60 rounded-sm bg-card overflow-x-auto">
        <table className="w-full text-sm min-w-[900px]">
          <thead>
            <tr className="border-b border-border/60 text-muted-foreground">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={cn(
                    'px-4 py-3 font-medium text-xs uppercase tracking-wider whitespace-nowrap',
                    col.align === 'right' ? 'text-right' : 'text-left',
                    col.sortable && 'cursor-pointer select-none hover:text-foreground',
                    col.className
                  )}
                  onClick={() => col.sortable && toggleSort(col.key)}
                  data-testid={`sort-${col.key}`}
                >
                  <span className={cn('inline-flex items-center gap-1', col.align === 'right' && 'flex-row-reverse')}>
                    {col.label}
                    {col.sortable && <SortIcon colKey={col.key} />}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              Array.from({ length: 10 }).map((_, i) => <TableRowSkeleton key={i} cols={columns.length} />)
            ) : processed.length === 0 ? (
              <tr>
                <td colSpan={columns.length}>
                  <EmptyState label="NO_COINS_MATCH" />
                </td>
              </tr>
            ) : (
              processed.map((coin) => {
                const c1h = coin.price_change_percentage_1h_in_currency;
                const c24h = coin.price_change_percentage_24h_in_currency;
                const c7d = coin.price_change_percentage_7d_in_currency;
                return (
                  <tr
                    key={coin.id}
                    onClick={() => navigate(`/coin/${coin.id}`)}
                    className="border-b border-border/40 last:border-0 hover:bg-secondary/50 cursor-pointer transition-colors"
                    data-testid={`coin-row-${coin.id}`}
                  >
                    <td className="px-4 py-3 text-muted-foreground mono">{coin.market_cap_rank ?? '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img src={coin.image} alt={coin.name} className="h-7 w-7 rounded-full" />
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="font-medium truncate">{coin.name}</span>
                          <span className="text-xs text-muted-foreground uppercase mono">{coin.symbol}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right mono font-medium">{formatCurrency(coin.current_price)}</td>
                    <td className={cn('px-4 py-3 text-right mono', changeColor(c1h))}>{formatPercent(c1h)}</td>
                    <td className={cn('px-4 py-3 text-right mono', changeColor(c24h))}>{formatPercent(c24h)}</td>
                    <td className={cn('px-4 py-3 text-right mono', changeColor(c7d))}>{formatPercent(c7d)}</td>
                    <td className="px-4 py-3 text-right mono">{formatCompact(coin.market_cap)}</td>
                    <td className="px-4 py-3 text-right mono">{formatCompact(coin.total_volume)}</td>
                    <td className="px-4 py-3 text-right mono text-muted-foreground whitespace-nowrap">
                      {formatSupply(coin.circulating_supply, coin.symbol)}
                    </td>
                    <td className="px-4 py-3 w-32">
                      <div className="w-28 ml-auto">
                        <MiniSparkline data={coin.sparkline_in_7d?.price} positive={(c7d ?? 0) >= 0} />
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
