import { useParams, useNavigate, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Globe, ExternalLink, Twitter, Github, MessageCircle } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { PriceChart } from '@/components/PriceChart';
import { CoinStats } from '@/components/CoinStats';
import { ExchangeMarkets } from '@/components/ExchangeMarkets';
import { ErrorState, CardSkeleton } from '@/components/states';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { getCoin } from '@/api/crypto';
import { formatCurrency, formatPercent, changeColor } from '@/lib/format';
import { useSEO } from '@/hooks/useDebounce';
import { cn } from '@/lib/utils';
import { useState } from 'react';

const LinkChip = ({ href, icon: Icon, label, testId }) => {
  if (!href) return null;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-testid={testId}
      className="inline-flex items-center gap-2 px-3 py-1.5 text-xs bg-secondary hover:bg-accent rounded-sm border border-border/60 transition-colors mono"
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
      <ExternalLink className="h-3 w-3 opacity-60" />
    </a>
  );
};

export default function CoinDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [showFullDesc, setShowFullDesc] = useState(false);

  const coinQ = useQuery({ queryKey: ['coin', id], queryFn: () => getCoin(id), refetchInterval: 60000 });
  const coin = coinQ.data;

  useSEO(
    coin ? `${coin.name} (${coin.symbol?.toUpperCase()}) Price & Market Data | NextCrypto.ai` : 'Coin Details | NextCrypto.ai',
    coin ? `Live ${coin.name} price, market cap, charts, historical data and exchange listings.` : 'Cryptocurrency details and analytics.'
  );

  if (coinQ.isError) {
    return (
      <Layout>
        <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6" data-testid="back-button">
          <ArrowLeft className="h-4 w-4" /> Back
        </button>
        <ErrorState message={coinQ.error?.response?.data?.detail || 'Coin not found or unavailable'} onRetry={() => coinQ.refetch()} />
      </Layout>
    );
  }

  if (coinQ.isLoading || !coin) {
    return (
      <Layout>
        <Skeleton className="h-8 w-40 bg-secondary mb-6" />
        <Skeleton className="h-20 w-full bg-secondary mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2"><Skeleton className="h-[400px] w-full bg-secondary" /></div>
          <CardSkeleton className="h-[400px]" />
        </div>
      </Layout>
    );
  }

  const md = coin.market_data;
  const price = md.current_price?.usd;
  const change24h = md.price_change_percentage_24h;
  const desc = coin.description?.en?.replace(/<[^>]*>/g, '') || '';
  const homepage = coin.links?.homepage?.find((l) => l);
  const explorer = coin.links?.blockchain_site?.find((l) => l);
  const twitter = coin.links?.twitter_screen_name ? `https://twitter.com/${coin.links.twitter_screen_name}` : null;
  const github = coin.links?.repos_url?.github?.find((l) => l);
  const reddit = coin.links?.subreddit_url;

  return (
    <Layout>
      <button onClick={() => navigate(-1)} className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6" data-testid="back-button">
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-6 mb-8 border-b border-border/60 pb-8" data-testid="coin-header">
        <div className="flex items-center gap-4">
          <img src={coin.image?.large} alt={coin.name} className="h-14 w-14 rounded-full" data-testid="coin-logo" />
          <div>
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="display text-3xl sm:text-4xl font-bold tracking-tight" data-testid="coin-name">{coin.name}</h1>
              <span className="text-lg text-muted-foreground uppercase mono" data-testid="coin-symbol">{coin.symbol}</span>
              {coin.market_cap_rank && <Badge variant="secondary" className="rounded-sm mono" data-testid="coin-rank-badge">Rank #{coin.market_cap_rank}</Badge>}
            </div>
          </div>
        </div>
        <div className="text-left sm:text-right">
          <div className="text-3xl sm:text-4xl font-bold mono" data-testid="coin-price">{formatCurrency(price)}</div>
          <div className={cn('text-lg mono font-medium mt-1', changeColor(change24h))} data-testid="coin-change">
            {formatPercent(change24h)} <span className="text-sm text-muted-foreground">24h</span>
          </div>
        </div>
      </div>

      {/* Chart + stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2">
          <PriceChart coinId={id} />
        </div>
        <div className="lg:col-span-1">
          <CoinStats coin={coin} />
        </div>
      </div>

      {/* Info + links */}
      <section className="mb-8 border border-border/60 rounded-sm bg-card p-4 sm:p-6" data-testid="coin-info">
        <h2 className="display text-xl font-bold tracking-tight mb-4">About {coin.name}</h2>
        <div className="flex flex-wrap gap-2 mb-5">
          <LinkChip href={homepage} icon={Globe} label="Website" testId="link-website" />
          <LinkChip href={explorer} icon={ExternalLink} label="Explorer" testId="link-explorer" />
          <LinkChip href={twitter} icon={Twitter} label="Twitter" testId="link-twitter" />
          <LinkChip href={github} icon={Github} label="GitHub" testId="link-github" />
          <LinkChip href={reddit} icon={MessageCircle} label="Reddit" testId="link-reddit" />
        </div>
        {desc ? (
          <div>
            <p className={cn('text-sm text-muted-foreground leading-relaxed', !showFullDesc && 'line-clamp-4')} data-testid="coin-description">
              {desc}
            </p>
            {desc.length > 300 && (
              <button onClick={() => setShowFullDesc((v) => !v)} className="mt-2 text-sm text-primary hover:underline mono" data-testid="toggle-description">
                {showFullDesc ? 'show less' : 'read more'}
              </button>
            )}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground mono">[ NO_DESCRIPTION_AVAILABLE ]</p>
        )}
      </section>

      {/* Exchanges */}
      <section className="space-y-4">
        <h2 className="display text-xl font-bold tracking-tight">Markets & Exchanges</h2>
        <ExchangeMarkets tickers={coin.tickers || []} />
      </section>
    </Layout>
  );
}
