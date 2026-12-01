import express from "express"
import { authenticateSeller } from "../middlewares/auth.middleware.js"
import { addProductVariant, createProduct, getAllProducts, getProductDetails, getSellerProducts } from "../controllers/product.controller.js"
import multer from "multer"
import { createProductValidator } from "../validators/product.validator.js"

const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024 } // Limit file size to 5MB
})


const router = express.Router()

/**
 * @route POST /api/products
 * @desc Create a new product
 * @access Private (Seller only)
 */

router.post("/", authenticateSeller, upload.array("images", 7), createProductValidator, createProduct)

/**
 * @route GET /api/products/seller/
 * @desc Get all products of a authenticated seller
 * @access Private (Seller only)
 */

router.get("/seller", authenticateSeller, getSellerProducts)

/**
 * @route GET /api/products
 * @desc Get all products
 * @access Public
 */
router.get("/", getAllProducts)

/**
 * @route GET /api/products/detail/:id
 * @desc Get a single product by ID
 * @access Public
 */
router.get("/detail/:id", getProductDetails)


/**
 * @route GET /api/products/:productId/variants
 * @desc add a new variant to a product
 * @access Private (Seller only)
 */

router.post("/:productId/variants", authenticateSeller, upload.array("images", 7),addProductVariant)


export default router 