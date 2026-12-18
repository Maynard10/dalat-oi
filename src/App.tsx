import { lazy } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { RouteError } from './components/RouteError'
import { RootLayout } from './layouts/RootLayout'
import HomePage from './pages/HomePage'

const ExplorePage = lazy(() => import('./pages/ExplorePage'))
const PlaceDetailPage = lazy(() => import('./pages/PlaceDetailPage'))
const MapPage = lazy(() => import('./pages/MapPage'))
const PlannerPage = lazy(() => import('./pages/PlannerPage'))
const FavoritesPage = lazy(() => import('./pages/FavoritesPage'))
const GuidePage = lazy(() => import('./pages/GuidePage'))
const WeatherPage = lazy(() => import('./pages/WeatherPage'))
const RandomPage = lazy(() => import('./pages/RandomPage'))
const CreditsPage = lazy(() => import('./pages/CreditsPage'))
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'))

// GitHub Pages fallback (public/404.html) stores the requested path; restore it before routing.
const redirect = sessionStorage.getItem('dalatoi:redirect')
if (redirect) {
  sessionStorage.removeItem('dalatoi:redirect')
  history.replaceState(null, '', redirect)
}

const router = createBrowserRouter(
  [
    {
      element: <RootLayout />,
      children: [
        {
          errorElement: <RouteError />,
          children: [
        { index: true, element: <HomePage /> },
        { path: 'kham-pha', element: <ExplorePage /> },
        { path: 'dia-diem/:slug', element: <PlaceDetailPage /> },
        { path: 'ban-do', element: <MapPage /> },
        { path: 'lich-trinh', element: <PlannerPage /> },
        { path: 'yeu-thich', element: <FavoritesPage /> },
        { path: 'cam-nang', element: <GuidePage /> },
        { path: 'thoi-tiet', element: <WeatherPage /> },
        { path: 'hom-nay-di-dau', element: <RandomPage /> },
        { path: 'nguon', element: <CreditsPage /> },
        { path: '*', element: <NotFoundPage /> },
          ],
        },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL.replace(/\/$/, '') || '/' },
)

export default function App() {
  return <RouterProvider router={router} />
}
