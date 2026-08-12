"""Backend API tests for NextCrypto.ai (CoinGecko proxy)."""
import os
import time
from pathlib import Path

import pytest
import requests
from dotenv import dotenv_values

frontend_env = dotenv_values("/app/frontend/.env")
base_url = os.environ.get("REACT_APP_BACKEND_URL") or frontend_env.get("REACT_APP_BACKEND_URL")
if not base_url:
    raise RuntimeError("REACT_APP_BACKEND_URL is missing")
BASE_URL = base_url.rstrip("/")


@pytest.fixture(scope="module")
def api_client():
    s = requests.Session()
    s.headers.update({"Accept": "application/json"})
    return s


def get_with_retry(client, url, params=None, tries=3, wait=3):
    last = None
    for _ in range(tries):
        r = client.get(url, params=params, timeout=40)
        last = r
        if r.status_code == 200:
            return r
        if r.status_code in (429, 503):
            time.sleep(wait)
            continue
        return r
    return last


# ---------------- Global ----------------
class TestGlobal:
    def test_global_market(self, api_client):
        r = get_with_retry(api_client, f"{BASE_URL}/api/global")
        assert r.status_code == 200, r.text[:300]
        body = r.json()
        data = body.get("data", body)
        assert "total_market_cap" in data
        assert "usd" in data["total_market_cap"]
        assert "market_cap_percentage" in data
        assert "btc" in data["market_cap_percentage"]
        assert "active_cryptocurrencies" in data
        assert "total_volume" in data


# ---------------- Trending ----------------
class TestTrending:
    def test_trending(self, api_client):
        r = get_with_retry(api_client, f"{BASE_URL}/api/trending")
        assert r.status_code == 200, r.text[:300]
        body = r.json()
        assert "coins" in body
        assert isinstance(body["coins"], list)
        assert len(body["coins"]) > 0


# ---------------- Search ----------------
class TestSearch:
    def test_search_query(self, api_client):
        r = get_with_retry(api_client, f"{BASE_URL}/api/search", params={"query": "bit"})
        assert r.status_code == 200, r.text[:300]
        body = r.json()
        assert "coins" in body
        assert isinstance(body["coins"], list)

    def test_search_missing_query(self, api_client):
        r = api_client.get(f"{BASE_URL}/api/search", timeout=15)
        assert r.status_code in (400, 422)


# ---------------- Markets ----------------
class TestMarkets:
    def test_markets_default(self, api_client):
        r = get_with_retry(api_client, f"{BASE_URL}/api/coins/markets",
                           params={"per_page": 50, "page": 1})
        assert r.status_code == 200, r.text[:300]
        data = r.json()
        assert isinstance(data, list) and len(data) > 0
        first = data[0]
        for key in ("id", "symbol", "name", "current_price", "market_cap",
                    "price_change_percentage_24h_in_currency"):
            assert key in first, f"Missing {key} in market row"
        # sparkline
        assert "sparkline_in_7d" in first
        assert "price" in first["sparkline_in_7d"]
        assert isinstance(first["sparkline_in_7d"]["price"], list)
        # 1h and 7d change
        assert "price_change_percentage_1h_in_currency" in first
        assert "price_change_percentage_7d_in_currency" in first

    @pytest.mark.parametrize("order", ["market_cap_desc", "volume_desc", "id_asc"])
    def test_markets_order(self, api_client, order):
        r = get_with_retry(api_client, f"{BASE_URL}/api/coins/markets",
                           params={"per_page": 20, "page": 1, "order": order})
        assert r.status_code == 200, r.text[:300]
        data = r.json()
        assert isinstance(data, list) and len(data) > 0


# ---------------- Coin Detail ----------------
class TestCoinDetail:
    def test_bitcoin_detail(self, api_client):
        r = get_with_retry(api_client, f"{BASE_URL}/api/coin/bitcoin")
        assert r.status_code == 200, r.text[:300]
        d = r.json()
        assert d.get("id") == "bitcoin"
        assert d.get("symbol", "").lower() == "btc"
        assert "market_data" in d
        assert "current_price" in d["market_data"]
        assert "usd" in d["market_data"]["current_price"]
        assert "description" in d
        assert "links" in d
        assert "tickers" in d

    def test_invalid_coin(self, api_client):
        r = get_with_retry(api_client, f"{BASE_URL}/api/coin/notarealcoin-xyz-zzz")
        assert r.status_code == 404, f"Expected 404 got {r.status_code}: {r.text[:200]}"


# ---------------- Chart ----------------
class TestChart:
    @pytest.mark.parametrize("days", ["1", "7", "30", "90", "365", "max"])
    def test_chart(self, api_client, days):
        r = get_with_retry(api_client, f"{BASE_URL}/api/coin/bitcoin/chart",
                           params={"days": days})
        assert r.status_code == 200, r.text[:300]
        d = r.json()
        assert "prices" in d
        assert isinstance(d["prices"], list) and len(d["prices"]) > 0
        assert len(d["prices"][0]) == 2


# ---------------- Tickers ----------------
class TestTickers:
    def test_tickers(self, api_client):
        r = get_with_retry(api_client, f"{BASE_URL}/api/coin/bitcoin/tickers")
        assert r.status_code == 200, r.text[:300]
        d = r.json()
        assert "tickers" in d
        assert isinstance(d["tickers"], list)
        assert len(d["tickers"]) > 0
