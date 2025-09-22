import React, {useEffect, useState} from 'react'
import { fetchMarkets, fetchTrending } from '../api'

function SmallTile({title, items}){
  return (
    <div className="card mb-3">
      <div className="card-body">
        <h6 className="card-title">{title}</h6>
        <ul className="list-unstyled mb-0">
          {items.map(it=>(
            <li key={it.id} className="d-flex justify-content-between align-items-center py-1">
              <div className="d-flex gap-2 align-items-center">
                {it.image && <img src={it.image} alt="" width="20" />}
                <div>
                  <div className="small fw-semibold">{it.name}</div>
                  <div className="small text-muted">{it.symbol?.toUpperCase()}</div>
                </div>
              </div>
              <div className="small text-end">
                <div>${it.current_price?.toLocaleString() ?? '-'}</div>
                <div className={ (it.price_change_percentage_24h_in_currency ?? 0) >=0 ? 'text-success small' : 'text-danger small' }>
                  {(it.price_change_percentage_24h_in_currency ?? 0).toFixed(2)}%
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default function Highlights(){
  const [gainers, setGainers] = useState([])
  const [losers, setLosers] = useState([])
  const [highVol, setHighVol] = useState([])
  const [trending, setTrending] = useState([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState(null)

  useEffect(()=>{
    let mounted = true
    setLoading(true)
    setErr(null)
    Promise.all([
      fetchMarkets({per_page: 100, page:1}),
      fetchTrending()
    ]).then(([markets, trend])=>{
      if(!mounted) return
      // compute gainers and losers (24h)
      const with24 = markets.filter(m=>m.price_change_percentage_24h_in_currency !== null)
      const sortedBy24 = [...with24].sort((a,b)=> b.price_change_percentage_24h_in_currency - a.price_change_percentage_24h_in_currency)
      setGainers(sortedBy24.slice(0,5))
      setLosers(sortedBy24.slice(-5).reverse())
      const sortedByVol = [...markets].sort((a,b)=> b.total_volume - a.total_volume)
      setHighVol(sortedByVol.slice(0,5))
      // trending from API -> map to similar shape when possible
      const trendingCoins = (trend?.coins || []).map(c=>({
        id: c.item?.id,
        name: c.item?.name,
        symbol: c.item?.symbol,
        image: c.item?.small,
        current_price: null,
        price_change_percentage_24h_in_currency: c.item?.price_btc ? null : null
      }))
      setTrending(trendingCoins)
    }).catch(e=>{
      console.error(e)
      setErr(e.message || 'Failed to load highlights')
    }).finally(()=> mounted && setLoading(false))
    return ()=> mounted = false
  }, [])

  if(err) return <div className="alert alert-danger">Failed to load highlights. <button className="btn btn-sm btn-light ms-2" onClick={()=>window.location.reload()}>Retry</button></div>

  return (
    <div>
      <h5 className="mb-3">Highlights</h5>
      {loading ? (
        <div><div className="skeleton" style={{height:80}}></div></div>
      ) : (
        <>
          <SmallTile title="Top Gainers (24h)" items={gainers} />
          <SmallTile title="Top Losers (24h)" items={losers} />
          <SmallTile title="Highest Volume" items={highVol} />
          <div className="card">
            <div className="card-body">
              <h6 className="card-title">Trending</h6>
              <ul className="list-unstyled mb-0">
                {trending.map(t=>(
                  <li key={t.id} className="d-flex justify-content-between align-items-center py-1">
                    <div className="d-flex gap-2 align-items-center">
                      {t.image && <img src={t.image} alt="" width="20" />}
                      <div className="small">{t.name} <small className="text-muted">{t.symbol?.toUpperCase()}</small></div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
