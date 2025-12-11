const express = require("express");
const router = express.Router();
const { createCaseStudy, editCaseStudy } = require("../controllers/adminCaseStudyController");
const uploadCaseStudyImages = require("../middleware/caseStudyCloudinary");
const caseStudyModels = require("../models/caseStudyModels");
const { isAuthenticated, isAdmin } = require("../middleware/authMiddleware");


router.get("/create-case-study", isAuthenticated, isAdmin, (req, res) => {
    res.render("admin/create-casestudy");
});

router.post(
    "/create-case-study", isAuthenticated, isAdmin,
    uploadCaseStudyImages.fields([
        { name: "featuredImage", maxCount: 1 },
        { name: "companyLogo", maxCount: 1 },
        { name: "downloadPdf", maxCount: 1 },
        { name: "downloadDocs", maxCount: 1 },
        { name: "relatedImage1", maxCount: 1 },
        { name: "relatedImage2", maxCount: 1 },
    ]),
    createCaseStudy
);


router.get("/all-case-study", isAuthenticated, isAdmin, async (req, res) => {
    try {
        const caseStudies = await caseStudyModels.find().sort({ createdAt: -1 });
        res.render("admin/all-casestudy", { caseStudies });
    } catch (err) {
        console.error(err);
        req.flash("error_msg", "Failed to fetch case studies.");
        res.redirect("/admin");
    }
});


router.get("/edit-case-study/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
        const caseStudy = await caseStudyModels.findById(req.params.id);
        if (!caseStudy) {
            req.flash("error_msg", "Case study not found.");
            return res.redirect("/admin");
        }
        res.render("admin/edit-casestudy", { caseStudy });
    } catch (err) {
        console.error(err);
        req.flash("error_msg", "Failed to fetch case study.");
        res.redirect("/admin");
    }
});

router.post(
    "/edit-case-study/:id", isAuthenticated, isAdmin,
    uploadCaseStudyImages.fields([
        { name: "featuredImage", maxCount: 1 },
        { name: "companyLogo", maxCount: 1 },
        { name: "downloadPdf", maxCount: 1 },
        { name: "downloadDocs", maxCount: 1 },
        { name: "relatedImage1", maxCount: 1 },
        { name: "relatedImage2", maxCount: 1 },
    ]),
    editCaseStudy
);

module.exports = router;
