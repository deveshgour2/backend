import { useDispatch } from "react-redux"
import {addItem, getCart, incrementCartItemApi, decrementCartItemApi} from "../service/cart.api"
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

    return {handleAddItem, handleGetCart, handleIncrementCartItem, handleDecrementCartItem}
}