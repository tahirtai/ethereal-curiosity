import React, { useState } from 'react';
import './Sidebar.css';

const Sidebar = ({ feeds, onAddFeed, onRemoveFeed, selectedFeedId, onSelectFeed }) => {
    const [url, setUrl] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!url) return;
        setLoading(true);
        await onAddFeed(url);
        setUrl('');
        setLoading(false);
    };

    return (
        <aside className="sidebar">
            <h1 className="sidebar-title">RSS Reader</h1>

            <form className="add-feed-form" onSubmit={handleSubmit}>
                <input
                    type="url"
                    className="add-feed-input"
                    placeholder="Enter RSS URL..."
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    required
                />
                <button type="submit" className="add-feed-button" disabled={loading}>
                    {loading ? '...' : '+'}
                </button>
            </form>

            <div className="feed-list">
                <div
                    className={`feed-item ${selectedFeedId === null ? 'active' : ''}`}
                    onClick={() => onSelectFeed(null)}
                >
                    <span className="feed-title">All Feeds</span>
                </div>

                {feeds.map(feed => (
                    <div
                        key={feed.id}
                        className={`feed-item ${selectedFeedId === feed.id ? 'active' : ''}`}
                        onClick={() => onSelectFeed(feed.id)}
                    >
                        <div className="feed-info">
                            <span className="feed-title">{feed.title}</span>
                            <span className="feed-url">{feed.url}</span>
                        </div>
                        <button
                            className="delete-feed"
                            onClick={(e) => {
                                e.stopPropagation();
                                onRemoveFeed(feed.id);
                            }}
                            aria-label="Remove feed"
                        >
                            &times;
                        </button>
                    </div>
                ))}
            </div>
        </aside>
    );
};

export default Sidebar;
