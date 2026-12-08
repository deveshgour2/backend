import './App.css'
import { RouterProvider } from 'react-router/dom'
import { routes } from './app.routes'
import { useSelector } from 'react-redux'
import { useAuth } from '../features/auth/hook/useAuth'
import { useEffect } from 'react'
import Toaster from '../components/Toaster'
import { ThemeProvider } from '../context/ThemeContext'

function App() {

  const {handleGetMe} = useAuth()

  const user = useSelector(state => state.auth.user)

  console.log(user);

  useEffect(() => {
    handleGetMe()
  }, [])
  

  return (
    <ThemeProvider>
      <RouterProvider router={routes}/>
      <Toaster/>
    </ThemeProvider>
  )
}

export default App
