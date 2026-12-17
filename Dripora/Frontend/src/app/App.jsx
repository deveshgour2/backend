import './App.css'
import { RouterProvider } from 'react-router/dom'
import { routes } from './app.routes'
import { useSelector } from 'react-redux'
import { useAuth } from '../features/auth/hook/useAuth'
import { useWishlist } from '../features/wishlist/hooks/useWishlist'
import { useEffect } from 'react'
import Toaster from '../components/Toaster'
import { ThemeProvider } from '../context/ThemeContext'

function App() {

  const {handleGetMe} = useAuth()
  const {handleGetWishlist} = useWishlist()

  const user = useSelector(state => state.auth.user)

  useEffect(() => {
    handleGetMe()
  }, [])

  useEffect(() => {
    if (user) {
      handleGetWishlist().catch(() => {})
    }
  }, [user])
  

  return (
    <ThemeProvider>
      <RouterProvider router={routes}/>
      <Toaster/>
    </ThemeProvider>
  )
}

export default App
