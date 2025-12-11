// const multer = require("multer");
// const { CloudinaryStorage } = require("multer-storage-cloudinary");
// const cloudinary = require("../config/cloudinaryConfig");

// // Case Study Image Upload Storage (webp format)
// const caseStudyStorage = new CloudinaryStorage({
//     cloudinary: cloudinary,
//     params: async (req, file) => {
//         return {
//             folder: "case-studies",
//             format: "webp", // Convert uploaded images to webp
//             public_id: `${Date.now()}-${file.originalname.split('.')[0]}`
//         };
//     },
// });

// const uploadCaseStudyImages = multer({ storage: caseStudyStorage });

// module.exports = uploadCaseStudyImages;



const multer = require("multer");
const { CloudinaryStorage } = require("multer-storage-cloudinary");
const cloudinary = require("../config/cloudinaryConfig");

// Common Cloudinary Storage Setup for Case Studies
const caseStudyStorage = new CloudinaryStorage({
    cloudinary,
    params: async (req, file) => {
        const fileName = file.originalname.split('.')[0].replace(/\s+/g, '-');
        const ext = file.mimetype.split("/")[1];

        // Agar PDF/DOC hai to raw rakho, warna image ko webp karo
        if (file.mimetype.includes("pdf") || file.mimetype.includes("msword") || file.mimetype.includes("wordprocessingml")) {
            return {
                folder: "case-studies",
                resource_type: "raw", // for docs/pdfs
                public_id: `${Date.now()}-${fileName}`,
            };
        }

        // For images
        return {
            folder: "case-studies",
            format: "webp",
            public_id: `${Date.now()}-${fileName}`,
        };
    },
});



// Multer instance using Cloudinary storage
const uploadCaseStudyImages = multer({ storage: caseStudyStorage });

module.exports = uploadCaseStudyImages;