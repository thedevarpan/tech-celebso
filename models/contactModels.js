const mongoose = require("mongoose");

const contactFormSchema = new mongoose.Schema({
    fullname: { type: String, required: true },
    email: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    company: { type: String, default: "" },
    services: { type: [String], default: [] },
    message: { type: String, required: true, trim: true },
    formSource: { type: String, enum: ["home-page", "contact-page"], required: true },
    isResolved: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model("Contact", contactFormSchema);
