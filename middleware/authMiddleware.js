const jwt = require("jsonwebtoken");
const userModel = require("../models/userModels");

const isAuthenticated = async (req, res, next) => {
    const token = req.cookies.token;

    if (!token) {
        req.flash("error_msg", "Please login to access");
        return res.redirect("/account/login");
    }

    try {
        const decode = jwt.verify(token, process.env.JWT_SECRECT);
        const user = await userModel.findById(decode.userId)

        if (!user) {
            req.flash("error_msg", "User not found");
            return res.redirect("/account/login");
        }

        req.user = user;
        res.locals.user = user;
        next();
    } catch (error) {
        console.log("Auth error from isAuthenticated", error.messsage);
        req.flash("error_msg", "Session expired. Please login again");
        return res.redirect("/account/login");
    }

};


/* Middlware to restrict to admin only */

const isAdmin = (req, res, next) => {
   
    if (req.user && req.user.role === "Admin") {
        return next();
    }

    req.flash("error_msg", "You have no access to this page");
    return res.redirect("/account/login");
}



module.exports = { isAuthenticated, isAdmin };