const Service = require("../models/serviceModels");
const cloudinary = require("../config/cloudinaryConfig");
const slugify = require("slugify");


const getAllServices = async (req, res) => {
    try {
        const services = await Service.find().sort({ createdAt: -1 });
        res.render("admin/all-services", { services });
    } catch (err) {
        console.error(err);
        req.flash("error_msg", "Failed to fetch services.");
        res.redirect("/admin");
    }
};


const createService = async (req, res) => {
    try {
        const {
            title,
            overview,
            keyFeatures,
            whyChooseUsDescription,
            whyChooseUsPoints,
            excerpt,
            excerptPoints
        } = req.body;

        const images = req.uploadedImages; // from middleware

        await Service.create({
            title,
            overview,
            keyFeatures: keyFeatures?.filter(f => f.trim() !== ""),
            whyChooseUsDescription,
            whyChooseUsPoints: whyChooseUsPoints?.filter(p => p.trim() !== ""),
            excerpt,
            excerptPoints: excerptPoints?.filter(p => p.trim() !== ""),
            thumbnail1: images.thumbnail1,
            thumbnail2: images.thumbnail2,
            relatedImage1: images.relatedImage1,
            relatedImage2: images.relatedImage2,
            relatedImage3: images.relatedImage3,
            relatedImage4: images.relatedImage4,
            featuredImage: images.featuredImage
        });

        req.flash("success_msg", "Service created successfully!");
        res.redirect("/admin/services/all-services");
    } catch (err) {
        console.error(err);
        req.flash("error_msg", "Something went wrong.");
        res.redirect("/admin/services/all-services");
    }
};




// Delete service and associated images
const deleteService = async (req, res) => {
    try {
        const service = await Service.findById(req.params.id);

        if (!service) {
            req.flash("error_msg", "Service not found.");
            return res.redirect("/admin/services/all-services");
        }

        // Delete all associated images from Cloudinary
        if (service.images && service.images.length > 0) {
            for (const img of service.images) {
                if (img.public_id) {
                    await cloudinary.uploader.destroy(img.public_id);
                }
            }
        }

        // Delete service from DB
        await Service.findByIdAndDelete(req.params.id);

        req.flash("success_msg", "Service and images deleted successfully!");
        res.redirect("/admin/services/all-services");

    } catch (err) {
        console.error(err);
        req.flash("error_msg", "Failed to delete service.");
        res.redirect("/admin/services/all-services");
    }
};


const editService = async (req, res) => {
    try {
        const { id } = req.params;
        let service = await Service.findById(id);
        if (!service) {
            req.flash("error_msg", "Service not found.");
            return res.redirect("/admin/services/all-services");
        }

        // Update text fields
        const oldTitle = service.title;
        service.title = req.body.title || service.title;
        service.overview = req.body.overview || service.overview;
        service.keyFeatures = req.body.keyFeatures?.filter(f => f.trim() !== "") || service.keyFeatures;
        service.whyChooseUsDescription = req.body.whyChooseUsDescription || service.whyChooseUsDescription;
        service.whyChooseUsPoints = req.body.whyChooseUsPoints?.filter(p => p.trim() !== "") || service.whyChooseUsPoints;
        service.excerpt = req.body.excerpt || service.excerpt;
        service.excerptPoints = req.body.excerptPoints?.filter(p => p.trim() !== "") || service.excerptPoints;


        // **Update slug if title changed**
        if (req.body.title && req.body.title !== oldTitle) {
            service.slug = slugify(req.body.title, { lower: true, strict: true });
        }


        // Update images only if new ones uploaded
        const images = req.uploadedImages || {};
        if (images.thumbnail1) service.thumbnail1 = images.thumbnail1;
        if (images.thumbnail2) service.thumbnail2 = images.thumbnail2;
        if (images.relatedImage1) service.relatedImage1 = images.relatedImage1;
        if (images.relatedImage2) service.relatedImage2 = images.relatedImage2;
        if (images.relatedImage3) service.relatedImage3 = images.relatedImage3;
        if (images.relatedImage4) service.relatedImage4 = images.relatedImage4;
        if (images.featuredImage) service.featuredImage = images.featuredImage;

        await service.save();

        req.flash("success_msg", "Service updated successfully!");
        res.redirect("/admin/services/all-services");
    } catch (error) {
        console.error(error);
        req.flash("error_msg", "Failed to update service.");
        res.redirect("/admin/services/all-services");
    }
};

module.exports = { createService, getAllServices, editService, deleteService };
