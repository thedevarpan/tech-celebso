const blogModels = require("../models/blogModels");
const sanitizeHtml = require("sanitize-html");
const contactModels = require("../models/contactModels");
const eventModel = require("../models/eventModel");


/* Function for adding the blog  */
// const addBlogs = async (req, res) => {
//     const { title, content, category, tags, status } = req.body;
//     const file = req.file;


//     try {
//         // Validate required fields
//         if (!title || !content || !category || !status) {
//             req.flash("error_msg", "All fields are required.");
//             return res.redirect("/admin/blog/add-blog");
//         }

//         // Validate thumbnail
//         if (!file) {
//             req.flash("error_msg", "Thumbnail image is required.");
//             return res.redirect("/admin/blog/add-blog");
//         }

//         // Sanitize content
//         const cleanContent = sanitizeHtml(content, {
//             allowedTags: sanitizeHtml.defaults.allowedTags.concat(["img"]),
//             allowedAttributes: {
//                 '*': ['style', 'class'],
//                 'a': ['href', 'target'],
//                 'img': ['src', 'alt'],
//             },
//         });

//         // Prepare thumbnail object
//         const thumbnail = {
//             public_id: "", // keep empty for local or use Cloudinary public_id if needed
//             url: `/uploads/${file.filename}`
//         };

//         // Create blog
//         const newBlog = new blogModels({
//             title,
//             content,
//             category,
//             tags: tags ? tags.split(",").map(tag => tag.trim()) : [],
//             status,
//             thumbnail,
//             author: req.user._id // assuming authentication middleware sets req.user
//         });

//         await newBlog.save();

//         req.flash("success_msg", "Blog post created successfully!");
//         return res.redirect("/admin/blog/add-blog");

//     } catch (error) {
//         console.error("Blog creation error:", error.message);
//         req.flash("error_msg", "Something went wrong while creating blog.");
//         return res.redirect("/admin/blog/add-blog");
//     }
// }

/* Function for add blog */
// const showBlog = async (req, res) => {
//     const page = parseInt(req.query.page) || 1;
//     const limit = 2;

//     try {
//         const totalBlogs = await blogModels.countDocuments();
//         const totalPages = Math.ceil(totalBlogs / limit);

//         const blogs = await blogModels
//             .find()
//             .sort({ createdAt: -1 })
//             .skip((page - 1) * limit)
//             .limit(limit)

//         res.render("admin/blog-list", {
//             currentPage: page,
//             limit,
//             blogs,
//             totalPages,
//         });


//     } catch (error) {
//         console.error("Error fetching blogs:", error.message);
//         req.flash("error_msg", "Unable to load blogs");
//         res.redirect("/admin/blog");
//     }
// }

/* Display all user quary */
const userQuery = async (req, res) => {
    try {
        const userQuery = await contactModels.find().sort({ createdAt: -1 });
        res.render("admin/contact-query", { userQuery });
    } catch (error) {
        console.error("Error to display contact:", error.message);
        req.flash("error_msg", "Failed to display contact");
        res.redirect("admin/dashboard");
    }
}

/* Toggle user quary resolved or not status */
const toggleContactStatus = async (req, res) => {
    try {
        const contact = await contactModels.findById(req.params.id);
        if (!contact) {
            req.flash("error_msg", "Contact not found");
            return res.redirect("/admin/user-query");
        }

        contact.isResolved = !contact.isResolved;
        await contact.save();

        req.flash("success_msg", "Contact status updated");
        res.redirect("/admin/user-query");
    } catch (error) {
        console.error("Error toggling contact status:", error.message);
        req.flash("error_msg", "Something went wrong");
        res.redirect("/admin/user-query");
    }
}

/* Delete user quary */
const deleteQuery = async (req, res) => {
    try {
        await contactModels.findByIdAndDelete(req.params.id);
        req.flash("success_msg", "Contact deleted successfully");
        res.redirect("/admin/user-query");
    } catch (error) {
        console.error("Error deleting contact:", error.message);
        req.flash("error_msg", "Failed to delete contact");
        res.redirect("/admin/user-query");
    }
};


/* Handle the add event */
const addEvent = async (req, res) => {
    try {
        const { eventName, eventDescription, eventVenue, eventDate, eventTime, status } = req.body;
        const bannerFile = req.file;



        if (!eventName || !eventDescription || !eventVenue || !eventDate || !eventTime || !bannerFile) {
            req.flash("error_msg", "All fields are required.");
            return res.redirect("/admin/add-event");
        }

        const newEvent = new eventModel({
            eventName, eventDescription, eventVenue, eventDate, eventTime, status,
            eventBanner: {
                filename: bannerFile.filename,
                path: bannerFile.path
            }
        });

        await newEvent.save();

        req.flash("success_msg", "Event created successfully!");
        return res.redirect("/admin/add-event");


    } catch (error) {
        console.error("Event creation error:", error.message);
        req.flash("error_msg", "Something went wrong while creating event.");
        return res.redirect("/admin/add-event");
    }
}

/* Fetch the event */
const showEvent = async (req, res) => {

    try {
        const getEvents = await eventModel.find().sort({ createdAt: -1 });

        if (!getEvents || getEvents.length === 0) {
            req.flash("error_msg", "No events found.");
            return res.render("admin/event-list", { getEvents: [] });
        }

        res.render("admin/event-list", { getEvents });
    } catch (error) {
        console.error("Event loading error:", error.message);
        req.flash("error_msg", "Something went wrong while loading events.");
        return res.redirect("/admin");
    }

}



module.exports = {userQuery, toggleContactStatus, deleteQuery, addEvent, showEvent };