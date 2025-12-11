const mongoose = require("mongoose");
const slugify = require("slugify");

const caseStudySchema = new mongoose.Schema(
    {
        featuredImage: {
            public_id: { type: String, required: true },
            url: { type: String, required: true },
        },
        companyLogo: {
            public_id: { type: String, required: true },
            url: { type: String, required: true },
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        organicTraffic: {
            type: String, // e.g., "150%"
            required: false,
        },
        onlineRevenue: {
            type: String, // e.g., "$20,000/month"
            required: false,
        },
        slug: {
            type: String,
            unique: true,
        },
        category: {
            type: String,
            required: true,
        },
        clients: {
            type: String,
            required: true,
        },
        location: {
            type: String,
            required: false,
        },
        date: {
            type: Date,
            required: true,
        },
        downloadPdf: {
            public_id: { type: String },
            url: { type: String },
        },
        downloadDocs: {
            public_id: { type: String },
            url: { type: String },
        },
        note: {
            type: String,
        },
        clientOverview: {
            type: String,
            required: true,
        },
        challenges: {
            type: String,
            required: true,
        },
        outcomes: {
            type: [String], // Max 4 bullet points
            validate: [arrayLimit, "{PATH} exceeds the limit of 4"],
        },
        keyTakeaway: {
            type: String,
        },
        relatedImage1: {
            public_id: { type: String },
            url: { type: String },
        },
        relatedImage2: {
            public_id: { type: String },
            url: { type: String },
        },
        status: {
            type: String,
            enum: ["Published", "Draft"],
            default: "Draft",
        },
    },
    { timestamps: true }
);

// Validate max 4 outcomes
function arrayLimit(val) {
    return val.length <= 4;
}

// Generate slug before saving
caseStudySchema.pre("save", function (next) {
    if (this.isModified("title")) {
        this.slug = slugify(this.title, { lower: true, strict: true });
    }
    next();
});

module.exports = mongoose.model("CaseStudy", caseStudySchema);
