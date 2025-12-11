const express = require("express");
const router = express.Router();
const { getAllServices, createService, editService, deleteService } = require("../controllers/adminServiceController");
const serviceImageUpload = require("../middleware/serviceImageUpload");
const Service = require("../models/serviceModels");
const {isAuthenticated, isAdmin } = require("../middleware/authMiddleware");




router.get("/all-services", isAuthenticated, isAdmin, getAllServices);

router.get("/create-service", isAuthenticated, isAdmin, (req, res) => {
  res.render("admin/create-service");
});

// Handle form submission
router.post("/create-service", isAuthenticated, isAdmin, serviceImageUpload, createService);


router.get("/edit-service/:id", isAuthenticated, isAdmin, async (req, res) => {
    try {
        const service = await Service.findById(req.params.id);
        if (!service) {
            req.flash("error_msg", "Service not found.");
            return res.redirect("/admin/services/all-services");
        }
        res.render("admin/edit-service", { service });
    } catch (error) {
        console.error(error);
        req.flash("error", "Server Error.");
        res.redirect("/admin/services/all-services");
    }
});


router.post("/edit-service/:id", isAuthenticated, isAdmin, serviceImageUpload, editService);


// Delete service
router.get("/delete-service/:id", isAuthenticated, isAdmin, deleteService);

module.exports = router;