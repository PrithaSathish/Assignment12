const express = require("express");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const cors = require("cors");
const morgan = require("morgan");

// ===== Model =====
const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    quantity: { type: Number, required: true },
    price: { type: Number, required: true }
});
const Product = mongoose.model("Product", productSchema);

const app = express();
const PORT = 3000;

// ===== Middleware =====
app.use(cors());
app.use(bodyParser.json());
app.use(morgan("dev"));

// ===== MongoDB Connection =====
mongoose.connect("mongodb://127.0.0.1:27017/Assignment12", {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log("MongoDB connected successfully"))
.catch(err => console.error(" MongoDB connection error:", err));

// ===== Routes =====

// CREATE → Add a product
app.post("/products", async (req, res) => {
    try {
        const { name, quantity, price } = req.body;

        const newProduct = new Product({ name, quantity, price });
        await newProduct.save();

        res.json({
            message: "Product added successfully",
            product: { name, quantity, price }
        });

    } catch (error) {
        res.status(500).json({ message: "Error adding product", error });
    }
});

// READ → View all products
app.get("/products", async (req, res) => {
    try {
        const products = await Product.find();
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: "Error fetching products", error });
    }
});

// UPDATE → Edit product by MongoDB ID
app.put("/products/:id", async (req, res) => {
    try {
        const { name, quantity, price } = req.body;

        const updatedProduct = await Product.findByIdAndUpdate(
            req.params.id,
            { name, quantity, price },
            { new: true }
        );

        if (!updatedProduct) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json({
            message: "Product updated successfully",
            product: updatedProduct
        });

    } catch (error) {
        res.status(500).json({ message: "Error updating product", error });
    }
});

// DELETE → Remove product by MongoDB ID
app.delete("/products/:id", async (req, res) => {
    try {
        const deletedProduct = await Product.findByIdAndDelete(req.params.id);

        if (!deletedProduct) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.json({
            message: "Product deleted successfully",
            product: deletedProduct
        });

    } catch (error) {
        res.status(500).json({ message: "Error deleting product", error });
    }
});

// ===== Start Server =====
app.listen(PORT, () => {
    console.log(` Server running on http://localhost:${PORT}`);
});
