import  { createProduct, getAllProducts, getSellerProduct} from "../services/product.api"
import { useDispatch } from "react-redux"
import { setProducts, setSellerProducts } from "../state/product.slice"

export const useProduct = () => {

    const dispatch = useDispatch()

    async function handleCreateProduct(formData) {
        const data = await createProduct(formData)
        return data.product
    }

    async function handleGetSellerPoduct(){
        const data = await getSellerProduct()
        dispatch(setSellerProducts(data.products))
        return data.products
    }

    async function handleGetAllProducts(){
        
        const data = await getAllProducts()
        dispatch(setProducts(data.products))
    }

    return {handleCreateProduct, handleGetSellerPoduct, handleGetAllProducts}
}