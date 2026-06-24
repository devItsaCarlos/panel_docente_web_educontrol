// src/App.jsx
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ProtectedRoute from './components/ProtectedRoute';
import NewsManager from './components/NewsManager';
import ResourceManager from './components/ResourceManager';
import Overview from './components/Overview'; // 1. Importamos el nuevo componente

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<h1 className="text-4xl text-blue-500 bg-gray-200">Bienvenido al Panel - Prueba</h1>} />
        <Route path="/login" element={<Login />} />
        
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } 
        >
          {/* 2. Reemplazamos todo el HTML anterior por el componente Overview */}
          <Route index element={<Overview />} />
          
          <Route path="noticias" element={<NewsManager />} />
          <Route path="recursos" element={<ResourceManager />} />
          
        </Route>
      </Routes>
    </Router>
  );
}

export default App;