import React, {useEffect, useState} from 'react'
import { fetchCoin } from '../api'

export default function CoinDetailModal({id, onClose}){
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(()=>{
    let mounted = true
    setLoading(true)
    fetchCoin(id).then(res=>{
      if(mounted) setData(res)
    }).catch(err=>{
      console.error(err)
      if(mounted) setError(err.message || 'Failed')
    }).finally(()=>mounted && setLoading(false))
    return ()=> mounted = false
  }, [id])

  return (
    <div className="modal-backdrop">
      <div className="modal-dialog card p-3">
        <div className="d-flex justify-content-between align-items-start">
          <h5>{data?.name ?? id}</h5>
          <button className="btn btn-sm btn-outline-secondary" onClick={onClose}>Close</button>
        </div>

        {loading && <div className="py-4 text-center">Loading...</div>}
        {error && (
          <div className="alert alert-danger">Failed to load details. <button className="btn btn-sm btn-light" onClick={()=>{ setError(null); setLoading(true); fetchCoin(id).then(d=>setData(d)).catch(e=>setError(e.message)).finally(()=>setLoading(false)) }}>Retry</button></div>
        )}

        {data && (
          <div className="mt-2">
            <div className="d-flex gap-3 align-items-center mb-3">
              <img src={data.image?.small} alt={data.symbol} width="32" />
              <div>
                <div className="fw-bold">{data.name} <small className="text-muted">{data.symbol?.toUpperCase()}</small></div>
                <div className="text-muted small">Rank #{data.market_cap_rank}</div>
              </div>
            </div>
            <dl className="row">
              <dt className="col-5">Current Price</dt>
              <dd className="col-7">${data.market_data?.current_price?.usd?.toLocaleString() ?? '-'}</dd>

              <dt className="col-5">Market Cap</dt>
              <dd className="col-7">${data.market_data?.market_cap?.usd?.toLocaleString() ?? '-'}</dd>

              <dt className="col-5">24h Change</dt>
              <dd className="col-7">{(data.market_data?.price_change_percentage_24h ?? 0).toFixed(2)}%</dd>

              <dt className="col-5">Homepage</dt>
              <dd className="col-7"><a href={data.links?.homepage?.[0]} target="_blank" rel="noreferrer">{data.links?.homepage?.[0] ?? '-'}</a></dd>
            </dl>
          </div>
        )}
      </div>
    </div>
  )
}
