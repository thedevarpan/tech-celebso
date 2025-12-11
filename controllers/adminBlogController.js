const blogModels = require("../models/blogModels");
const sanitizeHtml = require("sanitize-html");
const cloudinary = require("cloudinary").v2;



/* Function for adding the blog  */
const addBlogs = async (req, res) => {
    const { title, content, category, tags, status, quotes, isPublished } = req.body;
    const file = req.files?.thumbnail?.[0];
    const relatedImg1 = req.files?.relatedImg1?.[0];
    const relatedImg2 = req.files?.relatedImg2?.[0];

    try {
        // Validate required fields
        if (!title || !content || !category || !status) {
            req.flash("error_msg", "All fields are required.");
            return res.redirect("/admin/blogs/add-blog");
        }

        // Validate main thumbnail
        if (!file) {
            req.flash("error_msg", "Main Thumbnail image is required.");
            return res.redirect("/admin/blogs/add-blog");
        }

        // Sanitize content
        const cleanContent = sanitizeHtml(content, {
            allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img"]),
            allowedAttributes: {
                '*': ['style', 'class'],
                'a': ['href', 'target'],
                'img': ['src', 'alt'],
            },
        });

        // Prepare image objects (Cloudinary URLs)
        const thumbnailObj = file ? { public_id: file.filename, url: file.path } : {};
        const relatedImg1Obj = relatedImg1 ? { public_id: relatedImg1.filename, url: relatedImg1.path } : {};
        const relatedImg2Obj = relatedImg2 ? { public_id: relatedImg2.filename, url: relatedImg2.path } : {};

        // Create Blog Object
        const newBlog = new blogModels({
            title,
            content: cleanContent,
            category,
            tags: tags ? tags.split(",").map(tag => tag.trim()) : [],
            status,
            thumbnail: thumbnailObj,
            relatedImg1: relatedImg1Obj,
            relatedImg2: relatedImg2Obj,
            quotes: quotes || "",
            isPublished: isPublished === "on" ? true : false,
            author: req.user?.name || "Admin",
        });

        await newBlog.save();

        req.flash("success_msg", "Blog created successfully!");
        return res.redirect("/admin/blogs/all-blogs");

    } catch (error) {
        console.log(error)
        console.error("Error creating blog:", error.message);
        req.flash("error_msg", "Something went wrong while creating the blog.");
        return res.redirect("/admin/blogs/add-blog");
    }
};


/* Function for add blog */
const showBlog = async (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = 5;

    try {
        const totalBlogs = await blogModels.countDocuments();
        const totalPages = Math.ceil(totalBlogs / limit);

        const blogs = await blogModels.find()
            .sort({ createdAt: -1 })
            .skip((page - 1) * limit)
            .limit(limit);

        res.render("admin/blog-list", {
            currentPage: page,
            blogs,
            totalPages,
            limit,
        });

    } catch (error) {
        console.error("Error fetching blogs:", error.message);
        req.flash("error_msg", "Unable to load blogs");
        res.redirect("/admin/dashboard");
    }
};


const renderEditBlog = async (req, res) => {
    try {
        const blog = await blogModels.findById(req.params.id);
        if (!blog) {
            req.flash("error_msg", "Blog not found.");
            return res.redirect("/admin/blogs/all-blogs");
        }
        res.render("admin/edit-blog", { blog });
    } catch (err) {
        console.error(err);
        req.flash("error_msg", "Failed to load edit page.");
        res.redirect("/admin/blogs/all-blogs");
    }
};




/* Handle edit blog functionality */
const editBlog = async (req, res) => {
    try {
        const blog = await blogModels.findById(req.params.id);
        if (!blog) {
            req.flash("error_msg", "Blog not found.");
            return res.redirect("/admin/blogs/all-blogs");
        }

        const {
            title,
            category,
            tags,
            content,
            status,
            quotes,       // optional (excerpt)
            isPublished,  // optional toggle
        } = req.body;

        // Update basic fields
        if (title) blog.title = title; // slug will refresh via schema hook on save
        if (category) blog.category = category;
        blog.tags = tags ? tags.split(",").map(t => t.trim()).filter(Boolean) : [];
        blog.content = sanitizeHtml(content || "", {
            allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img", "iframe"]),
            allowedAttributes: {
                "*": ["style", "class"],
                a: ["href", "target", "rel"],
                img: ["src", "alt"],
                iframe: ["src", "allow", "allowfullscreen", "frameborder"],
            },
        });
        blog.quotes = quotes || "";
        blog.status = status;
        blog.isPublished = status === "Published" || isPublished === "on";

        // Files from multer-storage-cloudinary
        const f = req.files || {};

        // Replace Thumbnail if provided
        if (f.thumbnail?.[0]) {
            if (blog.thumbnail?.public_id) {
                try { await cloudinary.uploader.destroy(blog.thumbnail.public_id); } catch { }
            }
            blog.thumbnail = {
                public_id: f.thumbnail[0].filename, // Cloudinary public_id
                url: f.thumbnail[0].path,           // Cloudinary URL
            };
        }

        // Replace Related Image 1 if provided
        if (f.relatedImg1?.[0]) {
            if (blog.relatedImg1?.public_id) {
                try { await cloudinary.uploader.destroy(blog.relatedImg1.public_id); } catch { }
            }
            blog.relatedImg1 = {
                public_id: f.relatedImg1[0].filename,
                url: f.relatedImg1[0].path,
            };
        }

        // Replace Related Image 2 if provided
        if (f.relatedImg2?.[0]) {
            if (blog.relatedImg2?.public_id) {
                try { await cloudinary.uploader.destroy(blog.relatedImg2.public_id); } catch { }
            }
            blog.relatedImg2 = {
                public_id: f.relatedImg2[0].filename,
                url: f.relatedImg2[0].path,
            };
        }

        await blog.save(); // your pre('validate') will auto-update the slug if title changed

        req.flash("success_msg", "Blog updated successfully!");
        res.redirect("/admin/blogs/all-blogs");
    } catch (err) {
        console.error(err);
        req.flash("error_msg", "Failed to update blog.");
        res.redirect("/admin/blogs/all-blogs");
    }
};


/* Delete the blog */
const deleteBlog = async (req, res) => {
    try {
        const blog = await blogModels.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({ success: false, message: "Blog not found" });
        }

        // Delete images from Cloudinary (if exist)
        const images = [
            blog.thumbnail?.public_id,
            blog.relatedImg1?.public_id,
            blog.relatedImg2?.public_id,
        ].filter(Boolean);

        for (const img of images) {
            await cloudinary.uploader.destroy(img);
        }

        // Delete blog from DB
        await blogModels.findByIdAndDelete(req.params.id);

        res.json({ success: true, message: "Blog deleted successfully" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};

module.exports = { addBlogs, showBlog, editBlog, renderEditBlog, deleteBlog };