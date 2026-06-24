// src/pages/Login.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../firebase/config';
import { signInWithEmailAndPassword } from 'firebase/auth';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  
  // NUEVO: Estado para controlar la animación de inicio de sesión
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    setIsLoggingIn(true); // Encendemos la animación al hacer clic

    try {
      await signInWithEmailAndPassword(auth, email, password);
      
      // Retraso artificial de 500ms para una transición suave
      await new Promise(resolve => setTimeout(resolve, 500));
      
      navigate('/dashboard'); 
    } catch (error) {
      console.error("Error al iniciar sesión:", error.message);
      setError("Credenciales incorrectas o el usuario no existe.");
      setIsLoggingIn(false); // Apagamos la animación si hay un error para que puedan corregir
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-2 relative">
      
      {/* NUEVO: Overlay de Carga para Iniciar Sesión (Spinner) */}
      {isLoggingIn && (
        <div className="fixed inset-0 bg-neutral-900/60 z-[100] flex flex-col items-center justify-center backdrop-blur-sm transition-opacity">
          <div className="w-12 h-12 border-4 border-white/20 border-t-tebaev-gold rounded-full animate-spin"></div>
          <p className="mt-4 text-white font-medium tracking-wide">Autenticando credenciales...</p>
        </div>
      )}

      {/* Columna Izquierda: Imagen e Identidad (Sólo en md y superior) */}
      <div className="bg-tebaev-maroon flex flex-col items-center justify-center p-12 text-white">
        <img
          src="src/image_0.png"
          alt="Logotipo de TEBAEV"
          className="max-w-xs md:max-w-sm h-auto mb-8"
        />
        <div className="text-center space-y-3">
          <h1 className="text-4xl font-bold">Panel de Administración</h1>
          <p className="text-xl font-light text-neutral-200">
            Gestión Académica y Comunicación
          </p>
          <p className="text-xl font-light text-neutral-200">
            Telebachillerato Esperanza Malota
          </p>
        </div>
      </div>

      {/* Columna Derecha: Formulario de Login */}
      <div className="bg-white flex flex-col items-center justify-center p-8 md:p-16">
        <form onSubmit={handleLogin} className="w-full max-w-md space-y-6">
          {/* Encabezado del Formulario */}
          <div className="text-center md:text-left mb-10">
            <h2 className="text-3xl font-extrabold text-neutral-900">
              Bienvenido de nuevo
            </h2>
            <p className="mt-2 text-neutral-600">
              Ingresa tus credenciales para acceder al panel.
            </p>
          </div>

          {/* Bloque para mostrar errores visuales */}
          {error && (
            <div className="p-3 bg-red-100 text-red-700 border border-red-300 rounded-md text-sm">
              {error}
            </div>
          )}

          {/* Campo: Correo Electrónico */}
          <div className="space-y-1.5">
            <label htmlFor="email" className="block text-sm font-medium text-neutral-700">
              Correo Electrónico Docente
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-neutral-300 rounded-md shadow-sm focus:ring-2 focus:ring-tebaev-maroon focus:border-tebaev-maroon"
              placeholder="docente@tebaev.edu.mx"
              disabled={isLoggingIn} // Deshabilitamos el input mientras carga
            />
          </div>

          {/* Campo: Contraseña */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label htmlFor="password" className="block text-sm font-medium text-neutral-700">
                Contraseña
              </label>
              <a href="#" className="text-sm text-tebaev-gold hover:text-tebaev-gold/80">
                ¿Olvidaste tu contraseña?
              </a>
            </div>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 border border-neutral-300 rounded-md shadow-sm focus:ring-2 focus:ring-tebaev-maroon focus:border-tebaev-maroon"
              placeholder="••••••••"
              disabled={isLoggingIn} // Deshabilitamos el input mientras carga
            />
          </div>

          {/* Botón de Iniciar Sesión */}
          <div>
            <button
              type="submit"
              disabled={isLoggingIn} // Deshabilitamos el botón para evitar doble clic
              className={`w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-tebaev-gold ${
                isLoggingIn 
                  ? 'bg-tebaev-gold/60 cursor-not-allowed' 
                  : 'bg-tebaev-gold hover:bg-tebaev-gold/80'
              }`}
            >
              {isLoggingIn ? 'Verificando...' : 'Iniciar Sesión'}
            </button>
          </div>

          {/* Texto de Ayuda/Derechos */}
          <div className="mt-12 text-center text-xs text-neutral-500">
            <p>© 2025 - 2026 Telebachillerato Esperanza Malota.</p>
            <p>Este sistema es exclusivo para personal autorizado.</p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;