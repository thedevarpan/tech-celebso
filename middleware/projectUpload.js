const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinaryConfig");

// Cloudinary Storage Setup for Projects
const projectStorage = new CloudinaryStorage({
    cloudinary,
    params: async (req, file) => {
        const fileName = file.originalname.split('.')[0].replace(/\s+/g, '-');

        return {
            folder: "projects",
            format: "webp",
            public_id: `${Date.now()}-${fileName}`,
        };
    },
});

const upload = multer({ storage: projectStorage });

module.exports = upload;
