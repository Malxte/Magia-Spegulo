import React, { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';
import './Bitcoin.css';

// This interface must now match the `BitcoinData` struct in `bitcoin.rs`
interface BitcoinData {
  eur: number;
  eur_24h_change: number;
}

const Bitcoin: React.FC = () => {
  const [data, setData] = useState<BitcoinData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const invokeFetch = () => {
      // Set loading true on each fetch attempt
      setLoading(true);
      invoke<BitcoinData>('fetch_bitcoin_price')
        .then(response => {
          setData(response);
          setError(null); // Clear previous errors on success
        })
        .catch(err => {
          setError(err.toString());
        })
        .finally(() => {
          setLoading(false);
        });
    };

    invokeFetch(); // Fetch immediately on component mount
    const intervalId = setInterval(invokeFetch, 60000); // And then every 60 seconds

    // Cleanup interval on component unmount
    return () => clearInterval(intervalId);
  }, []); // Empty dependency array means this runs only once on mount

  const renderContent = () => {
    // Show loading indicator only on the very first load
    if (loading && !data) {
      return <p>Loading price...</p>;
    }
    if (error) {
      return <p className="error">{error}</p>;
    }
    if (data && typeof data.eur !== 'undefined' && typeof data.eur_24h_change !== 'undefined') {
      const isPositive = data.eur_24h_change >= 0;
      return (
        <>
          <div className="price">
            {data.eur.toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}
          </div>
          <div className={`change ${isPositive ? 'change-positive' : 'change-negative'}`}>
            {isPositive ? '▲' : '▼'} {data.eur_24h_change.toFixed(2)}% (24h)
          </div>
        </>
      );
    }
    return <p>Data currently unavailable.</p>;
  };

  return (
    <div className="bitcoin-widget">
      <h3>Bitcoin (BTC)</h3>
      {renderContent()}
    </div>
  );
};

export default Bitcoin;