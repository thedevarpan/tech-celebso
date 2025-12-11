const contactModel = require("../models/contactModels");
const { body, validationResult } = require("express-validator");
const sendConfirmationEmail = require("../utils/mailer");
const serviceModels = require("../models/serviceModels");
const projectModels = require("../models/projectModels");
const caseStudyModels = require("../models/caseStudyModels");
const blogModels = require("../models/blogModels");

const getIndexpage = async (req, res) => {
    try {
        const caseStudies = await caseStudyModels
            .find({ status: "Published" }, 'featuredImage companyLogo title organicTraffic onlineRevenue slug')
            .sort({ createdAt: -1 }) // latest first
            .limit(3); // sirf 4 hi lenge

        return res.render("index", { caseStudies });
    } catch (error) {
        console.error("Error fetching data:", error);
        return res.redirect("/");
    }
}


const getService = async (req, res) => {
    try {
        const services = await serviceModels.find({}, 'thumbnail1 title excerpt excerptPoints slug');
        console.log(services)
        res.render('service', { services });


    } catch (error) {
        console.error("Error fetching services:", error);
        res.redirect("/")
    }
}


const getServiceDetails = async (req, res) => {
    const { slug } = req.params;
    try {
        const getService = await serviceModels.findOne({ slug });

        if (!getService) {
            return res.redirect("/");
        }

        // Get previous & next based on createdAt date (or _id if preferred)
        const prevService = await serviceModels
            .findOne({ createdAt: { $lt: getService.createdAt } })
            .sort({ createdAt: -1 }); // Last one before current

        const nextService = await serviceModels
            .findOne({ createdAt: { $gt: getService.createdAt } })
            .sort({ createdAt: 1 }); // First one after current


        res.render('service-details', { service: getService, prevService, nextService });
    } catch (error) {
        console.error("Error fetching service details:", error);
        res.redirect("/");
    }
}


const getProject = async (req, res) => {
    try {
        const perPage = 4; // Number of projects per page
        const page = parseInt(req.query.page) || 1;

        // Count total documents
        const totalProjects = await projectModels.countDocuments();

        // Fetch projects with pagination
        const projects = await projectModels
            .find({}, 'projectname industry clientNeeds thumbnail1 slug')
            .skip((page - 1) * perPage)
            .limit(perPage);

        const totalPages = Math.ceil(totalProjects / perPage);

        res.render("projects", {
            projects,
            currentPage: page,
            totalPages
        });

    } catch (error) {
        console.error("Error fetching projects:", error);
        res.redirect("/");
    }
};


const projectDetails = async (req, res) => {
    try {
        const { slug } = req.params;
        const project = await projectModels.findOne({ slug });
        console.log(project)

        if (!project) {
            return res.redirect("/");
        }

        // Fetch previous project (based on _id)
        const prevProject = await projectModels.findOne({ _id: { $lt: project._id } })
            .sort({ _id: -1 });

        // Fetch next project (based on _id)
        const nextProject = await projectModels.findOne({ _id: { $gt: project._id } })
            .sort({ _id: 1 });

        res.render("project-details", { project, servicePoints: project.servicePoints, prevProject, nextProject });
    } catch (error) {
        console.error("Error fetching project details:", error);
        res.redirect("/");
    }
}


const getCaseStudy = async (req, res) => {
    try {
        const perPage = 8; // Number of case studies per page
        const page = parseInt(req.query.page) || 1;

        // Count total documents
        const totalCaseStudies = await caseStudyModels.countDocuments();

        // Fetch case studies with pagination
        const caseStudies = await caseStudyModels
            .find({}, 'featuredImage companyLogo title organicTraffic onlineRevenue slug')
            .skip((page - 1) * perPage)
            .limit(perPage);

        res.render("case-study", {
            caseStudies,
            currentPage: page,
            totalPages: Math.ceil(totalCaseStudies / perPage)
        });

    } catch (error) {
        console.error("Error fetching case studies:", error);
        res.redirect("/");
    }
}


const caseStudyDetails = async (req, res) => {
    const { slug } = req.params;
    try {
        const caseStudy = await caseStudyModels.findOne({ slug });
        if (!caseStudy) {
            return res.redirect("/");
        }

        const prevCaseStudy = await caseStudyModels.findOne({ _id: { $lt: caseStudy._id } }).sort({ _id: -1 });
        const nextCaseStudy = await caseStudyModels.findOne({ _id: { $gt: caseStudy._id } }).sort({ _id: 1 });

        res.render("case-study-details", { caseStudy, prevCaseStudy, nextCaseStudy });
    } catch (error) {
        console.error("Error fetching case study details:", error);
        res.redirect("/");
    }
}


const getBlog = async (req, res) => {
    try {
        const perPage = 6; // Number of blogs per page
        const page = parseInt(req.query.page) || 1;

        // Count total documents
        const totalBlogs = await blogModels.countDocuments({ status: "Published" });

        // Fetch blogs with pagination
        const blogs = await blogModels
            .find({ status: "Published" }, 'thumbnail category createdAt title slug')
            .skip((page - 1) * perPage)
            .limit(perPage);

        res.render("blog", {
            blogs,
            currentPage: page,
            totalPages: Math.ceil(totalBlogs / perPage)
        });

    } catch (error) {
        console.error("Error fetching blogs:", error);
        res.redirect("/");
    }
};

const blogDetails = async (req, res) => {
    const { slug } = req.params;
    try {
        const blogs = await blogModels.findOne({ slug, status: "Published" });
        if (!blogs) {
            return res.redirect("/");
        }

        const prevBlog = await blogModels.findOne({
            _id: { $lt: blogs._id },
            status: "Published"
        }).sort({ _id: -1 });


        const nextBlog = await blogModels.findOne({
            _id: { $gt: blogs._id },
            status: "Published"
        }).sort({ _id: 1 });

        return res.render("blog-details", { blogs, prevBlog, nextBlog });

    } catch (error) {
        console.error("Error fetching blog details:", error);
        res.redirect("/");
    }
}

const handleContactForm = async (req, res) => {
    const errors = validationResult(req);
    const { fullname, email, phone, message, formSource, company, services } = req.body;

    if (!errors.isEmpty()) {
        return res.status(400).json({ success: false, message: errors.array()[0].msg });
    }

    try {
        const contactInfo = new contactModel({
            fullname,
            email,
            phone,
            message,
            company: company || "",
            services: Array.isArray(services) ? services : [],
            formSource
        });

        await contactInfo.save();
        await sendConfirmationEmail({ to: email, name: fullname });

        return res.status(200).json({ success: true, message: "Thanks for contacting us! We'll get back to you soon." });
    } catch (err) {
        module.exports = { getService, getServiceDetails, handleContactForm };
        return res.status(500).json({ success: false, message: "Something went wrong." });
    }
};



module.exports = { getIndexpage, getService, getServiceDetails, getProject, projectDetails, getCaseStudy, caseStudyDetails, getBlog, blogDetails, handleContactForm };

