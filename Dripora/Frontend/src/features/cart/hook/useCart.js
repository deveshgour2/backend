import { useDispatch } from "react-redux"
import {addItem, getCart, incrementCartItemApi, decrementCartItemApi, createCartOrder, verifyCartOrder} from "../service/cart.api"
import { addItem as addItemToCart , setItems, incrementCartItem, decrementCartItem} from "../state/cart.slice"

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


    return {handleAddItem, handleVerifyCartOrder, handleGetCart, handleIncrementCartItem,handleCreateCartOrder, handleDecrementCartItem}
}