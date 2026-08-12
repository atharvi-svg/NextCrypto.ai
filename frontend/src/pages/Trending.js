import { useQuery } from '@tanstack/react-query';
import { Layout, LastUpdated } from '@/components/Layout';
import { TrendingCoins } from '@/components/TrendingCoins';
import { GainersLosers } from '@/components/GainersLosers';
import { CoinTable } from '@/components/CoinTable';
import { ErrorState } from '@/components/states';
import { getTrending, getMarkets } from '@/api/crypto';
import { useSEO } from '@/hooks/useDebounce';

export default function Trending() {
  useSEO('Trending Crypto — Hot Coins & Movers | NextCrypto.ai', 'Discover trending cryptocurrencies, popular coins and the biggest 24h gainers and losers.');

  const trendingQ = useQuery({ queryKey: ['trending'], queryFn: getTrending, refetchInterval: 120000 });
  const topQ = useQuery({ queryKey: ['markets', 'top100'], queryFn: () => getMarkets({ per_page: 100, page: 1 }), refetchInterval: 90000 });

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="display text-3xl sm:text-4xl font-bold tracking-tight">Trending</h1>
          <p className="text-muted-foreground mt-1 text-sm">The most searched and fastest moving coins right now.</p>
        </div>
        <LastUpdated timestamp={trendingQ.dataUpdatedAt} onRefresh={() => trendingQ.refetch()} />
      </div>

      <section className="mb-10 space-y-4">
        <h2 className="display text-xl font-bold tracking-tight">🔥 Trending Coins</h2>
        {trendingQ.isError ? (
          <ErrorState message="Failed to load trending coins" onRetry={() => trendingQ.refetch()} />
        ) : (
          <TrendingCoins data={trendingQ.data} loading={trendingQ.isLoading} />
        )}
      </section>

      <section className="mb-10 space-y-4">
        <h2 className="display text-xl font-bold tracking-tight">Biggest Movers</h2>
        {topQ.isError ? (
          <ErrorState message="Failed to load movers" onRetry={() => topQ.refetch()} />
        ) : (
          <GainersLosers coins={topQ.data || []} loading={topQ.isLoading} />
        )}
      </section>

      <section className="space-y-4">
        <h2 className="display text-xl font-bold tracking-tight">Popular Cryptocurrencies</h2>
        {topQ.isError ? (
          <ErrorState message="Failed to load popular coins" onRetry={() => topQ.refetch()} />
        ) : (
          <CoinTable coins={(topQ.data || []).slice(0, 20)} loading={topQ.isLoading} showSearch={false} />
        )}
      </section>
    </Layout>
  );
}
