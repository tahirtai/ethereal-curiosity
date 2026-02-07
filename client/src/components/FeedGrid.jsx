import React from 'react';
import ArticleCard from './ArticleCard';
import './FeedGrid.css';

const FeedGrid = ({ articles, loading, error }) => {
    if (loading) return <div className="loading-state">Loading your stories...</div>;
    if (error) return <div className="error-state">Error: {error}</div>;
    if (articles.length === 0) return (
        <div className="empty-state">
            <p>No stories found.</p>
            <p>Add some RSS feeds to get started!</p>
        </div>
    );

    return (
        <div className="feed-grid">
            {articles.map((article, index) => (
                <ArticleCard key={`${article.guid || article.link}-${index}`} article={article} />
            ))}
        </div>
    );
};

export default FeedGrid;
