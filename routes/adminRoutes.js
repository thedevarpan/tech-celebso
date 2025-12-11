const express = require("express");
const router = express.Router();
const { addBlogs, showBlog, userQuery, toggleContactStatus, deleteQuery, addEvent, showEvent} = require("../controllers/adminController")
const upload = require("../middleware/multer");
const eventMulter = require("../middleware/eventMulter");
const { isAuthenticated, isAdmin } = require("../middleware/authMiddleware");
const contactModels = require("../models/contactModels");



/* Render dashboard */
router.get("/dashboard", isAuthenticated, isAdmin, (req, res) => {
    res.render("admin/dashboard")
});


/* Get all contact details by user */
router.get("/user-query", isAuthenticated, isAdmin, userQuery);

/* View the user query */
router.get("/view-query/:id", async (req, res) => {
    try {
        const query = await contactModels.findById(req.params.id);
        if (!query) {
            req.flash("error_msg", "User query not found");
            return res.render("/admin/user-query");
        }
        res.render("admin/view-query", { query });
    } catch (error) {
        console.error("Error fetching user query:", error.message);
        req.flash("error_msg", "Error fetching user query");
        res.redirect("/admin/user-query");
    }
})

/* Toggle user quary resolved or not status */
router.get("/toggle-contact-status/:id", isAuthenticated, isAdmin, toggleContactStatus);

/* Delete user quary */
router.post("/delete-query/:id", isAuthenticated, isAdmin, deleteQuery);

/* Display all the event */
router.get("/all-event", isAuthenticated, isAdmin, showEvent);

/* Add the event */
router.get("/add-event", isAuthenticated, isAdmin, (req, res) => {
    res.render("admin/add-event");
});

/* Handle post request for add event*/
router.post("/add-event", eventMulter.single("eventBanner"), isAuthenticated, isAdmin, addEvent );

/* Add the event */
router.get("/edit-event", (req, res) => {
    res.render("admin/edit-event");
});





// Render Edit Page


module.exports = router;