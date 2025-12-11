const express = require("express");
const app = express();
const path = require("path");
const connectToDB = require("./config/db");
const session = require("express-session");
const flash = require("connect-flash");
const cookieParser = require("cookie-parser");
const methodOverride = require('method-override');


/* Invoke dot env  */
const dotenv = require("dotenv");
dotenv.config();
connectToDB();

/* Require routes */
const indexRoutes = require("./routes/indexRoutes");
const adminRoutes = require("./routes/adminRoutes");
const adminProjectRoutes = require("./routes/adminProjectRoutes");
const userRoutes = require("./routes/userRoutes");
const adminServiceRoutes = require("./routes/adminServiceRoutes");
const caseStudyRoutes = require("./routes/adminCaseStudyRoutes");
const adminBlogRoutes = require("./routes/adminBlogRouter");


/* Basic express setup */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/* Method over-ride for REST API*/
app.use(methodOverride('_method'));

/* Setup express session */
app.use(session({
    secret: process.env.SESSION_SECRECT,
    resave: false,
    saveUninitialized: false,
}));

/* Use cookie Parser*/
app.use(cookieParser());

/* Setup the req.user */
app.use((req, res, next) => {
    res.locals.user = req.session.user || null;
    req.user = req.session.user || null
    next();
});

/* Setup flash */
app.use(flash());
app.use((req, res, next) => {
    res.locals.success_msg = req.flash('success_msg');
    res.locals.error_msg = req.flash('error_msg');
    next();
});



/* Setup view engine */
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"))

/* Setup static file */
app.use(express.static(path.join(__dirname, "public")));

/* Set directory for store uploaded image */
app.use("/uploads", express.static(path.join(__dirname, "public/uploads")));


/* Setup a test routs*/
app.get("/test", (req, res) => {
    res.send("hey test")
});


/* Index routes */
app.use("/", indexRoutes);

/* Setup admin routes */
app.use("/admin", adminRoutes);

/* Add project from admin panel - Admin side */
app.use("/admin/blogs", adminBlogRoutes);

/* Setup project routes - Admin side */
app.use("/admin/projects", adminProjectRoutes);

/* Setup service routes - Admin side */
app.use("/admin/services", adminServiceRoutes);

/* Setup case study routes - Admin side */
app.use("/admin/case-studies", caseStudyRoutes);

/* Setup account routes */
app.use("/account", userRoutes)

/* Handle 404 errors */
app.use((req, res, next) => {
    res.status(404).render("404", {
        title: "Page Not Found",
        url: req.originalUrl
    });
});

/* Setup event routes */
// app.use("/admin/event", eventRoutes)

/* Listen the server */
app.listen(process.env.PORT || 3000, (err) => {
    if (!err) {
        console.log(`✅ Server started at ${process.env.PORT || 3000}`);
    } else {
        console.log("❌ Connection failed", err.message);
    }
});
