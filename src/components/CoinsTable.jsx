import React, {useEffect, useState, useRef} from 'react'
import { fetchMarkets, fetchCoin } from '../api'
import useDebounce from '../hooks/useDebounce'
import CoinDetailModal from './CoinDetailModal'

function formatNum(n){
  if(n===null || n===undefined) return '-'
  return n.toLocaleString()
}

export default function CoinsTable({searchQuery}){

  const debounced = useDebounce(searchQuery, 350)
  const [coins, setCoins] = useState([])
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [sortBy, setSortBy] = useState({key: 'market_cap', dir: 'desc'})
  const [selectedCoin, setSelectedCoin] = useState(null)
  const cacheRef = useRef({})

  useEffect(()=>{
    
    setPage(1)
    setCoins([])
    loadPage(1, debounced, true)
    
  }, [debounced, sortBy.key, sortBy.dir])

  async function loadPage(p = page, q = debounced, reset=false){
    const cacheKey = `${p}::${q}::${sortBy.key}::${sortBy.dir}`
    if(cacheRef.current[cacheKey]){
      if(reset) setCoins(cacheRef.current[cacheKey])
      else setCoins(prev => [...prev, ...cacheRef.current[cacheKey]])
      return
    }
    setLoading(true)
    setError(null)
    try{
    
      const data = await fetchMarkets({per_page: 50, page: p})
  
      let filtered = data
      if(q){
        const term = q.trim().toLowerCase()
        filtered = data.filter(c => c.name.toLowerCase().includes(term) || c.symbol.toLowerCase().includes(term))
      }
  
      filtered.sort((a, b)=>{
        const k = sortBy.key
        let av = a[k], bv = b[k]
        if(k === 'price_change_percentage_24h_in_currency'){
          av = a.price_change_percentage_24h_in_currency
          bv = b.price_change_percentage_24h_in_currency
        }
        if(av==null) return 1
        if(bv==null) return -1
        return (av - bv) * (sortBy.dir==='asc'?1:-1)
      })
      cacheRef.current[cacheKey] = filtered
      if(reset) setCoins(filtered)
      else setCoins(prev => [...prev, ...filtered])
      setPage(p+1)
    }catch(err){
      console.error('fetch markets error', err)
      setError(err.message || 'Fetch error')
    }finally{
      setLoading(false)
    }
  }

  function changeSort(key){
    setSortBy(prev => {
      if(prev.key === key) return {...prev, dir: prev.dir === 'asc' ? 'desc' : 'asc'}
      return {key, dir: 'desc'}
    })
  }

  return (
    <>
      {error && (
        <div className="alert alert-danger">
          Failed to load market data. <button className="btn btn-sm btn-outline-light ms-2" onClick={()=>loadPage(1, debounced, true)}>Retry</button>
        </div>
      )}

      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead>
            <tr>
              <th>#</th>
              <th onClick={()=>changeSort('name')} style={{cursor:'pointer'}}>Name</th>
              <th onClick={()=>changeSort('current_price')} style={{cursor:'pointer'}}>Price</th>
              <th onClick={()=>changeSort('price_change_percentage_24h_in_currency')} style={{cursor:'pointer'}}>24h</th>
              <th onClick={()=>changeSort('market_cap')} style={{cursor:'pointer'}}>Market Cap</th>
              <th onClick={()=>changeSort('total_volume')} style={{cursor:'pointer'}}>24h Volume</th>
            </tr>
          </thead>
          <tbody>
            {coins.length === 0 && !loading && !error && (
              <tr><td colSpan="6" className="text-center text-muted py-4">No results. Try another search.</td></tr>
            )}

            {coins.map((c, idx)=>(
              <tr key={c.id} onClick={()=>setSelectedCoin(c.id)} style={{cursor:'pointer'}}>
                <td>{c.market_cap_rank ?? idx+1}</td>
                <td>
                  <div className="d-flex align-items-center gap-2">
                    {c.image && <img src={c.image} alt={c.symbol} style={{width:24,height:24}}/>}
                    <div>
                      <div className="fw-semibold">{c.name}</div>
                      <div className="text-muted small">{c.symbol.toUpperCase()}</div>
                    </div>
                  </div>
                </td>
                <td>${c.current_price?.toLocaleString() ?? '-'}</td>
                <td>
                  <div>
                    <div>${(c.price_change_24h ?? 0).toLocaleString()}</div>
                    <div className={ (c.price_change_percentage_24h_in_currency ?? 0) >=0 ? 'text-success small' : 'text-danger small' }>
                      {(c.price_change_percentage_24h_in_currency ?? 0).toFixed(2)}%
                    </div>
                  </div>
                </td>
                <td>${formatNum(c.market_cap)}</td>
                <td>${formatNum(c.total_volume)}</td>
              </tr>
            ))}

            {loading && (
              Array.from({length:6}).map((_,i)=>(
                <tr key={'s'+i}>
                  <td colSpan="6"><div className="skeleton" style={{height: 24}}></div></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="d-flex justify-content-center my-3">
        <button className="btn btn-outline-primary" onClick={()=>loadPage()} disabled={loading}>
          {loading? 'Loading...' : 'Load more'}
        </button>
      </div>

      {selectedCoin && <CoinDetailModal id={selectedCoin} onClose={()=>setSelectedCoin(null)} />}
    </>
  )
}
