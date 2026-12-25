import { createHashRouter, Navigate, RouterProvider, useLocation } from 'react-router';
import { PrefsProvider } from './lib/prefs';
import { GameLayout, PageLayout, PlainLayout, RootLayout } from './ui/layout';
import Games from './pages/Games';
import GoitaHome from './goita/Home';
import GoitaPieces from './goita/Pieces';
import GoitaTurn from './goita/Turn';
import GoitaSetup from './goita/Setup';
import GoitaRules from './goita/Rules';
import GoitaScore from './goita/Score';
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

/** 2026-12-25 以前おまロケ的頁面直接放在根路徑，舊連結與書籤轉到 /omaroke/ 底下 */
function LegacyRedirect() {
  const { pathname, search } = useLocation();
  return <Navigate to={`/omaroke${pathname}${search}`} replace />;
}
const LEGACY = ['scan', 'cards/*', 'setup/*', 'turn', 'rules', 'strategy'];

// HashRouter：放在 GitHub Pages 等靜態主機不用設定 404 轉址
const router = createHashRouter([
  {
    element: <RootLayout />,
    children: [
      ...LEGACY.map((path) => ({ path, element: <LegacyRedirect /> })),
      {
        path: 'omaroke',
        element: <GameLayout game="omaroke" />,
        children: [
          { path: 'scan', element: <Scan /> },
          {
            element: <PageLayout game="omaroke" />,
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
              { path: '*', element: <NotFound /> },
            ],
          },
        ],
      },
      {
        path: 'goita',
        element: <GameLayout game="goita" />,
        children: [
          {
            element: <PageLayout game="goita" />,
            children: [
              { index: true, element: <GoitaHome /> },
              { path: 'setup', element: <GoitaSetup /> },
              { path: 'pieces', element: <GoitaPieces /> },
              { path: 'rules', element: <GoitaRules /> },
              { path: 'score', element: <GoitaScore /> },
              { path: 'turn', element: <GoitaTurn /> },
              { path: '*', element: <NotFound /> },
            ],
          },
        ],
      },
      {
        element: <PlainLayout />,
        children: [
          { index: true, element: <Games /> },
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
