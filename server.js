const express = require('express');
const axios = require('axios');
const path = require('path');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(express.static(__dirname));

const commentsDb = {};

// Your personal GIPHY API Key
const GIPHY_API_KEY = 'OgpNcSyJLxBSE1KxKZPVa3rdCXEjpypK';

app.get('/api/gifs', async (req, res) => {
    const query = req.query.q || 'funny';
    const limit = req.query.limit || 24;

    try {
        const response = await axios.get(`https://api.giphy.com/v1/gifs/search`, {
            params: {
                api_key: GIPHY_API_KEY,
                q: query,
                limit: limit
            }
        });

        const gifs = response.data.data.map(item => ({
            id: item.id,
            title: item.title || `${query.toUpperCase()} GIF`,
            description: item.slug ? item.slug.replace(/-/g, ' ') : 'Animated GIF',
            url: item.images.fixed_height.url
        }));

        res.json(gifs);
    } catch (error) {
        console.error("GIPHY API Error:", error.message);
        res.status(500).json({ error: "Could not fetch GIFs from GIPHY" });
    }
});

app.get('/api/comments/:gifId', (req, res) => {
    const { gifId } = req.params;
    res.json(commentsDb[gifId] || []);
});

app.post('/api/comments/:gifId', (req, res) => {
    const { gifId } = req.params;
    const { user, text } = req.body;

    if (!text || !user) return res.status(400).json({ error: 'User and text required' });

    if (!commentsDb[gifId]) commentsDb[gifId] = [];

    const newComment = { user, text, date: new Date().toLocaleTimeString() };
    commentsDb[gifId].push(newComment);

    res.json({ success: true, comments: commentsDb[gifId] });
});

app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => {
    console.log(`GIF Central running at http://localhost:${PORT}`);
});