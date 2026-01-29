//
// import mongoose from 'mongoose';
//
// const dramaSchema = new mongoose.Schema({
//     title: { type: String, required: true },
//     director: { type: String, required: true },
//     description: { type: String, required: true },
//     episodes: { type: Number, required: true },
//     genre: { type: String, required: false },
//     image: { type: String, required: false },
//     // Dit veld is nodig voor je extra punt (Filteren)
//     isFavorite: { type: Boolean, default: false }
// }, {
//     // Zorgt dat virtuele velden zoals 'id' getoond worden
//     toJSON: { virtuals: true },
//     toObject: { virtuals: true }
// });
//
// const Drama = mongoose.model('Drama', dramaSchema);
//
// export default Drama;

import mongoose from 'mongoose';

const dramaSchema = new mongoose.Schema({
    title: { type: String, required: true },
    director: { type: String, required: true },
    description: { type: String, required: true },
    episodes: { type: Number, required: true },
    genre: { type: String, required: false },
    image: { type: String, required: false },
    isFavorite: { type: Boolean, default: false }
}, {
    timestamps: true, // NODIG VOOR CACHING
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

const Drama = mongoose.model('Drama', dramaSchema);
export default Drama;