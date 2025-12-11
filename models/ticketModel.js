// models/Ticket.js

const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema({
    eventId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Event",
        required: true,
    },
    ticketName: {
        type: String,
        required: true,
    },
    ticketPrice: {
        type: Number,
        required: true,
    },
    ticketQuantity: {
        type: Number,
        required: true,
    },
    maxTicketsPerUser: {
        type: Number,
        default: 1,
    },
    totalSold: {
        type: Number,
        default: 0,
    },
    bookingStartDate: {
        type: Date,
        required: true,
    },
    bookingEndDate: {
        type: Date,
        required: true,
    },
}, {
    timestamps: true
});

ticketSchema.virtual("remaining").get(function () {
    return this.ticketQuantity - this.totalSold;
});

module.exports = mongoose.model("Ticket", ticketSchema);
