
import mongoose from "mongoose";
import wishlistModel from "../models/wishlist.model.js";
import productModel from "../models/product.model.js";

export const createWishlist = async (req, res) => {
  try {
    const { productId, variantId } = req.body;

    if (
      !mongoose.Types.ObjectId.isValid(productId) ||
      !mongoose.Types.ObjectId.isValid(variantId)
    ) {
      return res.status(400).json({
        success: false,
        message: "Valid product and variant IDs are required."
      });
    }

    const product = await productModel.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found."
      });
    }

    const variantExists = product.variants.some(
      (variant) => variant._id.toString() === variantId
    );

    if (!variantExists) {
      return res.status(404).json({
        success: false,
        message: "Product variant not found."
      });
    }

    let wishlist = await wishlistModel.findOne({
      user: req.user._id
    });

    if (!wishlist) {
      wishlist = await wishlistModel.create({
        user: req.user._id,
        items: [{ product: productId, variant: variantId }]
      });
    } else {
      const alreadyExists = wishlist.items.some(
        (item) =>
          item.product.toString() === productId &&
          item.variant.toString() === variantId
      );

      if (!alreadyExists) {
        wishlist.items.push({
          product: productId,
          variant: variantId
        });

        await wishlist.save();
      }
    }

    return res.status(200).json({
      success: true,
      message: "Wishlist updated successfully.",
      wishlist
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


export const getwishlist = async (req, res) => {
  try {
    const wishlist = await wishlistModel
      .findOne({ user: req.user._id })
      .populate("items.product");

    return res.status(200).json({
      success: true,
      wishlist: wishlist || { items: [] }
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};


export const deleteFromWishlist = async (req, res) => {
  try {
    const { productId, variantId } = req.params;

    const wishlist = await wishlistModel.findOne({
      user: req.user._id
    });

    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: "Wishlist not found."
      });
    }

    wishlist.items = wishlist.items.filter(
      (item) =>
        !(
          item.product.toString() === productId &&
          item.variant.toString() === variantId
        )
    );

    await wishlist.save();

    return res.status(200).json({
      success: true,
      message: "Item removed from wishlist.",
      wishlist
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message
    });
  }
};
