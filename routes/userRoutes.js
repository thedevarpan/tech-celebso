const express = require("express");
const router = express.Router()
const { body, validationResult } = require("express-validator");
const { handleSignup, handleLogin, showUser, editUser, deleteUser } = require("../controllers/userController");
const userModels = require("../models/userModels");
const { isAuthenticated, isAdmin } = require("../middleware/authMiddleware");


/* User signup */
router.get("/signup", (req, res) => {
    res.render("admin/signup")
})

/* Post request for signup */
router.post("/signup",
    [
        body("email").notEmpty().withMessage("Email is required")
            .isEmail().withMessage("Enter a valid email")
            .isLength({ min: 6, max: 100 }).withMessage("Enter a valid email"),

        body("password").notEmpty().withMessage("Password is required")
            .isLength({ min: 6 }).withMessage("Password must be at least 6 charecter")
            .isLength({ max: 32 }).withMessage("32 Charecter exceeded"),

        body("confpassword").notEmpty().withMessage("Confirm password is required")
            .custom((value, { req }) => {
                if (value !== req.body.password) {
                    throw new Error("Passwords do not match");
                }
                return true;
            }),
    ],

    handleSignup
);


/* User login */
router.get("/login", (req, res) => {
    res.render("admin/login")
})

/* Post request for signup */
router.post("/login",
    [
        body("email").notEmpty().withMessage("Email is required")
            .isEmail().withMessage("Enter a valid email")
            .isLength({ min: 6, max: 100 }).withMessage("Enter a valid email"),

        body("password").notEmpty().withMessage("Password is required")
            .isLength({ min: 6 }).withMessage("Password must be at least 6 charecter")
            .isLength({ max: 32 }).withMessage("32 Charecter exceeded"),
    ],
    handleLogin
);

/* Render user page */
router.get("/show-user", isAuthenticated, isAdmin, showUser );

/* Render edit user */
router.get("/edit-user/:id", isAuthenticated, isAdmin, async (req, res) => {
    const user = await userModels.findById(req.params.id);
    if (!user) return res.redirect("/account/show-user");
    res.render("admin/edit-user", { user });
});

/* Edit user */
router.put("/edit-user/:id", isAuthenticated, isAdmin, editUser)

/* Delete the user */
router.post("/delete-user/:id", isAuthenticated, isAdmin, deleteUser);

module.exports = router;

