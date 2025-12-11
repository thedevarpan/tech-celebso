const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinaryConfig");

const blogStorage = new CloudinaryStorage({
    cloudinary,
    params: async (req, file) => ({
        folder: "blogs",
        format: "webp",
        public_id: `${Date.now()}-${file.originalname.split('.')[0]}`,
    }),
});

const blogImageUpload = multer({ storage: blogStorage });

module.exports = blogImageUpload;
