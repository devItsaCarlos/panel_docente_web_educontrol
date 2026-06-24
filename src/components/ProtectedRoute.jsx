// src/components/ProtectedRoute.jsx
import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { auth } from '../firebase/config';
import { onAuthStateChanged } from 'firebase/auth';

const ProtectedRoute = ({ children }) => {
  // Estados para saber si hay usuario y si Firebase sigue pensando
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // onAuthStateChanged escucha los cambios de sesión en tiempo real
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false); // Firebase ya nos dio una respuesta, dejamos de cargar
    });

    // Limpiamos el listener cuando el componente se desmonta por rendimiento
    return () => unsubscribe();
  }, []);

  // 1er Escenario: Firebase está verificando (Pantalla de carga)
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-tebaev-maroon text-xl font-semibold animate-pulse">
          Verificando credenciales...
        </div>
      </div>
    );
  }

  // 2do Escenario: No hay usuario autenticado (Expulsión)
  if (!user) {
    // Navigate actúa como un redireccionamiento automático y 'replace' 
    // borra el historial para que no puedan volver atrás con el botón del navegador
    return <Navigate to="/login" replace />; 
  }

  // 3er Escenario: El usuario es válido, renderizamos el Dashboard
  return children;
};

export default ProtectedRoute;