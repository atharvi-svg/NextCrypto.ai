import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Layout, LastUpdated } from '@/components/Layout';
import { CoinTable } from '@/components/CoinTable';
import { Pagination } from '@/components/Pagination';
import { ErrorState } from '@/components/states';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { getMarkets } from '@/api/crypto';
import { useSEO } from '@/hooks/useDebounce';

const ORDERS = [
  { value: 'market_cap_desc', label: 'Market Cap ↓' },
  { value: 'market_cap_asc', label: 'Market Cap ↑' },
  { value: 'volume_desc', label: 'Volume ↓' },
  { value: 'volume_asc', label: 'Volume ↑' },
  { value: 'id_asc', label: 'Name A-Z' },
  { value: 'id_desc', label: 'Name Z-A' },
];

export default function Coins() {
  useSEO('All Cryptocurrencies — Live Prices | NextCrypto.ai', 'Browse, search, filter and sort thousands of cryptocurrencies with live prices and market data.');
  const [page, setPage] = useState(1);
  const [order, setOrder] = useState('market_cap_desc');

  const marketsQ = useQuery({
    queryKey: ['coins', order, page],
    queryFn: () => getMarkets({ per_page: 100, page, order }),
    refetchInterval: 60000,
    keepPreviousData: true,
  });

  return (
    <Layout>
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="display text-3xl sm:text-4xl font-bold tracking-tight">All Coins</h1>
          <p className="text-muted-foreground mt-1 text-sm">Search, filter and sort the full cryptocurrency market.</p>
        </div>
        <div className="flex items-center gap-3">
          <LastUpdated timestamp={marketsQ.dataUpdatedAt} onRefresh={() => marketsQ.refetch()} />
        </div>
      </div>

      <div className="mb-4 flex items-center gap-3">
        <span className="text-sm text-muted-foreground">Sort by</span>
        <Select value={order} onValueChange={(v) => { setOrder(v); setPage(1); }}>
          <SelectTrigger className="w-48 rounded-sm bg-card border-border/60" data-testid="coins-order-select">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {ORDERS.map((o) => (
              <SelectItem key={o.value} value={o.value} data-testid={`order-${o.value}`}>{o.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {marketsQ.isError ? (
        <ErrorState message="Failed to load coins" onRetry={() => marketsQ.refetch()} />
      ) : (
        <div className="space-y-4">
          <CoinTable coins={marketsQ.data || []} loading={marketsQ.isLoading} />
          <Pagination page={page} onPageChange={setPage} hasNext={(marketsQ.data || []).length === 100} />
        </div>
      )}
    </Layout>
  );
}
