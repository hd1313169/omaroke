import { createHashRouter, RouterProvider } from 'react-router';
import { PrefsProvider } from './lib/prefs';
import { PageLayout, RootLayout } from './ui/layout';
import Home from './pages/Home';
import Cards from './pages/Cards';
import CardDetail from './pages/CardDetail';
import PlayCards from './pages/PlayCards';
import PlayDetail from './pages/PlayDetail';
import Setup from './pages/Setup';
import PickHelper from './pages/PickHelper';
import Turn from './pages/Turn';
import Rules from './pages/Rules';
import Strategy from './pages/Strategy';
import Scan from './pages/Scan';
import NotFound from './pages/NotFound';
import Privacy from './pages/Privacy';

// HashRouter：放在 GitHub Pages 等靜態主機不用設定 404 轉址
const router = createHashRouter([
  {
    element: <RootLayout />,
    children: [
      { path: 'scan', element: <Scan /> },
      {
        element: <PageLayout />,
        children: [
          { index: true, element: <Home /> },
          { path: 'cards', element: <Cards /> },
          { path: 'cards/pokemon/:id', element: <CardDetail /> },
          { path: 'cards/play', element: <PlayCards /> },
          { path: 'cards/play/:id', element: <PlayDetail /> },
          { path: 'setup', element: <Setup /> },
          { path: 'setup/pick', element: <PickHelper /> },
          { path: 'turn', element: <Turn /> },
          { path: 'rules', element: <Rules /> },
          { path: 'strategy', element: <Strategy /> },
          { path: 'privacy', element: <Privacy /> },
          { path: '*', element: <NotFound /> },
        ],
      },
    ],
  },
]);

export default function App() {
  return (
    <PrefsProvider>
      <RouterProvider router={router} />
    </PrefsProvider>
  );
}
