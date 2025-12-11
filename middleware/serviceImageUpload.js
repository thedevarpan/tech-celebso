const multer = require("multer");
const cloudinary = require("../config/cloudinaryConfig");
const fs = require("fs");
const path = require("path");

// Multer config - store files temporarily in /uploads
const upload = multer({ dest: path.join(__dirname, "../uploads/") });

// Middleware to handle image uploads to Cloudinary
const serviceImageUpload = async (req, res, next) => {
    try {
        // Handle files using multer.fields()
        const uploader = upload.fields([
            { name: "thumbnail1", maxCount: 1 },
            { name: "thumbnail2", maxCount: 1 },
            { name: "relatedImage1", maxCount: 1 },
            { name: "relatedImage2", maxCount: 1 },
            { name: "relatedImage3", maxCount: 1 },
            { name: "relatedImage4", maxCount: 1 },
            { name: "featuredImage", maxCount: 1 }
        ]);

        uploader(req, res, async (err) => {
            if (err) return res.status(400).send("File upload error.");

            // Upload each file to Cloudinary & save URLs in req.body
            const uploadedFiles = {};
            for (const field in req.files) {
                const filePath = req.files[field][0].path;
                const result = await cloudinary.uploader.upload(filePath, {
                    folder: "services"
                });
                uploadedFiles[field] = result.secure_url;

                // Delete temp file
                fs.unlinkSync(filePath);
            }

            req.uploadedImages = uploadedFiles; // Pass uploaded image URLs to controller
            next();
        });
    } catch (error) {
        console.error(error);
        return res.status(500).send("Image upload failed.");
    }
};

module.exports = serviceImageUpload;
