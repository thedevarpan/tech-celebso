const projectModel = require("../models/projectModels");
const cloudinary = require("../config/cloudinaryConfig");
const fs = require("fs");


// const addProject = async (req, res) => {
//     try {
//         // console.log(req.files); // Debugging ke liye

//         const thumbnail1File = req.files?.thumbnail1 ? req.files.thumbnail1[0] : null;
//         const thumbnail2File = req.files?.thumbnail2 ? req.files.thumbnail2[0] : null;
//         const relatedFiles = req.files?.relatedImages || [];

//         if (!thumbnail1File || !thumbnail2File) {
//             return res.render("admin/add-project", { error: "Both Thumbnails are required" });
//         }

//         const newProject = new projectModel({
//             projectname: req.body.projectname,
//             industry: req.body.industry,
//             solution: req.body.solution,
//             clientName: req.body.clientName,
//             completedDate: req.body.completedDate,
//             clientNeeds: req.body.clientNeeds,
//             ourApproach: req.body.ourApproach,
//             servicesProvided: req.body.servicesProvided,
//             servicePoints: req.body["servicePoints[]"] || [],
//             challenges: req.body.challenges || "",
//             clientReview: req.body.clientReview || "",
//             status: req.body.status || "Draft",
//             thumbnail1: { url: `/uploads/${thumbnail1File.filename}`, public_id: thumbnail1File.filename },
//             thumbnail2: { url: `/uploads/${thumbnail2File.filename}`, public_id: thumbnail2File.filename },
//             relatedImages: relatedFiles.map(file => ({
//                 url: `/uploads/${file.filename}`,
//                 public_id: file.filename,
//             })),
//             result: req.body["result[]"] || [],
//         });

//         await newProject.save();

//         res.render("admin/add-project", { success: "Project added successfully!" });
//     } catch (err) {
//         console.error(err);
//         res.render("admin/add-project", { error: "Something went wrong. Try again." });
//     }
// };



// const addProject = async (req, res) => {
//     try {
//         const thumbnail1File = req.files?.thumbnail1 ? req.files.thumbnail1[0] : null;
//         const thumbnail2File = req.files?.thumbnail2 ? req.files.thumbnail2[0] : null;
//         const relatedFiles = req.files?.relatedImages || [];

//         if (!thumbnail1File || !thumbnail2File) {
//             return res.render("admin/add-project", { error: "Both Thumbnails are required" });
//         }

//         // Upload thumbnails to Cloudinary
//         const thumbnail1Upload = await cloudinary.uploader.upload(thumbnail1File.path, {
//             folder: "projects/thumbnails",
//         });
//         const thumbnail2Upload = await cloudinary.uploader.upload(thumbnail2File.path, {
//             folder: "projects/thumbnails",
//         });

//         // Upload related images to Cloudinary
//         const relatedUploads = await Promise.all(
//             relatedFiles.map(file => cloudinary.uploader.upload(file.path, { folder: "projects/related" }))
//         );

//         // Save to DB
//         const newProject = new projectModel({
//             projectname: req.body.projectname,
//             industry: req.body.industry,
//             solution: req.body.solution,
//             clientName: req.body.clientName,
//             completedDate: req.body.completedDate,
//             clientNeeds: req.body.clientNeeds,
//             ourApproach: req.body.ourApproach,
//             servicesProvided: req.body.servicesProvided,
//             // servicePoints: req.body["servicePoints[]"] || [],
//             servicePoints: req.body.servicePoints || [],
//             challenges: req.body.challenges || "",
//             clientReview: req.body.clientReview || "",
//             status: req.body.status || "Draft",
//             thumbnail1: {
//                 url: thumbnail1Upload.secure_url,
//                 public_id: thumbnail1Upload.public_id,
//             },
//             thumbnail2: {
//                 url: thumbnail2Upload.secure_url,
//                 public_id: thumbnail2Upload.public_id,
//             },
//             relatedImages: relatedUploads.map(img => ({
//                 url: img.secure_url,
//                 public_id: img.public_id,
//             })),
//             // result: req.body["result[]"] || [],
//             result: req.body.result || [],


//         });

//         await newProject.save();

//         // Delete temp files
//         [thumbnail1File.path, thumbnail2File.path, ...relatedFiles.map(f => f.path)].forEach(f => fs.unlinkSync(f));

//         res.render("admin/add-project", { success: "Project added successfully!" });
//     } catch (err) {
//         console.error(err);
//         res.render("admin/add-project", { error: "Something went wrong. Try again." });
//     }
// };



const addProject = async (req, res) => {
    try {
        const thumbnail1File = req.files?.thumbnail1 ? req.files.thumbnail1[0] : null;
        const thumbnail2File = req.files?.thumbnail2 ? req.files.thumbnail2[0] : null;
        const relatedFiles = req.files?.relatedImages || [];

        if (!thumbnail1File || !thumbnail2File) {
            return res.render("admin/add-project", { error: "Both Thumbnails are required" });
        }

        // Save to DB directly using multer-storage-cloudinary data
        const newProject = new projectModel({
            projectname: req.body.projectname,
            projectUrl: req.body.projectUrl,
            industry: req.body.industry,
            solution: req.body.solution,
            clientName: req.body.clientName,
            completedDate: req.body.completedDate,
            clientNeeds: req.body.clientNeeds,
            ourApproach: req.body.ourApproach,
            servicesProvided: req.body.servicesProvided,
            servicePoints: req.body.servicePoints || [],
            challenges: req.body.challenges || "",
            clientReview: req.body.clientReview || "",
            status: req.body.status || "Draft",
            thumbnail1: {
                url: thumbnail1File.path,     // Already Cloudinary URL
                public_id: thumbnail1File.filename,
            },
            thumbnail2: {
                url: thumbnail2File.path,     // Already Cloudinary URL
                public_id: thumbnail2File.filename,
            },
            relatedImages: relatedFiles.map(file => ({
                url: file.path,              // Already Cloudinary URL
                public_id: file.filename,
            })),
            result: req.body.result || [],
        });

        await newProject.save();

        res.render("/admin/projects/all-projects", { success: "Project added successfully!" });
    } catch (err) {
        console.error(err);
        res.render("/admin/projects/all-projects", { error: "Something went wrong. Try again." });
    }
};


const deleteProject = async (req, res) => {
    try {
        const project = await projectModel.findById(req.params.id);

        if (!project) {
            req.flash("error_msg", "Project not found");
            return res.redirect("/admin/projects/all-projects");
        }

        // Delete images from Cloudinary
        if (project.thumbnail1?.public_id) await cloudinary.uploader.destroy(project.thumbnail1.public_id);
        if (project.thumbnail2?.public_id) await cloudinary.uploader.destroy(project.thumbnail2.public_id);

        if (project.relatedImages && project.relatedImages.length > 0) {
            for (const img of project.relatedImages) {
                if (img.public_id) await cloudinary.uploader.destroy(img.public_id);
            }
        }

        // Delete project from DB
        await projectModel.findByIdAndDelete(req.params.id);

        req.flash("success_msg", "Project deleted successfully");
        res.redirect("/admin/projects/all-projects");
    } catch (err) {
        console.error(err);
        req.flash("error_msg", "Error deleting project");
        res.redirect("/admin/projects/all-projects");
    }
};


const editProject = async (req, res) => {
    try {
        const project = await projectModel.findById(req.params.id);
        if (!project) {
            req.flash("error_msg", "Project not found.");
            return res.redirect("/admin/projects/all-projects");
        }

        // Update fields from req.body
        project.projectname = req.body.projectname;
        project.industry = req.body.industry;
        project.solution = req.body.solution;
        project.clientName = req.body.clientName;
        project.completedDate = req.body.completedDate;
        project.clientNeeds = req.body.clientNeeds;
        project.ourApproach = req.body.ourApproach;
        project.servicesProvided = req.body.servicesProvided;
        project.servicePoints = req.body.servicePoints || [];
        project.challenges = req.body.challenges;
        project.result = req.body.result || [];
        project.clientReview = req.body.clientReview;
        project.status = req.body.status;

        // Handle Thumbnail 1 (delete old from Cloudinary if new uploaded)
        if (req.files.thumbnail1) {
            if (project.thumbnail1?.public_id) {
                await cloudinary.uploader.destroy(project.thumbnail1.public_id);
            }
            project.thumbnail1 = {
                url: req.files.thumbnail1[0].path,
                public_id: req.files.thumbnail1[0].filename,
            };
        }

        // Handle Thumbnail 2
        if (req.files.thumbnail2) {
            if (project.thumbnail2?.public_id) {
                await cloudinary.uploader.destroy(project.thumbnail2.public_id);
            }
            project.thumbnail2 = {
                url: req.files.thumbnail2[0].path,
                public_id: req.files.thumbnail2[0].filename,
            };
        }

        // Handle Related Images (delete old & add new if provided)
        if (req.files.relatedImages) {
            for (const img of project.relatedImages) {
                await cloudinary.uploader.destroy(img.public_id);
            }
            project.relatedImages = req.files.relatedImages.map((file) => ({
                url: file.path,
                public_id: file.filename,
            }));
        }

        await project.save();

        req.flash("success_msg", "Project updated successfully!");
        res.redirect("/admin/projects/all-projects");
    } catch (err) {
        console.error(err);
        req.flash("error_msg", "Failed to update project.");
        res.redirect("/admin/projects/all-projects");
    }
};



module.exports = { addProject, deleteProject, editProject };
