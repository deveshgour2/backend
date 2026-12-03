import express from "express";
import {  authenticateUser } from "../middlewares/auth.middleware.js";
import { validateAddToCart } from "../validators/cart.validator.js";
import { addToCart, getCart } from "../controllers/cart.controller.js";

const router = express.Router();

/**
 * @route POST /api/cart/add/:productId/:variantId
 * @desc Add an item to the cart
 * @access Private (User only)
 * @arguments productId: ID of the product to add to the cart
 * @arguments variantId: ID of the variant to add to the cart
 * @arguments quantity: Quantity of the item to add to the cart (optional, default is 1)
 */
router.post("/add/:productId/:variantId", authenticateUser,validateAddToCart, addToCart)

/**
 * @route GET /api/cart
 * @desc Get the user's cart
 * @access Private (User only)
 */
router.get("/get", authenticateUser, getCart)

export default router;