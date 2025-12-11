const express = require("express");
const router = express.Router();
const {isAuthenticated, isAdmin } = require("../middleware/authMiddleware");
const { addProject, editProject, deleteProject } = require("../controllers/adminProjectController");
const upload = require("../middleware/projectUpload");
const projectModel = require("../models/projectModels");


// Show Add Project Page
router.get("/add-project", (req, res) => {
    res.render("admin/add-project");
});

// Create Project
router.post(
    "/add-project",
    isAuthenticated,
    isAdmin,
    upload.fields([
        { name: "thumbnail1", maxCount: 1 },
        { name: "thumbnail2", maxCount: 1 },
        { name: "relatedImages", maxCount: 3 },
    ]),
    addProject
);

//All projects


// All Projects (Paginated)
router.get("/all-projects", isAuthenticated, isAdmin, async (req, res) => {
    try {
        let page = parseInt(req.query.page) || 1;
        let limit = 5; // Har page pe kitne projects dikhaane hain
        let skip = (page - 1) * limit;

        const totalProjects = await projectModel.countDocuments();
        const projects = await projectModel
            .find()
            .sort({ updatedAt: -1 }) // Latest modified first
            .skip(skip)
            .limit(limit);

        const totalPages = Math.ceil(totalProjects / limit);

        res.render("admin/project-list", {
            projects,
            currentPage: page,
            totalPages,
            limit,
        });
    } catch (err) {
        console.error(err);
        res.render("admin/project-list", {
            projects: [],
            currentPage: 1,
            totalPages: 1,
            limit: 5,
            error: "Failed to fetch projects.",
        });
    }
});


// Delete Project
router.delete(
    "/delete-project/:id",
    isAuthenticated,
    isAdmin,
    deleteProject
);


router.get("/edit-project/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
        const project = await projectModel.findById(req.params.id);
        if (!project) {
            req.flash("error_msg", "Project not found.");
            return res.redirect("/admin/projects/all-projects");
        }
        res.render("admin/edit-project", { project });
    } catch (err) {
        console.error(err);
        req.flash("error_msg", "Something went wrong.");
        res.redirect("/admin/projects/all-projects");
    }
});


router.post(
    "/edit-project/:id",
    isAuthenticated,
    isAdmin,
    upload.fields([
        { name: "thumbnail1", maxCount: 1 },
        { name: "thumbnail2", maxCount: 1 },
        { name: "relatedImages", maxCount: 3 },
    ]),
    editProject
);

module.exports = router;
