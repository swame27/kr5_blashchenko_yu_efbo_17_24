import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Lazy loading — практика 25 (code splitting)
const LoginPage   = lazy(() => import('./pages/LoginPage'));
const BoardPage   = lazy(() => import('./pages/BoardPage'));
const AboutPage   = lazy(() => import('./pages/AboutPage'));

function Loader() {
  return (
    <div style={{ display:'flex', justifyContent:'center', alignItems:'center', height:'100vh' }}>
      <p style={{ color:'#6b7280', fontSize:'1rem' }}>Загрузка...</p>
    </div>
  );
}

function PrivateRoute({ children }) {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
}

export default function App() {
  return (
    <Suspense fallback={<Loader />}>
      <Routes>
        <Route path="/login"  element={<LoginPage />} />
        <Route path="/about"  element={<AboutPage />} />
        <Route path="/" element={
          <PrivateRoute>
            <BoardPage />
          </PrivateRoute>
        } />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Suspense>
  );
}
