import axios from 'axios'

const BASE = import.meta.env.VITE_CG_BASE_URL || 'https://api.coingecko.com/api/v3'
const API_KEY = import.meta.env.VITE_CG_API_KEY || ''

const instance = axios.create({
  baseURL: BASE,
  timeout: 15_000,
})

// If user configures a PRO/API key, attach it in header (recommended by CoinGecko docs)
if(API_KEY){
  instance.defaults.headers.common['x-cg-pro-api-key'] = API_KEY
}

/**
 * Fetch markets (coins list with market data)
 * params: { vs_currency, per_page, page, order, price_change_percentage }
 */
export async function fetchMarkets({vs_currency='usd', per_page=20, page=1, order='market_cap_desc', price_change_percentage='24h'} = {}){
  const res = await instance.get('/coins/markets', {
    params: {
      vs_currency,
      per_page,
      page,
      order,
      price_change_percentage,
      sparkline: false,
    }
  })
  return res.data
}

export async function fetchCoin(id, localization=false, tickers=false, market_data=true, community_data=false){
  const res = await instance.get(`/coins/${id}`, {
    params: {
      localization,
      tickers,
      market_data,
      community_data,
      sparkline: false,
    }
  })
  return res.data
}

export async function fetchTrending(){
  const res = await instance.get('/search/trending')
  return res.data
}
