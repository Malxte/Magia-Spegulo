import React, { useState, useEffect } from 'react';
import { invoke } from '@tauri-apps/api/core';
import './News.css';

// This interface must match the `NewsItem` struct in news.rs
interface NewsItem {
  title: string;
}

type NewsSource = 'Tagesschau' | 'heise';

const News: React.FC = () => {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [source, setSource] = useState<NewsSource>('Tagesschau');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    // Fetch actual news data
    invoke<NewsItem[]>('fetch_news_command', { source })
      .then(setItems)
      .catch(err => setError(err.toString()))
      .finally(() => setLoading(false));

  }, [source]); // Re-run this effect when the source changes

  const toggleSource = () => {
    setSource(current => (current === 'Tagesschau' ? 'heise' : 'Tagesschau'));
  };

  const renderContent = () => {
    if (loading) {
      return <p>Fetching news...</p>;
    }
    if (error) {
      return <p className="error">{error}</p>;
    }
    if (items.length === 0) {
      return <p>No news items found.</p>;
    }
    return (
      <ul className="news-list">
        {items.slice(0, 3).map((item, index) => (
          <li key={index} className="news-item">
            <strong className="news-title">{item.title}</strong>
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="news-widget">
      <div className="news-header">
        <h3>{source} News</h3>
        <button onClick={toggleSource} className="news-toggle-button">
          Switch Source
        </button>
      </div>
      {renderContent()}
    </div>
  );
};

export default News;