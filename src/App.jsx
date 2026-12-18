// Maršrutai (React Router): kuris puslapis rodomas kokiu adresu
import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import { RequireAuth } from './components/ui';
import Home from './pages/Home';
import ClinicPage from './pages/ClinicPage';
import Appointments from './pages/Appointments';
import Dashboard from './pages/Dashboard';
import UsersPage from './pages/Users';
import { LoginPage, RegisterPage } from './pages/AuthPages';
import NotFound from './pages/NotFound';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="clinics/:clinicId" element={<ClinicPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route path="appointments" element={<RequireAuth><Appointments /></RequireAuth>} />
        <Route
          path="clinics/:clinicId/dashboard"
          element={<RequireAuth roles={['ADMIN', 'DOCTOR']}><Dashboard /></RequireAuth>}
        />
        <Route path="admin/users" element={<RequireAuth roles={['ADMIN']}><UsersPage /></RequireAuth>} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
