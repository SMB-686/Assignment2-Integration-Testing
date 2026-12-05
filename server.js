const express = require("express");
require("dotenv").config();

const app = express();

// Middleware
app.use(express.json());

// User routes
app.use("/users", require("./routes/userRoutes"));

// Home route
app.get("/", (req, res) => {
    res.send("E-commerce User Registration API");
});

// Start server only when run directly
if (require.main === module) {
    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

module.exports = app;