import express from 'express';
import connectDB from './database/db.js';
import dramaRoutes from './routes/drama.js';

const app = express();

// Verbinden met MongoDB
connectDB();

// Middleware voor JSON
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Minimale Globale CORS (voorkomt "too many headers" bij GET)
app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    next();
});

// Routes koppelen
app.use('/dramas', dramaRoutes);

const port = process.env.EXPRESS_PORT || 8000;
app.listen(port, () => console.log(`Server draait op poort ${port}`));