const express = require("express");
const router = express.Router();
const { handleContactForm, getService, getServiceDetails, getProject, projectDetails, getCaseStudy, caseStudyDetails, getBlog, blogDetails, getIndexpage } = require("../controllers/indexController");
const { body, validationResult } = require("express-validator");
const multer = require("multer");
const upload = multer();

/* Render index page */
router.get("/", getIndexpage);

/* Render blog page */
router.get("/blog", getBlog);


/* Render blog details page */
router.get("/blog/blog-details/:slug", blogDetails);



/* Render service page */
router.get("/service", getService);

/* Render service details page */
router.get("/service/service-details/:slug", getServiceDetails);


/* Render portfolio page */
router.get("/project", getProject);


/* Render portfolio details page */
router.get("/project/project-details/:slug", projectDetails);


/* Render case study page */
router.get("/case-study", getCaseStudy);


/* Render case study details page */
router.get("/case-study/case-study-details/:slug", caseStudyDetails);

/* Render career page */
router.get("/career", (req, res) => {
    res.render("career");
});


/* Render career details page */
router.get("/career/details", (req, res) => {
    res.render("career-details");
});


/* Render about us page */
router.get("/about", (req, res) => {
    res.render("about");
});

/* Render faq page */
router.get("/faq", (req, res) => {
    res.render("faq");
});

/* Render our team page */
router.get("/team", (req, res) => {
    res.render("team");
});


/* Render contact page */
router.get("/contact", (req, res) => {
    res.render("contact");
});




router.post(
    "/contact",
    upload.none(), // <--- Add this to handle FormData properly
    [
        body("fullname").notEmpty().withMessage("Fullname is required").isLength({ min: 3 }).withMessage("Name must be at least 3 characters"),
        body("email").isEmail().withMessage("Enter a valid email"),
        body("phone").isMobilePhone().withMessage("Enter a valid phone number"),
        body("message").isLength({ min: 15 }).withMessage("Message must be at least 15 characters")
    ],
    handleContactForm
);
module.exports = router;