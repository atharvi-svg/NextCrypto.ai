// Number & currency formatting helpers for NextCrypto.ai

export const formatCurrency = (num, maxDigits) => {
  if (num === null || num === undefined || isNaN(num)) return '—';
  let digits = maxDigits;
  if (digits === undefined) {
    if (num >= 1) digits = 2;
    else if (num >= 0.01) digits = 4;
    else digits = 8;
  }
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: num >= 1 ? 2 : 0,
    maximumFractionDigits: digits,
  }).format(num);
};

export const formatCompact = (num) => {
  if (num === null || num === undefined || isNaN(num)) return '—';
  const abs = Math.abs(num);
  if (abs >= 1e12) return `$${(num / 1e12).toFixed(2)}T`;
  if (abs >= 1e9) return `$${(num / 1e9).toFixed(2)}B`;
  if (abs >= 1e6) return `$${(num / 1e6).toFixed(2)}M`;
  if (abs >= 1e3) return `$${(num / 1e3).toFixed(2)}K`;
  return `$${num.toFixed(2)}`;
};

export const formatNumber = (num) => {
  if (num === null || num === undefined || isNaN(num)) return '—';
  return new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(num);
};

export const formatSupply = (num, symbol) => {
  if (num === null || num === undefined || isNaN(num)) return '—';
  const s = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 }).format(num);
  return symbol ? `${s} ${symbol.toUpperCase()}` : s;
};

export const formatPercent = (num) => {
  if (num === null || num === undefined || isNaN(num)) return '—';
  return `${num >= 0 ? '+' : ''}${num.toFixed(2)}%`;
};

export const changeColor = (num) => {
  if (num === null || num === undefined || isNaN(num)) return 'text-muted-foreground';
  return num >= 0 ? 'text-gain' : 'text-loss';
};

export const timeAgo = (date) => {
  if (!date) return '';
  const seconds = Math.floor((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 5) return 'just now';
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ago`;
};
