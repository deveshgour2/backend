import React from 'react'
import { Outlet } from 'react-router'
import Nav from '../features/shared/components/Nav'

export const AppLayout = () => {
  return (
   <>
        <Nav/>
        <Outlet/>
   </>
  )
}
