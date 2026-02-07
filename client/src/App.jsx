import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import FeedGrid from './components/FeedGrid';
import { useData } from './hooks/useData';
import './App.css';

function App() {
    const { feeds, articles, loading, error, addFeed, removeFeed } = useData();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedFeedId, setSelectedFeedId] = useState(null);

    const filteredArticles = articles.filter(article => {
        // Filter by Feed
        if (selectedFeedId && article.feedId !== selectedFeedId) return false;

        // Filter by Search Term (Title or Snippet)
        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            const titleMatch = article.title?.toLowerCase().includes(term);
            const snippetMatch = article.contentSnippet?.toLowerCase().includes(term);
            return titleMatch || snippetMatch;
        }

        return true;
    });

    return (
        <div className="app-container">
            <Sidebar
                feeds={feeds}
                onAddFeed={addFeed}
                onRemoveFeed={removeFeed}
                selectedFeedId={selectedFeedId}
                onSelectFeed={setSelectedFeedId}
            />
            <main className="main-content">
                <header className="main-header">
                    <div className="header-content">
                        <h2>{selectedFeedId ? feeds.find(f => f.id === selectedFeedId)?.title : 'Latest Stories'}</h2>
                        <input
                            type="text"
                            placeholder="Filter stories..."
                            className="search-input"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </header>
                <FeedGrid
                    articles={filteredArticles}
                    loading={loading && articles.length === 0}
                    error={error}
                />
            </main>
        </div>
    );
}

export default App;
