import React from 'react';
import { formatDate } from '../utils/date';
import './ArticleCard.css';

const ArticleCard = ({ article }) => {
    // Extract image from content or enclosure if available
    // This is a naive extraction, rss-parser might give us different fields
    const image = article.enclosure?.url || article.itunes?.image || article.content?.match(/src="([^"]*)"/)?.[1];

    // Clean snippet (remove HTML tags)
    const snippet = article.contentSnippet || article.content?.replace(/<[^>]*>?/gm, '').slice(0, 150) + '...';

    return (
        <article className="article-card">
            {image && <img src={image} alt={article.title} className="article-image" loading="lazy" />}
            <div className="article-content">
                <div className="article-meta">
                    <span className="feed-source">{article.feedTitle}</span>
                    <span className="article-date">{formatDate(article.pubDate)}</span>
                </div>
                <h3 className="article-title">{article.title}</h3>
                <p className="article-snippet">{snippet}</p>
                <a href={article.link} target="_blank" rel="noopener noreferrer" className="read-more">
                    Read Article &rarr;
                </a>
            </div>
        </article>
    );
};

export default ArticleCard;
