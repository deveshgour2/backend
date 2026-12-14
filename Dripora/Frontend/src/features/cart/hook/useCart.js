import { useDispatch } from "react-redux"
import {addItem, getCart, incrementCartItemApi, decrementCartItemApi, createCartOrder, verifyCartOrder, removeFromCart} from "../service/cart.api"
import { addItem as addItemToCart , setItems, incrementCartItem, decrementCartItem, removeCartItem} from "../state/cart.slice"

export const useCart = () => {
    const dispatch = useDispatch()

    async function handleAddItem({productId, variantId}){

        const data = await addItem({productId, variantId})
        
        return data
    }

    async function handleGetCart(){
        const data = await getCart()
        const cart = Array.isArray(data.cart) ? data.cart[0] : data.cart
        dispatch(setItems(cart?.items || []))
    }


    async function handleIncrementCartItem({productId, variantId}){
        const data = await incrementCartItemApi({productId, variantId})

        dispatch(incrementCartItem({productId, variantId}))
    }

    async function handleDecrementCartItem({productId, variantId}){
        const data = await decrementCartItemApi({productId, variantId})

        dispatch(decrementCartItem({productId, variantId}))
    }

    async function handleCreateCartOrder(){
        const data = await createCartOrder()
        return data.order
    }

    async function handleVerifyCartOrder({razorpay_order_id, razorpay_payment_id, razorpay_signature}){
        const data = await verifyCartOrder({razorpay_order_id, razorpay_payment_id, razorpay_signature})

        return data.success
    }

    async function handleRemoveFromCart({productId, variantId}){
        await removeFromCart({productId, variantId})
        dispatch(removeCartItem({productId, variantId}))
    }


    return {handleAddItem, handleVerifyCartOrder,handleRemoveFromCart, handleGetCart, handleIncrementCartItem,handleCreateCartOrder, handleDecrementCartItem}
}