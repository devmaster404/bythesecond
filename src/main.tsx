import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import './styles.css'
import './du.css'
import { SettingsProvider, ToastProvider } from './lib/app'
import { Layout } from './components/ui'
import Home from './pages/Home'
import Category from './pages/Category'
import Spend from './pages/Spend'
import { Session, Compare, Focus, Life, Predict, Embed, NotFound } from './pages/More'
import { Settings, Logos } from './pages/Settings'
import Tools from './pages/Tools'
import Higher from './pages/Higher'

const router = createBrowserRouter([
  { path: '/embed/:id', element: <Embed /> },
  { element: <Layout />, children: [
    { path: '/', element: <Home /> },
    { path: '/session', element: <Session /> },
    { path: '/wealth', element: <Category page="wealth" /> },
    { path: '/spend', element: <Spend /> },
    { path: '/tech', element: <Category page="tech" /> },
    { path: '/earth', element: <Category page="earth" /> },
    { path: '/compare', element: <Compare /> },
    { path: '/focus', element: <Focus /> },
    { path: '/life', element: <Life /> },
    { path: '/predict', element: <Predict /> },
    { path: '/tools', element: <Tools /> },
    { path: '/higher', element: <Higher /> },
    { path: '/settings', element: <Settings /> },
    { path: '/logos', element: <Logos /> },
    { path: '*', element: <NotFound /> },
  ] },
])

createRoot(document.getElementById('root')!).render(<StrictMode><SettingsProvider><ToastProvider><RouterProvider router={router} /></ToastProvider></SettingsProvider></StrictMode>)
