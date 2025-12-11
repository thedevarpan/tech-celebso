const mongoose = require("mongoose")

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        unique: true,
        trim: true,
    },

    email: {
        type: String,
        unique: true,
        required: true,
        lowercase: true,
        trim: true,
    },

    password: {
        type: String,
        required: true,
    },

    role: {
        type: String,
        required: true,
        enum: ["Admin", "User"],
        // default: "User"
    },

    isVerified: {
        type: Boolean,
        default: false,
    },

    otp: {
        code: String,
        expiresAt: Date,
    },

    resetPasswordToken: String,
    resetPasswordExpires: Date,

}, { timestamps: true });


userSchema.pre("validate", async function(next){
    if (!this.isModified("email")) return next();

    const email = this.email.split("@")[0].toLowerCase().replace(/\s+/g, "");
    let baseUsername = email;
    let finalUsername = baseUsername;
    
    let userExists = await mongoose.models.User.findOne({ username: finalUsername });


    while (userExists) {
        finalUsername = `${baseUsername}${Math.floor(1000 + Math.random() * 9000)}`;
        userExists = await mongoose.models.User.findOne({ username: finalUsername });
    }

    this.username = finalUsername;
    next();
});

module.exports = mongoose.model("User", userSchema);
