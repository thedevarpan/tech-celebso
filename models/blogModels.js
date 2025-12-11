const mongoose = require("mongoose");
const slugify = require("slugify");

const blogSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true,
    },
    slug: {
        type: String,
        required: true,
        unique: true,
    },
    content: {
        type: String,
        required: true,
    },
    category: {
        type: String,
        required: true,
        enum: ["Tech", "Design", "Marketing", "AI", "Tutorial", "Business"],
    },
    tags: {
        type: [String],
        default: [],
    },
    thumbnail: {
        public_id: String,
        url: String,
    },
    relatedImg1: {
        public_id: String,
        url: String,
    },
    relatedImg2: {
        public_id: String,
        url: String,
    },
    author: {
        type: String,
        default: "Veer Singh",
    },
    comments: [
        {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Comment",
        },
    ],
    quotes: {
        type: String,
    },

    status: {
        type: String,
        enum: ["Published", "Draft"],
        default: "Draft",
        required: true,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
   
});

// Auto-update updatedAt
blogSchema.pre("save", function (next) {
    this.updatedAt = new Date();
    next();
});

// Generate Unique Slug
const randomString = () => Math.random().toString(36).substr(2, 4);

blogSchema.pre("validate", async function (next) {
    if (!this.isModified("title")) return next();

    const baseSlug = slugify(this.title, { lower: true, strict: true });
    let finalSlug = baseSlug;
    let exists = await mongoose.models.Blog.findOne({ slug: finalSlug });

    while (exists) {
        finalSlug = `${baseSlug}-${randomString()}`;
        exists = await mongoose.models.Blog.findOne({ slug: finalSlug });
    }

    this.slug = finalSlug;
    next();
});

module.exports = mongoose.model("Blog", blogSchema);
