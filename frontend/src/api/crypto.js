import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const client = axios.create({ baseURL: API, timeout: 30000 });

export const getGlobal = () => client.get('/global').then((r) => r.data);

export const getTrending = () => client.get('/trending').then((r) => r.data);

export const searchCoins = (query) =>
  client.get('/search', { params: { query } }).then((r) => r.data);

export const getMarkets = (params = {}) =>
  client
    .get('/coins/markets', {
      params: {
        vs_currency: 'usd',
        order: 'market_cap_desc',
        per_page: 100,
        page: 1,
        sparkline: true,
        price_change_percentage: '1h,24h,7d',
        ...params,
      },
    })
    .then((r) => r.data);

export const getCoin = (id) => client.get(`/coin/${id}`).then((r) => r.data);

export const getCoinChart = (id, days) =>
  client.get(`/coin/${id}/chart`, { params: { days } }).then((r) => r.data);

export const getCoinTickers = (id) =>
  client.get(`/coin/${id}/tickers`).then((r) => r.data);
