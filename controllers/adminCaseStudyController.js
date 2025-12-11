const caseStudyModels = require("../models/caseStudyModels");
const CaseStudy = require("../models/caseStudyModels");
const { uploadToCloudinary } = require("../middleware/caseStudyCloudinary");


// Create Case Study
const createCaseStudy = async (req, res) => {
    try {
        let {
            title,
            clientOverview,
            challenges,
            outcomes,
            keyTakeaway,
            slug,
            category,
            clients,
            location,
            date,
            note,
            organicTraffic,
            onlineRevenue,
            status,
        } = req.body;

        // Normalize outcomes to array
        outcomes = Array.isArray(outcomes) ? outcomes.filter(Boolean) : [outcomes].filter(Boolean);

        // File uploads from Cloudinary (multer-storage-cloudinary)
        const featuredImage = req.files?.featuredImage?.[0]
            ? {
                public_id: req.files.featuredImage[0].filename,
                url: req.files.featuredImage[0].path,
            }
            : null;

        const companyLogo = req.files?.companyLogo?.[0]
            ? {
                public_id: req.files.companyLogo[0].filename,
                url: req.files.companyLogo[0].path,
            }
            : null;

        const downloadPdf = req.files?.downloadPdf?.[0]
            ? {
                public_id: req.files.downloadPdf[0].filename,
                url: req.files.downloadPdf[0].path,
            }
            : null;

        const downloadDocs = req.files?.downloadDocs?.[0]
            ? {
                public_id: req.files.downloadDocs[0].filename,
                url: req.files.downloadDocs[0].path,
            }
            : null;

        const relatedImage1 = req.files?.relatedImage1?.[0]
            ? {
                public_id: req.files.relatedImage1[0].filename,
                url: req.files.relatedImage1[0].path,
            }
            : null;

        const relatedImage2 = req.files?.relatedImage2?.[0]
            ? {
                public_id: req.files.relatedImage2[0].filename,
                url: req.files.relatedImage2[0].path,
            }
            : null;

        await CaseStudy.create({
            title,
            clientOverview,
            challenges,
            outcomes,
            keyTakeaway,
            featuredImage,
            companyLogo,
            slug,
            category,
            clients,
            location,
            date,
            downloadPdf,
            downloadDocs,
            note,
            organicTraffic,
            onlineRevenue,
            relatedImage1,
            relatedImage2,
            status,
        });

        req.flash("success_msg", "Case study created successfully!");
        res.redirect("/admin/case-studies/create-case-study");
    } catch (err) {
        console.error(err);
        req.flash("error_msg", "Failed to create case study.");
        res.redirect("/admin/case-studies/create-case-study");
    }
};


const editCaseStudy = async (req, res) => {
    try {
        const caseStudy = await caseStudyModels.findById(req.params.id);
        if (!caseStudy) {
            req.flash("error_msg", "Case study not found.");
            return res.redirect("/admin/case-studies/all-case-study");
        }

        // Update text fields
        const fields = [
            "title", "clients", "category", "location", "date", "note",
            "clientOverview", "challenges", "keyTakeaway", "organicTraffic", "onlineRevenue"
        ];
        fields.forEach(field => {
            if (req.body[field]) caseStudy[field] = req.body[field];
        });

        // Update outcomes
        caseStudy.outcomes = req.body.outcomes || [];

        // Update files (multer-storage-cloudinary already uploaded them)
        const fileFields = [
            "featuredImage",
            "companyLogo",
            "downloadPdf",
            "downloadDocs",
            "relatedImage1",
            "relatedImage2",
        ];

        fileFields.forEach((field) => {
            if (req.files && req.files[field] && req.files[field][0]) {
                caseStudy[field] = {
                    public_id: req.files[field][0].filename,
                    url: req.files[field][0].path,
                };
            }
        });

        await caseStudy.save();
        req.flash("success_msg", "Case study updated successfully!");
        res.redirect("/admin/case-studies/all-case-study");

    } catch (err) {
        console.error(err);
        req.flash("error_msg", "Failed to update case study.");
        res.redirect("/admin/case-studies/all-case-study");
    }
};



module.exports = { createCaseStudy, editCaseStudy };