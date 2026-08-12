import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowRight } from 'lucide-react';
import { Layout, LastUpdated } from '@/components/Layout';
import { TextRoll } from '@/components/ui/text-roll';
import { CryptoStatsCard } from '@/components/ui/stats-card-2';
import { MarketStats } from '@/components/MarketStats';
import { TrendingCoins } from '@/components/TrendingCoins';
import { CoinTable } from '@/components/CoinTable';
import { ErrorState } from '@/components/states';
import { Button } from '@/components/ui/button';
import { getGlobal, getTrending, getMarkets } from '@/api/crypto';
import { useSEO } from '@/hooks/useDebounce';

export default function Home() {
  const navigate = useNavigate();
  useSEO('NextCrypto.ai — Real-Time Crypto Market Intelligence', 'Live cryptocurrency market data, trending coins, charts and exchange analytics powered by CoinGecko.');

  const globalQ = useQuery({ queryKey: ['global'], queryFn: getGlobal, refetchInterval: 60000 });
  const trendingQ = useQuery({ queryKey: ['trending'], queryFn: getTrending, refetchInterval: 120000 });
  const marketsQ = useQuery({ queryKey: ['markets', 'home'], queryFn: () => getMarkets({ per_page: 10, page: 1 }), refetchInterval: 60000 });

  const gd = globalQ.data?.data;
  const topCoins = marketsQ.data || [];
  const btc = topCoins.find((c) => c.symbol === 'btc');

  const dominanceData = gd
    ? [
        { name: 'BTC', percentage: gd.market_cap_percentage?.btc || 0, color: 'bg-primary' },
        { name: 'ETH', percentage: gd.market_cap_percentage?.eth || 0, color: 'bg-chart-3' },
        {
          name: 'Others',
          percentage: Math.max(0, 100 - (gd.market_cap_percentage?.btc || 0) - (gd.market_cap_percentage?.eth || 0)),
          color: 'bg-muted-foreground',
        },
      ]
    : [];

  const statsCardCoins = topCoins.slice(0, 2).map((c) => ({
    iconUrl: c.image,
    name: c.name,
    symbol: c.symbol.toUpperCase() + 'USD',
    price: c.current_price,
    change: c.price_change_percentage_24h_in_currency ?? 0,
    id: c.id,
  }));

  return (
    <Layout>
      {/* Hero */}
      <section className="relative mb-10 border border-border/60 rounded-sm overflow-hidden">
        <div className="absolute inset-0 grid-texture opacity-40" />
        <div className="relative p-6 md:p-12">
          <p className="text-xs uppercase tracking-[0.3em] text-primary mono mb-4">// Market Intelligence Terminal</p>
          <h1 className="display font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-[1.05] max-w-3xl">
            <TextRoll>Track the crypto</TextRoll>
            <br />
            <span className="text-primary"><TextRoll>market in real time</TextRoll></span>
          </h1>
          <p className="mt-6 text-muted-foreground max-w-xl text-base sm:text-lg">
            Global market cap, trending coins, deep coin analytics, historical charts and live exchange data — all powered by CoinGecko.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button onClick={() => navigate('/markets')} className="rounded-sm gap-2 bg-primary text-primary-foreground hover:bg-primary/90" data-testid="hero-markets-btn">
              Explore Markets <ArrowRight className="h-4 w-4" />
            </Button>
            <Button onClick={() => navigate('/trending')} variant="outline" className="rounded-sm" data-testid="hero-trending-btn">
              View Trending
            </Button>
          </div>
        </div>
      </section>

      {/* Global stats */}
      <section className="mb-10 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="display text-xl font-bold tracking-tight">Global Market</h2>
          <LastUpdated timestamp={globalQ.dataUpdatedAt} onRefresh={() => globalQ.refetch()} />
        </div>
        {globalQ.isError ? (
          <ErrorState message="Failed to load global market data" onRetry={() => globalQ.refetch()} />
        ) : (
          <MarketStats data={globalQ.data} loading={globalQ.isLoading} />
        )}
      </section>

      {/* Snapshot + trending */}
      <section className="mb-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          {gd && btc && statsCardCoins.length > 0 && (
            <CryptoStatsCard
              marketCapUSD={gd.total_market_cap?.usd}
              marketCapChange={gd.market_cap_change_percentage_24h_usd}
              chartData={btc.sparkline_in_7d?.price || []}
              dominanceData={dominanceData}
              coinData={statsCardCoins}
              onCoinClick={(c) => navigate(`/coin/${c.id}`)}
            />
          )}
        </div>
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="display text-xl font-bold tracking-tight">Trending Now</h2>
            <button onClick={() => navigate('/trending')} className="text-sm text-primary hover:underline mono" data-testid="see-all-trending">
              see all →
            </button>
          </div>
          <TrendingCoins data={trendingQ.data} loading={trendingQ.isLoading} />
        </div>
      </section>

      {/* Top coins */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="display text-xl font-bold tracking-tight">Top Cryptocurrencies</h2>
          <button onClick={() => navigate('/coins')} className="text-sm text-primary hover:underline mono" data-testid="see-all-coins">
            view all coins →
          </button>
        </div>
        {marketsQ.isError ? (
          <ErrorState message="Failed to load coins" onRetry={() => marketsQ.refetch()} />
        ) : (
          <CoinTable coins={topCoins} loading={marketsQ.isLoading} showSearch={false} />
        )}
      </section>
    </Layout>
  );
}
