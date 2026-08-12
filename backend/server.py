from fastapi import FastAPI, APIRouter, HTTPException, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import time
import logging
import threading
from pathlib import Path
from typing import Optional
import requests

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

CG_BASE = os.environ.get('COINGECKO_BASE_URL', 'https://api.coingecko.com/api/v3')
CG_API_KEY = os.environ.get('COINGECKO_API_KEY', '').strip()

app = FastAPI(title="NextCrypto.ai API")
api_router = APIRouter(prefix="/api")

logging.basicConfig(level=logging.INFO,
                    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger("nextcrypto")

# --------------------------------------------------------------------------
# Simple thread-safe TTL cache to respect CoinGecko rate limits
# --------------------------------------------------------------------------
_cache_lock = threading.Lock()
_cache: dict = {}

# Throttle upstream calls to respect CoinGecko public (keyless) rate limits.
_throttle_lock = threading.Lock()
_last_call_ts = [0.0]
_MIN_INTERVAL = float(os.environ.get('CG_MIN_INTERVAL', '1.6'))


def _throttle():
    with _throttle_lock:
        now = time.time()
        wait = _MIN_INTERVAL - (now - _last_call_ts[0])
        if wait > 0:
            time.sleep(wait)
        _last_call_ts[0] = time.time()


def _cache_get(key: str, ttl: int):
    with _cache_lock:
        entry = _cache.get(key)
        if entry:
            ts, value = entry
            if time.time() - ts < ttl:
                return value, True
            return value, False  # stale
    return None, False


def _cache_set(key: str, value):
    with _cache_lock:
        _cache[key] = (time.time(), value)


def _headers():
    h = {"accept": "application/json"}
    if CG_API_KEY:
        h["x-cg-demo-api-key"] = CG_API_KEY
    return h


def cg_request(path: str, params: Optional[dict] = None, ttl: int = 60):
    """Fetch from CoinGecko with caching and graceful rate-limit handling."""
    params = params or {}
    cache_key = path + "?" + "&".join(f"{k}={v}" for k, v in sorted(params.items()))

    fresh, is_fresh = _cache_get(cache_key, ttl)
    if is_fresh:
        return fresh

    url = f"{CG_BASE}{path}"
    max_retries = 3
    last_error = None
    for attempt in range(max_retries):
        _throttle()
        try:
            resp = requests.get(url, params=params, headers=_headers(), timeout=25)
        except requests.RequestException as e:
            last_error = e
            logger.error(f"CoinGecko request failed: {e}")
            time.sleep(1.5 * (attempt + 1))
            continue

        if resp.status_code == 200:
            data = resp.json()
            _cache_set(cache_key, data)
            return data

        if resp.status_code == 429:
            logger.warning(f"CoinGecko 429 (attempt {attempt + 1})")
            if fresh is not None:
                return fresh  # serve stale rather than fail
            time.sleep(2.0 * (attempt + 1))
            continue

        if resp.status_code == 404:
            raise HTTPException(status_code=404, detail="Resource not found on CoinGecko.")

        if resp.status_code in (400, 401, 403):
            # Non-transient client errors (e.g. Demo tier restrictions). Surface clearly.
            try:
                msg = resp.json().get("status", {}).get("error_message")
            except Exception:
                msg = None
            logger.warning(f"CoinGecko {resp.status_code}: {msg}")
            raise HTTPException(status_code=400, detail=msg or "This request is not available on the current CoinGecko plan.")

        logger.error(f"CoinGecko error {resp.status_code}: {resp.text[:200]}")
        if fresh is not None:
            return fresh
        time.sleep(1.0 * (attempt + 1))

    if fresh is not None:
        return fresh
    if last_error is not None:
        raise HTTPException(status_code=503, detail="Unable to reach CoinGecko. Please retry.")
    raise HTTPException(status_code=429, detail="CoinGecko rate limit reached. Please wait a moment and retry.")


# --------------------------------------------------------------------------
# Service layer endpoints
# --------------------------------------------------------------------------
@api_router.get("/")
async def root():
    return {"message": "NextCrypto.ai API", "status": "ok"}


@api_router.get("/global")
def global_market():
    return cg_request("/global", ttl=60)


@api_router.get("/trending")
def trending():
    return cg_request("/search/trending", ttl=120)


@api_router.get("/search")
def search(query: str = Query(..., min_length=1)):
    return cg_request("/search", {"query": query}, ttl=120)


@api_router.get("/coins/markets")
def coins_markets(
    vs_currency: str = "usd",
    order: str = "market_cap_desc",
    per_page: int = 100,
    page: int = 1,
    sparkline: bool = True,
    ids: Optional[str] = None,
    price_change_percentage: str = "1h,24h,7d",
):
    params = {
        "vs_currency": vs_currency,
        "order": order,
        "per_page": min(per_page, 250),
        "page": page,
        "sparkline": str(sparkline).lower(),
        "price_change_percentage": price_change_percentage,
    }
    if ids:
        params["ids"] = ids
    return cg_request("/coins/markets", params, ttl=45)


@api_router.get("/coin/{coin_id}")
def coin_detail(coin_id: str):
    params = {
        "localization": "false",
        "tickers": "true",
        "market_data": "true",
        "community_data": "true",
        "developer_data": "false",
        "sparkline": "true",
    }
    return cg_request(f"/coins/{coin_id}", params, ttl=90)


@api_router.get("/coin/{coin_id}/chart")
def coin_chart(coin_id: str, days: str = "7", vs_currency: str = "usd"):
    params = {"vs_currency": vs_currency, "days": days}
    ttl = 300 if days not in ("1", "7") else 120
    return cg_request(f"/coins/{coin_id}/market_chart", params, ttl=ttl)


@api_router.get("/coin/{coin_id}/tickers")
def coin_tickers(coin_id: str, page: int = 1):
    params = {"include_exchange_logo": "true", "page": page, "order": "volume_desc"}
    return cg_request(f"/coins/{coin_id}/tickers", params, ttl=120)


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)
