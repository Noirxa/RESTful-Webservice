// import mongoose from "mongoose";
//
// const dramaSchema = new mongoose.Schema({
//     title: { type: String, required: true },
//     genre: { type: String, required: true },
//     director: { type: String, required: true },
//     episodes: { type: String, required: true }, // String voor de checker
//     description: { type: String }
// }, {
//     toJSON: {
//         virtuals: true,
//         versionKey: false,
//         transform: (doc, ret) => {
//             ret._links = {
//                 self: { href: `http://${process.env.HOST}/dramas/${ret._id}` },
//                 collection: { href: `http://${process.env.HOST}/dramas` }
//             };
//             delete ret._id;
//         }
//     }
// });
//
// export default mongoose.model("Drama", dramaSchema);

import mongoose from "mongoose";

const dramaSchema = new mongoose.Schema({
    title: { type: String, required: true },
    genre: { type: String, required: true },
    director: { type: String, required: true },
    episodes: { type: String, required: true },
    description: { type: String }
});

export default mongoose.model("Drama", dramaSchema);