import * as React from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

const formatMarketCap = (num) => {
  if (num >= 1e12) return `${(num / 1e12).toFixed(2)}T`;
  if (num >= 1e9) return `${(num / 1e9).toFixed(2)}B`;
  if (num >= 1e6) return `${(num / 1e6).toFixed(2)}M`;
  return num.toString();
};

const formatPrice = (price) =>
  new Intl.NumberFormat('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: price < 1 ? 6 : 2,
  }).format(price);

const SparkLineChart = ({ data, width = 320, height = 80, strokeWidth = 2, className }) => {
  if (!data || data.length < 2) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min === 0 ? 1 : max - min;
  const points = data
    .map((d, i) => {
      const x = (i / (data.length - 1)) * width;
      const y = height - ((d - min) / range) * (height - strokeWidth * 2) + strokeWidth;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <svg
      width="100%"
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      preserveAspectRatio="none"
      className={cn('text-primary', className)}
      aria-label="Sparkline chart showing market trend"
    >
      <defs>
        <linearGradient id="sparkline-gradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity="0.25" />
          <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity="0" />
        </linearGradient>
      </defs>
      <motion.path
        d={`M${points}`}
        fill="none"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.5, ease: 'easeInOut' }}
      />
      <motion.path
        d={`M${points} L${width},${height} L0,${height} Z`}
        fill="url(#sparkline-gradient)"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.5, delay: 0.2, ease: 'easeInOut' }}
      />
    </svg>
  );
};

export const CryptoStatsCard = React.forwardRef(
  (
    {
      marketCapUSD,
      marketCapChange,
      chartData,
      dominanceData,
      coinData,
      currencySymbol = 'USD',
      className,
      onCoinClick,
      ...props
    },
    ref
  ) => {
    return (
      <div
        ref={ref}
        className={cn(
          'w-full rounded-sm border border-border/60 bg-card text-card-foreground p-6 space-y-6',
          className
        )}
        data-testid="crypto-stats-card"
        {...props}
      >
        <div className="space-y-2">
          <h3 className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Crypto market cap
          </h3>
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-bold mono" data-testid="stats-card-marketcap">
              {formatMarketCap(marketCapUSD)}
            </span>
            <span className="text-lg font-medium text-muted-foreground">{currencySymbol}</span>
          </div>
          <div
            className={cn(
              'text-sm font-semibold mono',
              marketCapChange >= 0 ? 'text-gain' : 'text-loss'
            )}
          >
            {marketCapChange >= 0 ? '+' : ''}
            {marketCapChange?.toFixed(2)}%
          </div>
        </div>

        <div className="flex justify-center -mx-6 my-4">
          <SparkLineChart data={chartData} />
        </div>

        <div className="space-y-3">
          <h3 className="text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Market dominance
          </h3>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
            {dominanceData.map((item) => (
              <div key={item.name} className="flex items-center gap-2">
                <span className={cn('h-2 w-2 rounded-full', item.color)} />
                <span className="text-muted-foreground">{item.name}</span>
                <span className="font-semibold text-card-foreground mono">
                  {item.percentage.toFixed(2)}%
                </span>
              </div>
            ))}
          </div>
          <div className="flex h-2 w-full rounded-full overflow-hidden">
            {dominanceData.map((item) => (
              <div key={item.name} className={cn('h-full', item.color)} style={{ width: `${item.percentage}%` }} />
            ))}
          </div>
        </div>

        <div className="space-y-3 pt-4 border-t border-border/60">
          {coinData.map((coin) => (
            <button
              key={coin.symbol}
              onClick={() => onCoinClick && onCoinClick(coin)}
              className="w-full flex items-center justify-between text-left hover:bg-secondary/60 -mx-2 px-2 py-1.5 rounded-sm transition-colors"
              data-testid={`stats-card-coin-${coin.symbol}`}
            >
              <div className="flex items-center gap-3">
                <img src={coin.iconUrl} alt={`${coin.name} icon`} className="h-8 w-8 rounded-full" />
                <div>
                  <p className="font-semibold text-sm">{coin.name}</p>
                  <p className="text-xs text-muted-foreground uppercase">{coin.symbol}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-sm mono">${formatPrice(coin.price)}</p>
                <p className={cn('text-xs font-medium mono', coin.change >= 0 ? 'text-gain' : 'text-loss')}>
                  {coin.change >= 0 ? '+' : ''}
                  {coin.change.toFixed(2)}%
                </p>
              </div>
            </button>
          ))}
        </div>
      </div>
    );
  }
);
CryptoStatsCard.displayName = 'CryptoStatsCard';
