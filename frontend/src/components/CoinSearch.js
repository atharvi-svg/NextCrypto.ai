import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Loader2, X } from 'lucide-react';
import { searchCoins } from '@/api/crypto';
import { useDebounce } from '@/hooks/useDebounce';
import { cn } from '@/lib/utils';

export const CoinSearch = ({ variant = 'compact', autoFocus = false }) => {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const debounced = useDebounce(query, 350);
  const navigate = useNavigate();
  const containerRef = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  useEffect(() => {
    let active = true;
    if (!debounced || debounced.trim().length < 1) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    searchCoins(debounced.trim())
      .then((data) => {
        if (!active) return;
        setResults((data.coins || []).slice(0, 8));
        setOpen(true);
      })
      .catch(() => active && setResults([]))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [debounced]);

  const goToCoin = (id) => {
    setOpen(false);
    setQuery('');
    setResults([]);
    navigate(`/coin/${id}`);
  };

  return (
    <div ref={containerRef} className={cn('relative', variant === 'full' ? 'w-full' : 'w-full max-w-md')}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <input
          data-testid="coin-search-input"
          autoFocus={autoFocus}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          placeholder="Search coins by name or symbol..."
          className="w-full bg-card border border-border/60 rounded-sm pl-9 pr-9 py-2.5 text-sm outline-none focus:border-primary/70 focus:ring-1 focus:ring-primary/40 transition-colors placeholder:text-muted-foreground"
        />
        {loading && <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-primary animate-spin" />}
        {!loading && query && (
          <button
            data-testid="coin-search-clear"
            onClick={() => { setQuery(''); setResults([]); setOpen(false); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {open && (results.length > 0 || (!loading && debounced)) && (
        <div
          className="absolute z-50 mt-2 w-full bg-popover border border-border/60 rounded-sm shadow-xl max-h-96 overflow-y-auto"
          data-testid="coin-search-results"
        >
          {results.length === 0 && !loading ? (
            <div className="px-4 py-6 text-center text-sm text-muted-foreground mono">[ NO_RESULTS ]</div>
          ) : (
            results.map((coin) => (
              <button
                key={coin.id}
                onClick={() => goToCoin(coin.id)}
                className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-secondary text-left transition-colors border-b border-border/30 last:border-0"
                data-testid={`search-result-${coin.id}`}
              >
                <img src={coin.thumb} alt={coin.name} className="h-6 w-6 rounded-full" />
                <span className="font-medium text-sm">{coin.name}</span>
                <span className="text-xs text-muted-foreground uppercase mono">{coin.symbol}</span>
                {coin.market_cap_rank && (
                  <span className="ml-auto text-xs text-muted-foreground mono">#{coin.market_cap_rank}</span>
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
};
