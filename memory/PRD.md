# NextCrypto.ai — Product Requirements Document

## Original Problem Statement
Build NextCrypto.ai, a real-time cryptocurrency market intelligence platform using the CoinGecko API. Global market overview, trending coins, debounced search, searchable/sortable/paginated coin table, coin detail pages with historical charts, coin info, exchange data, dedicated Markets/Trending/Coins/Search pages, real-time updates, loading/error states, responsive design, SEO.

## User Choices
- Dark, modern "trading terminal" design aesthetic
- Read-only market data (NO authentication / watchlist)
- Free CoinGecko API (Demo API key provided by user; keyless API is IP-blocked from this server)
- Chart library: chosen — Recharts

## Architecture
- **Backend (FastAPI)**: `/app/backend/server.py` — clean CoinGecko service/proxy layer with in-memory TTL caching, upstream throttling (~1 req / 1.6s), retry-with-backoff, and stale-cache fallback on 429. API key stored in `COINGECKO_API_KEY` env var (never exposed to frontend). Endpoints: `/api/global`, `/api/trending`, `/api/search`, `/api/coins/markets`, `/api/coin/{id}`, `/api/coin/{id}/chart`, `/api/coin/{id}/tickers`.
- **Frontend (React + react-router + react-query)**: dark terminal theme (Unbounded / IBM Plex Sans / JetBrains Mono), Tailwind + shadcn. Real-time via react-query `refetchInterval`.
- **Data**: 100% live CoinGecko data; nothing hardcoded. MongoDB unused (read-only app).

## User Personas
- Crypto traders/investors tracking live prices, dominance and movers
- Researchers exploring coin fundamentals, supply, ATH/ATL and exchange listings

## Implemented (2026-06)
- Global market overview (market cap, 24h change, volume, BTC/ETH dominance, active coins, markets)
- Trending coins (CoinGecko /search/trending) with click-through
- Debounced global search (navbar + /search) with suggestions dropdown
- Searchable/sortable coin table (rank, name, symbol, price, 1h/24h/7d, market cap, volume, circulating supply, 7d sparkline) with pagination
- Coin detail (/coin/:id): header, price, 24h change, rank, market cap, FDV, volume, supplies, ATH/ATL, description, website/explorer/socials, exchange markets table
- Historical price chart with 24H/7D/30D/90D/1Y ranges + interactive tooltips
- Markets page (stats, biggest gainers/losers, paginated rankings)
- Trending page (trending + movers + popular)
- Coins page (sortable via order dropdown, paginated)
- Loading skeletons, error/retry states, empty states ([ NO_DATA_FOUND ])
- Provided components integrated: CryptoStatsCard (sparkline + dominance) on Home, TextRoll animated hero heading
- Dynamic SEO titles/meta per page (e.g. "Bitcoin (BTC) Price & Market Data | NextCrypto.ai")
- Responsive (mobile nav, horizontal-scroll tables, resizing charts)

## Known Constraints
- CoinGecko Demo/free tier caps historical charts at 365 days (MAX range removed accordingly) and 30 calls/min — backend throttles + caches to stay within limits, so cold-cache loads take a few seconds.

## Backlog / Remaining (P2)
- Infinite scroll option for coin table (currently paginated)
- Watchlist/favorites (would require adding persistence)
- Category filtering on Markets
