const userModel = require("../models/userModels");
const { body, validationResult } = require("express-validator");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userModels = require("../models/userModels");


/* Handle user signup*/
const handleSignup = async (req, res) => {
    console.log(userModel)
    const { email, password, confpassword } = req.body;

    /* Check the validation error */
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
        const errorMessages = errors.array().map(err => err.msg);
        req.flash("error_msg", errorMessages.join(" | "));
        return res.redirect("/account/signup");
    }

    /* Match the passwords */
    if (password !== confpassword) {
        req.flash("error_msg", "Passwords doesn't match");
        return res.redirect("/account/signup");
    }

    try {

        /* Check user is exist or not */
        const existingUser = await userModel.findOne({ email });

        if (existingUser) {
            req.flash("error_msg", "Email already registered");
            return res.redirect("/account/signup");
        }

        const hashPassword = await bcrypt.hash(password, 10); //Hash the password

        /* Create the user */
        const newUser = new userModel({
            email,
            password: hashPassword,
            role: "User",
        });

        await newUser.save();
        req.flash("success_msg", "Signup successful. You can now login.");
        return res.redirect("/account/login");


    } catch (error) {
        console.error(error.message);
        req.flash("error_msg", "Something went wrong. Please try again.");
        return res.redirect("/account/signup");
    }

}


/* Handle user log in*/
const handleLogin = async (req, res) => {
    const errors = validationResult(req);

    /* Check the errors */
    if (!errors.isEmpty()) {
        const errorMessages = errors.array().map(err => err.msg);
        req.flash("error_msg", errorMessages.join(" | "));
        return res.redirect("/account/login");
    }

    /* Take the input */
    const { email, password, remember } = req.body;
    try {
        const findUser = await userModel.findOne({ email });

        if (!findUser) {
            req.flash("error_msg", "Invalid email or password");
            return res.redirect("/account/login");
        }

        const isPasswordValid = await bcrypt.compare(password, findUser.password);

        if (!isPasswordValid) {
            req.flash("error_msg", "Invalid email or password");
            return res.redirect("/account/login");
        }

        if (!findUser.isVerified) {
            req.flash("error_msg", "Account not verified yet");
            return res.redirect("/account/login");
        }

        let token;

        if (remember) {
            token = jwt.sign({ userId: findUser._id }, process.env.JWT_SECRECT, {
                expiresIn: "180d",
            });
        } else {
            token = jwt.sign({ userId: findUser._id }, process.env.JWT_SECRECT, {
                expiresIn: "1m",
            });
        }

        /* Set cookie */
        const cookieMaxAge = remember ? 24 * 60 * 60 * 1000 : 60 * 60 * 1000;
        res.cookie("token", token, { httpOnly: false, secure: false, sameSite: "strict", maxAge: cookieMaxAge });
        res.redirect("/admin/dashboard");


    } catch (error) {
        console.error(error.message);
        req.flash("error_msg", "Something went wrong. Please try again.");
        return res.redirect("/account/login");
    }

}


/* Display all user */
const showUser = async (req, res) => {
    try {
        const allUsers = await userModel.find();
        res.render("admin/user-list", { allUsers });

    } catch (error) {
        console.log(error)
        console.error("Error fetching users:", error.message);
        req.flash("error_msg", "Failed to load users");
        res.redirect("/admin/dashboard");
    }
}

/* Edit user */
const editUser = async (req, res) => {
    const { password } = req.body;
    try {
        if (!password) {
            req.flash("error_msg", "Password is required");
            return res.redirect("/account/show-user")
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        await userModels.findByIdAndUpdate(req.params.id, { password: hashedPassword });
        req.flash("success_msg", "Password updated successfully");
        return res.redirect("/account/show-user");

    } catch (error) {
        console.log(error);
        console.error(error.message);
        req.flash("error_msg", "Something went wrong");
        res.redirect("/account/show-user");

    }
}

/* Delete the user */
const deleteUser = async (req, res) => {
    try {
        const deletedUser = await userModel.findByIdAndDelete(req.params.id)

        if (!deleteUser) {
            req.flash("error_msg", "User not found");
            return res.redirect("/account/show-user");
        }
        req.flash("success_msg", "User deleted successfully");
        return res.redirect("/account/show-user");


    } catch (error) {
        console.log(error)
        req.flash("error_msg", "Unexpeted error to delete the user");
        return res.redirect("/account/show-user");
    }
}


module.exports = { handleSignup, handleLogin, showUser, editUser, deleteUser }; 