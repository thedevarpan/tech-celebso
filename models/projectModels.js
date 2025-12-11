const mongoose = require("mongoose");
const slugify = require("slugify");

const projectSchema = new mongoose.Schema(
    {
        // Main Title / Project Name
        projectname: {
            type: String,
            required: true,

        },

        projectUrl: {
            type: String,
            required: true,
        },

        // Auto-generated Slug from projectname
        slug: {
            type: String,
            unique: true,
            index: true,
        },

        // Thumbnails
        thumbnail1: {
            url: { type: String, required: true },
            public_id: { type: String, required: true },
        },
        thumbnail2: {
            url: { type: String, required: true },
            public_id: { type: String, required: true },
        },

        // Enum based fields
        industry: {
            type: String,
            enum: ["Web", "Mobile", "Software", "AI", "Marketing", "Other"],
            required: true,
        },
        solution: {
            type: String,
            enum: ["Website", "App", "E-Commerce", "CRM", "Branding", "Other"],
            required: true,
        },

        // Client Info
        clientName: {
            type: String,
            required: true,
        },

        completedDate: {
            type: Date,
            required: true,
        },

        // Project Details
        clientNeeds: {
            type: String,
            required: true,
        },
        ourApproach: {
            type: String,
            required: true,
        },
        servicesProvided: {
            type: String,
            required: true,
        },

        // Bullet Points (Max 4)
        servicePoints: {
            type: [String],
            validate: {
                validator: (arr) => arr.length <= 4,
                message: "Maximum 4 bullet points allowed.",
            },
        },

        // Challenges
        challenges: {
            type: String,
        },

        // Related Images (Max 3)
        relatedImages: [
            {
                url: { type: String, required: true },
                public_id: { type: String, required: true },
            },
        ],

        // Result with Max 10 LI Points
        result: {
            type: [String],
            validate: {
                validator: (arr) => arr.length <= 10,
                message: "Maximum 10 result points allowed.",
            },
        },

        // Client Review
        clientReview: {
            type: String,
        },

        // Status
        status: {
            type: String,
            enum: ["Published", "Draft"],
            default: "Draft",
        },
    },
    { timestamps: true }
);

// Auto generate slug before saving
projectSchema.pre("save", function (next) {
    if (this.isModified("projectname")) {
        this.slug = slugify(this.projectname, { lower: true, strict: true });
    }
    next();
});

module.exports = mongoose.model("Project", projectSchema);
