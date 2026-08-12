import { useQuery } from '@tanstack/react-query';
import { Layout } from '@/components/Layout';
import { CoinSearch } from '@/components/CoinSearch';
import { TrendingCoins } from '@/components/TrendingCoins';
import { getTrending } from '@/api/crypto';
import { useSEO } from '@/hooks/useDebounce';

export default function SearchPage() {
  useSEO('Search Cryptocurrencies | NextCrypto.ai', 'Search for any cryptocurrency by name or symbol.');
  const trendingQ = useQuery({ queryKey: ['trending'], queryFn: getTrending });

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <h1 className="display text-3xl sm:text-4xl font-bold tracking-tight text-center mb-2">Search Coins</h1>
        <p className="text-muted-foreground text-center mb-8 text-sm">Find any cryptocurrency by name or symbol.</p>
        <CoinSearch variant="full" autoFocus />
      </div>
      <section className="mt-12 space-y-4">
        <h2 className="display text-xl font-bold tracking-tight">Or explore what's trending</h2>
        <TrendingCoins data={trendingQ.data} loading={trendingQ.isLoading} />
      </section>
    </Layout>
  );
}
