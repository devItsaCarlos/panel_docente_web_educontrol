// src/pages/Dashboard.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, Link, Outlet } from 'react-router-dom'; 
import { auth, db } from '../firebase/config'; 
import { signOut } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';

const Dashboard = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  
  const navigate = useNavigate();
  const currentUser = auth.currentUser;
  
  // Estado para guardar los datos de Firestore
  const [userData, setUserData] = useState(null);

  // EFECTO BLINDADO: Solo se ejecuta si currentUser realmente existe
  useEffect(() => {
    
    if (!currentUser || !currentUser.uid) return;

    try {
      // Nos conectamos al documento del usuario actual
      const unsub = onSnapshot(doc(db, 'usuarios', currentUser.uid), (docSnap) => {
        if (docSnap.exists()) {
          setUserData(docSnap.data());
        }
      }, (error) => {
        console.error("Error escuchando el perfil:", error);
      });

      // Limpiamos la escucha cuando el componente se cierra
      return () => unsub();
    } catch (error) {
      console.error("Error al configurar onSnapshot:", error);
    }
  }, [currentUser]);

  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await new Promise(resolve => setTimeout(resolve, 500));
      await signOut(auth);
      navigate('/login'); 
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
      setIsLoggingOut(false);
    }
  };
  
  return (
    <div className="flex h-screen bg-gray-100 relative">
      
      {/* Overlay de Carga para Cerrar Sesión */}
      {isLoggingOut && (
        <div className="fixed inset-0 bg-neutral-900/60 z-[100] flex flex-col items-center justify-center backdrop-blur-sm transition-opacity">
          <div className="w-12 h-12 border-4 border-white/20 border-t-tebaev-gold rounded-full animate-spin"></div>
          <p className="mt-4 text-white font-medium tracking-wide">Cerrando sesión de forma segura...</p>
        </div>
      )}

      {/* Overlay para móviles */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 md:hidden transition-opacity"
          onClick={() => setIsSidebarOpen(false)}
        ></div>
      )}

      {/* Barra Lateral (Sidebar) */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-tebaev-maroon text-white flex flex-col
        transform transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0
      `}>
        <div className="p-6 border-b border-white/20 flex justify-between items-center">
          <div>
            <h2 className="text-2xl font-bold">EduControl</h2>
            <p className="text-sm text-neutral-300 mt-1">Panel Docente</p>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="md:hidden text-white hover:text-neutral-300 focus:outline-none"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>
        
        <nav className="flex-1 p-4 space-y-2">
          <Link 
            to="/dashboard" 
            onClick={() => setIsSidebarOpen(false)}
            className="block px-4 py-3 hover:bg-white/10 rounded-md transition-colors font-medium"
          >
            Tablero Principal
          </Link>
          <Link 
            to="/dashboard/noticias" 
            onClick={() => setIsSidebarOpen(false)}
            className="block px-4 py-3 hover:bg-white/10 rounded-md transition-colors"
          >
            Gestor de Noticias
          </Link>
          <Link 
            to="/dashboard/recursos" 
            onClick={() => setIsSidebarOpen(false)}
            className="block px-4 py-3 hover:bg-white/10 rounded-md transition-colors"
          >
            Gestor de Recursos
          </Link>
        </nav>
        
        <div className="p-4 border-t border-white/20">
          <button 
            onClick={handleLogout} 
            className="w-full px-4 py-2 text-left text-sm hover:bg-white/5 rounded-md transition-colors"
          >
            Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* Área Central de Contenido */}
      <main className="flex-1 flex flex-col overflow-hidden">
        
        {/* Cabecera (Topbar) */}
        <header className="h-16 bg-white shadow-sm flex items-center justify-between px-4 md:px-8">
          <div className="flex items-center">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="mr-4 text-neutral-600 hover:text-tebaev-maroon focus:outline-none md:hidden"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path>
              </svg>
            </button>
            <h1 className="text-xl font-semibold text-neutral-800">Tablero Principal</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* LÓGICA DE DATOS: Mostramos el nombre real si existe, sino el correo */}
            <span className="hidden sm:inline-block text-sm font-medium text-neutral-600">
              {userData?.nombre || currentUser?.email || 'Cargando...'}
            </span>
            
            {/* LÓGICA DE LA FOTO DE PERFIL */}
            {userData?.fotoPerfil ? (
              <img 
                src={userData.fotoPerfil} 
                alt="Perfil" 
                className="h-9 w-9 rounded-full object-cover shadow-sm border border-neutral-200" 
              />
            ) : (
              <div className="h-9 w-9 bg-tebaev-gold rounded-full flex items-center justify-center text-white font-bold shadow-sm uppercase">
                {currentUser?.email ? currentUser.email.charAt(0) : 'D'}
              </div>
            )}
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          <Outlet /> 
        </div>
      </main>

    </div>
  );
};

export default Dashboard;