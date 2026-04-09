import { createBrowserRouter } from 'react-router';
import { RootLayout } from './layout/RootLayout';
import { Home } from './pages/Home';
import { Category } from './pages/Category';
import { CategorySelector } from './pages/CategorySelector';
import { MapView } from './pages/MapView';
import { Profile } from './pages/Profile';
import { Friends } from './pages/Friends';
import { Host } from './pages/Host';
import { Artifacts } from './pages/Artifacts';
import { QRScanner } from './pages/QRScanner';
import { ProjectDetail } from './pages/ProjectDetail';
import { Onboarding } from './pages/Onboarding';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: RootLayout,
    children: [
      { index: true, Component: Home },
      { path: 'configure', Component: CategorySelector },
      { path: 'friends', Component: Friends },
      { path: 'host', Component: Host },
      { path: 'artifacts', Component: Artifacts },
      { path: 'basket', Component: Home },
      { path: 'profile', Component: Profile },
    ],
  },
  // Full-screen routes (manage their own layout)
  { path: '/onboarding', Component: Onboarding },
  { path: '/map', Component: MapView },
  { path: '/scan', Component: QRScanner },
  { path: '/project/:id', Component: ProjectDetail },
  { path: '/category/:id', Component: Category },
]);