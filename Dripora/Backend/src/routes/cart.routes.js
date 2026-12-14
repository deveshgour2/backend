import express from "express";
import {  authenticateUser } from "../middlewares/auth.middleware.js";
import { validateAddToCart, validateIncrementCartItemQuantity, validateDecrementCartItemQuantity} from "../validators/cart.validator.js";
import { addToCart, getCart,removeFromCart, incrementCartItemQuantity,decrementCartItemQuantity, createOrderController, verifyOrderController } from "../controllers/cart.controller.js";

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
router.get("/", authenticateUser, getCart)

/**
 * @route PATCH /api/cart/quantity/increment/:productId/:variantId
 * @desc Update the quantity of an item in the cart by incrementing it by 1
 * @access Private (User only)  
 * @arguments productId: ID of the product to update in the cart
 * @arguments variantId: ID of the variant to update in the cart
 * @arguments quantity: New quantity of the item in the cart
 */

router.patch("/quantity/increment/:productId/:variantId", authenticateUser, validateIncrementCartItemQuantity,incrementCartItemQuantity)


/**
 * @route PATCH /api/cart/quantity/decrement/:productId/:variantId
 * @desc Update the quantity of an item in the cart by decrementing it by 1
 * @access Private (User only)
 * @arguments productId: ID of the product to update in the cart
 * @arguments variantId: ID of the variant to update in the cart
 * @arguments quantity: New quantity of the item in the cart
 */

router.patch("/quantity/decrement/:productId/:variantId", authenticateUser, validateDecrementCartItemQuantity, decrementCartItemQuantity);

router.post("/payment/create/order",authenticateUser, createOrderController)

router.post("/payment/verify/order",authenticateUser, verifyOrderController)

router.delete("/remove/:productId/:variantId", authenticateUser, removeFromCart);

export default router;