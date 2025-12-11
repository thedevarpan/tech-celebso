const express = require("express");
const router = express.Router();
const { addBlogs, showBlog, editBlog, renderEditBlog, deleteBlog} = require("../controllers/adminBlogController")
const blogImageUpload = require("../middleware/blogImageCloudinary");
const { isAuthenticated, isAdmin } = require("../middleware/authMiddleware");



// Render Add Blog Page
router.get("/add-blog", isAuthenticated, isAdmin, (req, res) => {
    res.render("admin/add-blog");
});

// Add Blog (with Cloudinary Upload)
router.post(
    "/add-blog",
    isAuthenticated,
    isAdmin,
    blogImageUpload.fields([
        { name: "thumbnail", maxCount: 1 },
        { name: "relatedImg1", maxCount: 1 },
        { name: "relatedImg2", maxCount: 1 },
    ]),
    addBlogs
);

// Show All Blogs (Paginated)
router.get("/all-blogs", isAuthenticated, isAdmin, showBlog);


// Render Edit Blog page (EJS)
router.get("/edit-blog/:id", isAuthenticated, isAdmin, renderEditBlog);

// Handle Edit Blog (with Cloudinary upload for all 3 images)
router.post(
    "/edit-blog/:id",
    isAuthenticated,
    isAdmin,
    blogImageUpload.fields([
        { name: "thumbnail", maxCount: 1 },
        { name: "relatedImg1", maxCount: 1 },
        { name: "relatedImg2", maxCount: 1 },
    ]),
    editBlog
);

router.delete("/delete-blog/:id", isAuthenticated, isAdmin, deleteBlog);


module.exports = router;