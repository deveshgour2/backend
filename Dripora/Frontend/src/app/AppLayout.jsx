import React from 'react'
import { Outlet } from 'react-router'
import Nav from '../features/components/nav'

export const AppLayout = () => {
  return (
   <>
        <Nav/>
        <Outlet/>
   </>
  )
}
