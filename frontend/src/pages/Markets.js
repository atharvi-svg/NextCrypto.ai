import { useQuery } from '@tanstack/react-query';
import { Layout, LastUpdated } from '@/components/Layout';
import { MarketStats } from '@/components/MarketStats';
import { GainersLosers } from '@/components/GainersLosers';
import { CoinTable } from '@/components/CoinTable';
import { Pagination } from '@/components/Pagination';
import { ErrorState } from '@/components/states';
import { getGlobal, getMarkets } from '@/api/crypto';
import { useSEO } from '@/hooks/useDebounce';
import { useState } from 'react';

export default function Markets() {
  useSEO('Markets — Rankings, Volume & Dominance | NextCrypto.ai', 'Cryptocurrency market rankings, biggest gainers and losers, market cap and trading volume data.');
  const [page, setPage] = useState(1);

  const globalQ = useQuery({ queryKey: ['global'], queryFn: getGlobal, refetchInterval: 60000 });
  const marketsQ = useQuery({ queryKey: ['markets', 'page', page], queryFn: () => getMarkets({ per_page: 100, page }), refetchInterval: 60000, keepPreviousData: true });
  const topQ = useQuery({ queryKey: ['markets', 'top100'], queryFn: () => getMarkets({ per_page: 100, page: 1 }), refetchInterval: 90000 });

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="display text-3xl sm:text-4xl font-bold tracking-tight">Markets</h1>
          <p className="text-muted-foreground mt-1 text-sm">Global statistics, rankings and market movers.</p>
        </div>
        <LastUpdated timestamp={marketsQ.dataUpdatedAt} onRefresh={() => marketsQ.refetch()} />
      </div>

      <section className="mb-10">
        {globalQ.isError ? (
          <ErrorState message="Failed to load global data" onRetry={() => globalQ.refetch()} />
        ) : (
          <MarketStats data={globalQ.data} loading={globalQ.isLoading} />
        )}
      </section>

      <section className="mb-10 space-y-4">
        <h2 className="display text-xl font-bold tracking-tight">Market Movers (Top 100)</h2>
        {topQ.isError ? (
          <ErrorState message="Failed to load movers" onRetry={() => topQ.refetch()} />
        ) : (
          <GainersLosers coins={topQ.data || []} loading={topQ.isLoading} />
        )}
      </section>

      <section className="space-y-4">
        <h2 className="display text-xl font-bold tracking-tight">All Rankings</h2>
        {marketsQ.isError ? (
          <ErrorState message="Failed to load rankings" onRetry={() => marketsQ.refetch()} />
        ) : (
          <>
            <CoinTable coins={marketsQ.data || []} loading={marketsQ.isLoading} />
            <Pagination page={page} onPageChange={setPage} hasNext={(marketsQ.data || []).length === 100} />
          </>
        )}
      </section>
    </Layout>
  );
}
