import React, {useState} from 'react'
import CoinsTable from './components/CoinsTable'
import Highlights from './components/Highlights'

export default function App(){
  const [query, setQuery] = useState('')
  return (
    <div className="container py-4">
      <header className="mb-4">
        <h1 className="h3">Crypto Dashboard</h1>
        <p className="text-muted">Live market data via CoinGecko API</p>
      </header>

      <div className="row">
        <div className="col-lg-8 mb-4">
          <div className="card">
            <div className="card-body">
              <div className="d-flex gap-2 mb-3">
                <input
                  value={query}
                  onChange={(e)=>setQuery(e.target.value)}
                  placeholder="Search by name or symbol (debounced)"
                  className="form-control"
                  aria-label="Search coins"
                />
              </div>
              <CoinsTable searchQuery={query}/>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <Highlights />
        </div>
      </div>

      <footer className="mt-4 text-center text-muted small">
        Built for assignment • Uses CoinGecko API
      </footer>
    </div>
  )
}
