// models/Event.js

const mongoose = require("mongoose");
const slugify = require("slugify");

const eventSchema = new mongoose.Schema({
    eventName: {
        type: String,
        required: true,
        trim: true,
    },
    eventDescription: {
        type: String,
        required: true,
    },
    eventVenue: {
        type: String,
        required: true,
    },
    eventDate: {
        type: Date,
        required: true,
    },
    eventTime: {
        type: String,
        required: true,
    },
    eventBanner: {
        filename: String,      // For local storage (can be public_id & URL for Cloudinary later)
        path: String
    },
    slug: {
        type: String,
        unique: true
    },
    status: {
        type: String,
        enum: ["draft", "active", "expired"],
        default: "draft"
    }
}, {
    timestamps: true
});

// Generate slug from name
eventSchema.pre("save", function (next) {
    if (this.isModified("eventName")) {
        this.slug = slugify(this.eventName, { lower: true, strict: true });
    }
    next();
});

module.exports = mongoose.model("Event", eventSchema);
