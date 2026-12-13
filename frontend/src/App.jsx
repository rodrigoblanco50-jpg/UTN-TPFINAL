import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';
import PhotoBackground from './components/PhotoBackground';
import Home from './pages/Home';
import Register from './pages/Register';
import Login from './pages/Login';
import CheckEmail from './pages/CheckEmail';
import VerifyEmail from './pages/VerifyEmail';
import Courts from './pages/Courts';
import CourtDetail from './pages/CourtDetail';
import CourtForm from './pages/CourtForm';
import MyReservations from './pages/MyReservations';
import ReservationDetail from './pages/ReservationDetail';
import ReservationForm from './pages/ReservationForm';
import AdminReservations from './pages/AdminReservations';
import NotFound from './pages/NotFound';

const YEAR = new Date().getFullYear();

export default function App() {
  return (
    <div className="app">
      <Navbar />
      <main className="main">
        <Routes>
          {/* Públicas */}
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/check-email" element={<CheckEmail />} />
          <Route path="/verify/:token" element={<VerifyEmail />} />
          {/* Páginas con la foto de fondo */}
          <Route element={<PhotoBackground />}>
            <Route path="/courts" element={<Courts />} />
            <Route path="/courts/:id" element={<CourtDetail />} />
          </Route>

          {/* Requieren sesión */}
          <Route element={<ProtectedRoute />}>
            <Route path="/reservations" element={<MyReservations />} />
            <Route path="/reservations/:id" element={<ReservationDetail />} />
            <Route element={<PhotoBackground />}>
              <Route path="/reservations/new" element={<ReservationForm />} />
              <Route path="/reservations/:id/edit" element={<ReservationForm />} />
            </Route>
          </Route>

          {/* Requieren sesión + rol admin */}
          <Route element={<ProtectedRoute adminOnly />}>
            <Route path="/courts/new" element={<CourtForm />} />
            <Route path="/courts/:id/edit" element={<CourtForm />} />
            <Route path="/admin/reservations" element={<AdminReservations />} />
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="footer">
        <div className="container">Canchas Basket · Trabajo Final UTN · {YEAR}</div>
      </footer>
    </div>
  );
}
