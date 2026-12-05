import './App.css'
import { RouterProvider } from 'react-router/dom'
import { routes } from './app.routes'
import { useSelector } from 'react-redux'
import { useAuth } from '../features/auth/hook/useAuth'
import { useEffect } from 'react'
import Toaster from '../components/Toaster'

function App() {

  const {handleGetMe} = useAuth()

  const user = useSelector(state => state.auth.user)

  console.log(user);

  useEffect(() => {
    handleGetMe()
  }, [])
  

  return <>
    <RouterProvider router={routes}/>
    <Toaster/>
  </>
}

export default App
