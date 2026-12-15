import { Router } from "express";
import { authenticateUser } from "../middlewares/auth.middleware.js";
import { createWishlist, getwishlist, deleteFromWishlist } from "../controllers/wishlist.controller.js";

const router = Router();

router.post("/add", authenticateUser, createWishlist);

router.get("/", authenticateUser, getwishlist);

router.delete("/remove/:productId/:variantId", authenticateUser, deleteFromWishlist);

export default router;