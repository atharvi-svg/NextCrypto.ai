import { useState, useEffect, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { getCoinChart } from '@/api/crypto';
import { formatCurrency } from '@/lib/format';
import { ErrorState } from '@/components/states';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

const RANGES = [
  { label: '24H', days: '1' },
  { label: '7D', days: '7' },
  { label: '30D', days: '30' },
  { label: '90D', days: '90' },
  { label: '1Y', days: '365' },
];

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload || !payload.length) return null;
  const p = payload[0].payload;
  return (
    <div className="bg-popover border border-border/60 rounded-sm px-3 py-2 shadow-xl">
      <p className="text-xs text-muted-foreground mono">{p.label}</p>
      <p className="text-sm font-semibold mono text-primary">{formatCurrency(p.price)}</p>
    </div>
  );
};

export const PriceChart = ({ coinId }) => {
  const [days, setDays] = useState('7');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = () => {
    setLoading(true);
    setError(null);
    getCoinChart(coinId, days)
      .then((res) => setData(res.prices || []))
      .catch((e) => setError(e?.response?.data?.detail || 'Failed to load chart data'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coinId, days]);

  const chartData = useMemo(() => {
    if (!data) return [];
    return data.map(([ts, price]) => {
      const dt = new Date(ts);
      const label =
        days === '1'
          ? dt.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
          : dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: days === 'max' || days === '365' ? '2-digit' : undefined });
      return { ts, price, label };
    });
  }, [data, days]);

  const positive = chartData.length > 1 && chartData[chartData.length - 1].price >= chartData[0].price;
  const color = positive ? 'hsl(var(--gain))' : 'hsl(var(--loss))';

  return (
    <div className="border border-border/60 rounded-sm bg-card p-4 sm:p-6 space-y-4" data-testid="price-chart">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-sm font-semibold uppercase tracking-wider">Price Chart</h3>
        <div className="flex flex-wrap gap-1">
          {RANGES.map((r) => (
            <button
              key={r.days}
              onClick={() => setDays(r.days)}
              data-testid={`chart-range-${r.label}`}
              className={cn(
                'px-3 py-1.5 text-xs font-medium rounded-sm mono transition-colors',
                days === r.days ? 'bg-primary text-primary-foreground' : 'bg-secondary text-muted-foreground hover:text-foreground'
              )}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <Skeleton className="h-[340px] w-full bg-secondary" />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <ResponsiveContainer width="100%" height={340}>
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity={0.3} />
                <stop offset="100%" stopColor={color} stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.3} vertical={false} />
            <XAxis dataKey="label" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11, fontFamily: 'JetBrains Mono' }} minTickGap={40} axisLine={false} tickLine={false} />
            <YAxis
              domain={['auto', 'auto']}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 11, fontFamily: 'JetBrains Mono' }}
              tickFormatter={(v) => (v >= 1000 ? `$${(v / 1000).toFixed(1)}k` : `$${v.toPrecision(3)}`)}
              width={60}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area type="monotone" dataKey="price" stroke={color} strokeWidth={2} fill="url(#priceGradient)" dot={false} activeDot={{ r: 4 }} />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};
