
import { useDispatch } from "react-redux";
import { addToWishlist, getWishlist, removeFromWishlist } from "../services/wishlist.api";
import { setWishlist } from "../state/wishlist.slice";

export const useWishlist = () => {
    const dispatch = useDispatch();

    const handleAddToWishlist = async ({ productId, variantId }) => {
        const data = await addToWishlist({ productId, variantId });
        await handleGetWishlist();
        return data;
    };

    const handleGetWishlist = async () => {
        const data = await getWishlist();
        const items = data?.wishlist?.items || [];
        dispatch(setWishlist(items));
        return items;
    };

    const handleRemoveFromWishlist = async ({ productId, variantId }) => {
        const data = await removeFromWishlist({ productId, variantId });
        await handleGetWishlist();
        return data;
    };

    return {
        handleAddToWishlist,
        handleGetWishlist,
        handleRemoveFromWishlist,
    };
};
