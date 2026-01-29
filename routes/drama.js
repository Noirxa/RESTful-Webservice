import express from 'express';
import Drama from '../models/drama.js';

const router = express.Router();

// Helper voor item-links (HATEOAS)
const getItemLinks = (req, id) => {
    const baseUrl = `${req.protocol}://${req.get('host')}/dramas`;
    return {
        self: { href: `${baseUrl}/${id}` },
        collection: { href: baseUrl }
    };
};

// --- OPTIONS Collectie ---
router.options('/', (req, res) => {
    res.header('Allow', 'GET, POST, OPTIONS');
    res.header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.sendStatus(204);
});

// --- OPTIONS Detail ---
router.options('/:id', (req, res) => {
    res.header('Allow', 'GET, PUT, PATCH, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Methods', 'GET, PUT, PATCH, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.sendStatus(204);
});

// --- GET Collection (Extra: Paginering & Filter) ---
router.get('/', async (req, res) => {
    try {
        if (req.headers.accept !== 'application/json' && req.headers.accept !== '*/*') {
            return res.status(406).json({ error: "Only JSON is allowed" });
        }

        const limit = req.query.limit ? parseInt(req.query.limit) : undefined;
        const page = req.query.page ? parseInt(req.query.page) : 1;

        let query = Drama.find().select('title genre director image isFavorite');

        // EXTRA: Filteren op Favorites
        if (req.query.isFavorite) {
            query = query.where('isFavorite').equals(req.query.isFavorite === 'true');
        }

        // EXTRA: Paginering
        if (limit) {
            const skip = (page - 1) * limit;
            query = query.skip(skip).limit(limit);
        }

        const dramas = await query.exec();

        const countQuery = Drama.find();
        if (req.query.isFavorite) {
            countQuery.where('isFavorite').equals(req.query.isFavorite === 'true');
        }
        const totalItems = await countQuery.countDocuments();
        const totalPages = limit ? Math.ceil(totalItems / limit) : 1;

        const baseUrl = `${req.protocol}://${req.get('host')}/dramas`;
        const createPageLink = (pageNum) => {
            let link = `${baseUrl}?page=${pageNum}`;
            if (limit) link += `&limit=${limit}`;
            if (req.query.isFavorite) link += `&isFavorite=${req.query.isFavorite}`;
            if (!limit && pageNum === 1 && !req.query.isFavorite) return baseUrl;
            return link;
        };

        res.json({
            items: dramas.map(d => ({ ...d.toJSON(), _links: getItemLinks(req, d._id) })),
            _links: { self: { href: `${req.protocol}://${req.get('host')}${req.originalUrl}` }, collection: { href: baseUrl } },
            pagination: {
                currentPage: page,
                currentItems: dramas.length,
                totalPages: totalPages,
                totalItems: totalItems,
                _links: {
                    first: { page: 1, href: createPageLink(1) },
                    last: { page: totalPages, href: createPageLink(totalPages) },
                    previous: page > 1 ? { page: page - 1, href: createPageLink(page - 1) } : null,
                    next: page < totalPages ? { page: page + 1, href: createPageLink(page + 1) } : null
                }
            }
        });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// --- POST (Extra: Method Overload) ---
router.post('/', async (req, res) => {
    try {
        // EXTRA: POST Overload voor DELETE
        if (req.body._method === 'DELETE' && req.body.id) {
            const result = await Drama.findByIdAndDelete(req.body.id);
            if (!result) return res.status(404).json({ error: "Not found" });
            return res.status(204).send();
        }

        const { title, director, episodes, description } = req.body;
        if (!title || !director || !episodes || !description) {
            return res.status(400).json({ error: "Fields cannot be empty" });
        }
        const drama = await Drama.create(req.body);
        res.status(201).json({ ...drama.toJSON(), _links: getItemLinks(req, drama._id) });
    } catch (err) { res.status(400).json({ error: err.message }); }
});

// --- GET Detail (Extra: Caching / If-Modified-Since) ---
router.get('/:id', async (req, res) => {
    try {
        const drama = await Drama.findById(req.params.id);
        if (!drama) return res.status(404).json({ error: "Not found" });

        // Haal datum op en verwijder milliseconden (belangrijk voor vergelijking!)
        const lastModifiedDate = drama.updatedAt ? drama.updatedAt : new Date();
        lastModifiedDate.setMilliseconds(0);
        const lastModifiedStr = lastModifiedDate.toUTCString();

        // Check If-Modified-Since header
        const ifModifiedSince = req.header('If-Modified-Since');

        if (ifModifiedSince) {
            // Vergelijk datums
            const reqDate = new Date(ifModifiedSince);
            const dbDate = new Date(lastModifiedStr);

            if (reqDate >= dbDate) {
                // Return 304 en STOP (geen JSON sturen!)
                return res.status(304).send();
            }
        }

        res.setHeader('Last-Modified', lastModifiedStr);
        res.json({ ...drama.toJSON(), _links: getItemLinks(req, drama._id) });
    } catch (err) { res.status(404).json({ error: "Invalid ID" }); }
});

// --- PATCH (Extra: Gedeeltelijke update) ---
router.patch('/:id', async (req, res) => {
    try {
        if (req.body) {
            for (const key of Object.keys(req.body)) {
                if (req.body[key] === "" || req.body[key] === null) {
                    return res.status(400).json({ error: "Field cannot be empty" });
                }
            }
        }
        const drama = await Drama.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!drama) return res.status(404).json({ error: "Not found" });
        res.json({ ...drama.toJSON(), _links: getItemLinks(req, drama._id) });
    } catch (err) { res.status(400).json({ error: "Update failed" }); }
});

// --- PUT (Volledige update) ---
router.put('/:id', async (req, res) => {
    try {
        const { title, director, episodes, description } = req.body;
        if (!title || !director || !episodes || !description) {
            return res.status(400).json({ error: "All fields required" });
        }
        const drama = await Drama.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (!drama) return res.status(404).json({ error: "Not found" });
        res.json({ ...drama.toJSON(), _links: getItemLinks(req, drama._id) });
    } catch (err) { res.status(400).json({ error: "Update failed" }); }
});

// --- DELETE ---
router.delete('/:id', async (req, res) => {
    try {
        const result = await Drama.findByIdAndDelete(req.params.id);
        if (!result) return res.status(404).json({ error: "Not found" });
        res.status(204).send();
    } catch (err) { res.status(500).json({ error: "Delete failed" }); }
});

export default router;