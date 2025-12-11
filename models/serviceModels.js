const mongoose = require("mongoose");
const slugify = require("slugify");

const serviceSchema = new mongoose.Schema({
    thumbnail1: { type: String, required: true }, //	696 × 329
    thumbnail2: { type: String }, // 	696 × 329
    title: { type: String, required: true },
    overview: { type: String, required: true },
    keyFeatures: {
        type: [String],
        validate: [arr => arr.length <= 6, "Maximum 6 key features allowed"]
    },

    relatedImage1: { type: String },
    relatedImage2: { type: String },
    whyChooseUsDescription: { type: String },
    whyChooseUsPoints: {
        type: [String],
        validate: [arr => arr.length <= 7, "Maximum 7 whyChooseUs points allowed"]
    },

    relatedImage3: { type: String },
    relatedImage4: { type: String },
    excerpt: { type: String },
    // excerptPoints: [{ type: String, maxlength: 3 }], // Max 3 bullet points
    excerptPoints: {
        type: [String],
        validate: [arr => arr.length <= 3, "Maximum 3 excerpt points allowed"]
    },
    featuredImage: { type: String },
    slug: { type: String, unique: true }
}, { timestamps: true });

serviceSchema.pre("save", function (next) {
    if (!this.slug) {
        this.slug = slugify(this.title, { lower: true, strict: true });
    }
    next();
});

module.exports = mongoose.model("Service", serviceSchema);
