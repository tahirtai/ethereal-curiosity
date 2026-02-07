const express = require('express');
const cors = require('cors');
const Parser = require('rss-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 3001;
const parser = new Parser();
const FEEDS_FILE = path.join(__dirname, 'feeds.json');

app.use(cors());
app.use(express.json());

// Helper to read feeds
const getFeeds = () => {
    try {
        const data = fs.readFileSync(FEEDS_FILE, 'utf8');
        return JSON.parse(data);
    } catch (err) {
        return [];
    }
};

// Helper to save feeds
const saveFeeds = (feeds) => {
    fs.writeFileSync(FEEDS_FILE, JSON.stringify(feeds, null, 2));
};

// GET / - Root route
app.get('/', (req, res) => {
    res.send('RSS Reader Backend is running');
});

// GET /api/feeds - List all feeds
app.get('/api/feeds', (req, res) => {
    const feeds = getFeeds();
    res.json(feeds);
});

// POST /api/feeds - Add a new feed
app.post('/api/feeds', async (req, res) => {
    const { url } = req.body;
    if (!url) {
        return res.status(400).json({ error: 'URL is required' });
    }

    try {
        const feed = await parser.parseURL(url);
        const feeds = getFeeds();

        // Check for duplicates
        if (feeds.some(f => f.url === url)) {
            return res.status(409).json({ error: 'Feed already exists' });
        }

        const newFeed = {
            id: Date.now().toString(),
            title: feed.title || url,
            url,
            description: feed.description,
            link: feed.link
        };

        feeds.push(newFeed);
        saveFeeds(feeds);
        res.status(201).json(newFeed);
    } catch (err) {
        console.error('Error parsing feed:', err);
        res.status(400).json({ error: 'Invalid RSS feed URL or unable to fetch' });
    }
});

// DELETE /api/feeds/:id - Remove a feed
app.delete('/api/feeds/:id', (req, res) => {
    const { id } = req.params;
    let feeds = getFeeds();
    const initialLength = feeds.length;

    feeds = feeds.filter(f => f.id !== id);

    if (feeds.length === initialLength) {
        return res.status(404).json({ error: 'Feed not found' });
    }

    saveFeeds(feeds);
    res.json({ message: 'Feed removed' });
});

// GET /api/articles - Fetch and aggregate articles from all feeds
app.get('/api/articles', async (req, res) => {
    const feeds = getFeeds();
    try {
        const feedPromises = feeds.map(async (feed) => {
            try {
                const parsedFeed = await parser.parseURL(feed.url);
                return parsedFeed.items.map(item => ({
                    ...item,
                    feedTitle: feed.title,
                    feedId: feed.id,
                    feedUrl: feed.url
                }));
            } catch (err) {
                console.error(`Error fetching feed ${feed.url}:`, err);
                return []; // Return empty array on error to keep other feeds
            }
        });

        const results = await Promise.all(feedPromises);
        const allArticles = results.flat();

        // Sort by date (newest first)
        allArticles.sort((a, b) => new Date(b.pubDate) - new Date(a.pubDate));

        res.json(allArticles);
    } catch (err) {
        console.error('Error aggregating articles:', err);
        res.status(500).json({ error: 'Failed to fetch articles' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
