import { createBrowserRouter } from 'react-router-dom';
import App from './App';
import { PosPage } from './pages/PosPage';
import { ProductRegistrationPage } from './pages/ProductRegistrationPage';
import { NotFoundPage } from './pages/NotFoundPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      {
        index: true,
        element: <PosPage />,
      },
      {
        path: '/cadastro',
        element: <ProductRegistrationPage />,
      },
      {
        path: '*',
        element: <NotFoundPage />,
      },
    ],
  },
]);
