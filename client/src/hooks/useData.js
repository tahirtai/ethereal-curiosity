import { useState, useEffect, useCallback } from 'react';

export const useData = () => {
    const [feeds, setFeeds] = useState([]);
    const [articles, setArticles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchFeeds = useCallback(async () => {
        try {
            const res = await fetch('/api/feeds');
            if (!res.ok) throw new Error('Failed to fetch feeds');
            const data = await res.json();
            setFeeds(data);
        } catch (err) {
            setError(err.message);
        }
    }, []);

    const fetchArticles = useCallback(async () => {
        setLoading(true);
        try {
            const res = await fetch('/api/articles');
            if (!res.ok) throw new Error('Failed to fetch articles');
            const data = await res.json();
            setArticles(data);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    }, []);

    const addFeed = async (url) => {
        try {
            const res = await fetch('/api/feeds', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ url }),
            });
            if (!res.ok) throw new Error('Failed to add feed');
            await fetchFeeds();
            await fetchArticles(); // Refresh articles
            return true;
        } catch (err) {
            setError(err.message);
            return false;
        }
    };

    const removeFeed = async (id) => {
        try {
            const res = await fetch(`/api/feeds/${id}`, { method: 'DELETE' });
            if (!res.ok) throw new Error('Failed to remove feed');
            await fetchFeeds();
            await fetchArticles();
        } catch (err) {
            setError(err.message);
        }
    };

    useEffect(() => {
        fetchFeeds();
        fetchArticles();
    }, [fetchFeeds, fetchArticles]);

    return { feeds, articles, loading, error, addFeed, removeFeed, refresh: fetchArticles };
};
