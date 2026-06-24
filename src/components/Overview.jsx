// src/components/Overview.jsx
import React, { useState, useEffect } from 'react';
import { db } from '../firebase/config';
// Importamos query y where para filtrar por grupo
import { collection, getCountFromServer, query, where } from 'firebase/firestore';

const Overview = () => {
  const [grupoActivo, setGrupoActivo] = useState(""); // Estado inicial vacío
  const [stats, setStats] = useState({
    alumnos: 0,
    noticias: 0,
    recursos: 0
  });
  const [isLoading, setIsLoading] = useState(true);

  // 1. Efecto global: Carga noticias y recursos totales al iniciar
  useEffect(() => {
    const fetchGlobalStats = async () => {
      try {
        const snapshotNoticias = await getCountFromServer(collection(db, 'noticias'));
        const snapshotRecursos = await getCountFromServer(collection(db, 'recursos'));
        
        setStats(prev => ({
          ...prev,
          noticias: snapshotNoticias.data().count,
          recursos: snapshotRecursos.data().count
        }));
      } catch (error) {
        console.error("Error al obtener estadísticas globales:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchGlobalStats();
  }, []);

  // 2. Efecto dinámico: Cuenta los alumnos SOLO cuando se elige un grupo
  useEffect(() => {
    const fetchAlumnosPorGrupo = async () => {
      if (!grupoActivo) {
        // Si no hay grupo, los alumnos son 0
        setStats(prev => ({ ...prev, alumnos: 0 }));
        return;
      }

      try {
        // Hacemos la consulta filtrando por el grupo exacto
        const q = query(collection(db, 'alumnos'), where('grupo', '==', grupoActivo));
        const snapshotAlumnos = await getCountFromServer(q);
        
        setStats(prev => ({
          ...prev,
          alumnos: snapshotAlumnos.data().count
        }));
      } catch (error) {
        console.error("Error al obtener alumnos del grupo:", error);
      }
    };

    fetchAlumnosPorGrupo();
  }, [grupoActivo]); // Este efecto se dispara cada vez que cambia el grupoActivo

  return (
    <div>
      {/* Selector de Grupo */}
      <div className="mb-8 bg-white p-4 rounded-lg shadow-sm border border-neutral-200 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-neutral-800">Vista de Grupo</h2>
          <p className="text-sm text-neutral-500">Selecciona un grupo para ver sus métricas específicas.</p>
        </div>
        <select 
          value={grupoActivo} 
          onChange={(e) => setGrupoActivo(e.target.value)}
          className="px-4 py-2 border border-neutral-300 rounded-md shadow-sm focus:ring-2 focus:ring-tebaev-maroon focus:border-tebaev-maroon bg-neutral-50 font-medium text-neutral-700"
        >
          <option value="">Selecciona un grupo...</option>
          <option value="1A">Grupo 1A</option>
          <option value="2A">Grupo 2A</option>
          <option value="3A">Grupo 3A</option>
          <option value="4A">Grupo 4A</option>
          <option value="5A">Grupo 5A</option>
          <option value="6A">Grupo 6A</option>
        </select>
      </div>

      {/* Tarjetas */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 md:gap-6 mb-8">
        
        {/* Tarjeta Alumnos */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-neutral-200 relative overflow-hidden transition-all">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <svg className="w-16 h-16 text-tebaev-maroon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
          </div>
          <h3 className="text-neutral-500 text-sm font-medium">
            Alumnos {grupoActivo ? `en ${grupoActivo}` : 'Activos'}
          </h3>
          <p className="text-3xl font-bold text-neutral-800 mt-2">
            {!grupoActivo ? '0' : stats.alumnos}
          </p>
        </div>

        {/* Tarjeta Noticias */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-neutral-200 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <svg className="w-16 h-16 text-tebaev-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9.5a2.5 2.5 0 00-2.5-2.5H14"></path></svg>
          </div>
          <h3 className="text-neutral-500 text-sm font-medium">Avisos Generales</h3>
          <p className="text-3xl font-bold text-neutral-800 mt-2">
            {isLoading ? <span className="animate-pulse">...</span> : stats.noticias}
          </p>
        </div>

        {/* Tarjeta Recursos */}
        <div className="bg-white p-6 rounded-lg shadow-sm border border-neutral-200 relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <svg className="w-16 h-16 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"></path></svg>
          </div>
          <h3 className="text-neutral-500 text-sm font-medium">Recursos Totales</h3>
          <p className="text-3xl font-bold text-neutral-800 mt-2">
            {isLoading ? <span className="animate-pulse">...</span> : stats.recursos}
          </p>
        </div>

      </div>
    </div>
  );
};

export default Overview;