import  { addProductVariant, createProduct, getAllProducts, getProductById, getSellerProduct} from "../services/product.api"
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

    async function handleGetProductById(productId){
        const data = await getProductById(productId)

        return data.product
    }

    async function handleAddProductVariant(productId, newProductVariant) {
        const data  = await addProductVariant(productId, newProductVariant)

        return data
    }

    return {handleCreateProduct, handleGetSellerPoduct, handleGetAllProducts, handleGetProductById, handleAddProductVariant}
}