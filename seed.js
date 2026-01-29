import 'dotenv/config';
import mongoose from 'mongoose';
import Drama from './models/drama.js';

const seedData = [
    { title: "Taxi Driver", genre: "Action", director: "Park", episodes: 16, description: "Justice" },
    { title: "Move to Heaven", genre: "Drama", director: "Kim", episodes: 10, description: "Trauma" },
    { title: "My Name", genre: "Crime", director: "Kim", episodes: 8, description: "Revenge" },
    { title: "Signal", genre: "Thriller", director: "Kim", episodes: 16, description: "Mystery" },
    { title: "Kingdom", genre: "Horror", director: "Kim", episodes: 12, description: "Zombies" }
];

const runSeeder = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        await Drama.deleteMany({});
        await Drama.insertMany(seedData);
        console.log("Database succesvol gevuld! ");
        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

runSeeder();