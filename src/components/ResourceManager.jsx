// src/components/ResourceManager.jsx
import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase/config'; 
import { collection, addDoc, query, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';

const ResourceManager = () => {
  // 1. Zona de estados limpia y sin duplicados
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [materia, setMateria] = useState(''); 
  const [grupoDestino, setGrupoDestino] = useState('1A'); 
  const [file, setFile] = useState(null); 
  const [resourcesList, setResourcesList] = useState([]);

  // Estados de UX
  const [showConfirm, setShowConfirm] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'recursos'), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const recursosData = snapshot.docs.map(documento => ({
        id: documento.id,
        ...documento.data()
      }));
      setResourcesList(recursosData);
    });
    return () => unsubscribe();
  }, []);

  const handleInitialSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !file || !materia.trim()) {
      alert("El título, la materia y el archivo son obligatorios.");
      return;
    }
    setShowConfirm(true);
  };

  const confirmUpload = async () => {
    setShowConfirm(false);
    setIsUploading(true);

    try {
      let fileUrl = "";
      let fileFormat = "";

      if (file) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", "educontrol_images"); 

        const res = await fetch("https://api.cloudinary.com/v1_1/daw02qtms/auto/upload", {
          method: "POST",
          body: formData,
        });

        const cloudData = await res.json();
        
        if (cloudData.error) {
            throw new Error(cloudData.error.message);
        }

        fileUrl = cloudData.secure_url; 
        fileFormat = cloudData.format || "pdf"; 
      }

      await new Promise(resolve => setTimeout(resolve, 500));

      await addDoc(collection(db, 'recursos'), {
        titulo: title,
        descripcion: description,
        materia: materia, 
        grupo: grupoDestino,
        tipo: fileFormat, 
        url: fileUrl,     
        autor: auth.currentUser?.email || 'Docente TEBAEV', 
        timestamp: Date.now() 
      });

      setTitle('');
      setDescription('');
      setMateria('');
      setFile(null); 
      document.getElementById('fileInput').value = '';

    } catch (error) {
      console.error("Error al subir el recurso:", error);
      alert(`Hubo un error al subir el archivo: ${error.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmar = window.confirm("¿Eliminar este material de la plataforma?");
    if (confirmar) {
      try {
        await deleteDoc(doc(db, 'recursos', id));
      } catch (error) {
        console.error("Error al eliminar:", error);
        alert("No se pudo eliminar el recurso.");
      }
    }
  };

  const formatearFecha = (timestamp) => {
    if (!timestamp) return 'Reciente';
    const fecha = new Date(timestamp);
    return fecha.toLocaleDateString('es-MX', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 relative">
      
      {/* --- OVERLAYS --- */}
      {showConfirm && (
        <div className="fixed inset-0 bg-neutral-900/60 z-[90] flex flex-col items-center justify-center p-4 backdrop-blur-sm transition-opacity">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 overflow-hidden">
            <div className="flex items-center mb-4">
              <div className="bg-blue-100 p-2 rounded-full mr-3">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
              </div>
              <h3 className="text-lg font-bold text-neutral-900">¿Subir material académico?</h3>
            </div>
            <p className="text-neutral-600 mb-6 text-sm">Los estudiantes podrán descargar el archivo <span className="font-semibold text-neutral-800">"{file?.name}"</span> inmediatamente en sus celulares. ¿Deseas continuar?</p>
            <div className="flex justify-end space-x-3">
              <button onClick={() => setShowConfirm(false)} className="px-4 py-2 text-sm font-medium text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-md transition-colors">Cancelar</button>
              <button onClick={confirmUpload} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors">Sí, subir archivo</button>
            </div>
          </div>
        </div>
      )}

      {isUploading && (
        <div className="fixed inset-0 bg-neutral-900/60 z-[100] flex flex-col items-center justify-center backdrop-blur-sm transition-opacity">
          <div className="w-12 h-12 border-4 border-white/20 border-t-blue-500 rounded-full animate-spin"></div>
          <p className="mt-4 text-white font-medium tracking-wide">Subiendo documento a la nube...</p>
        </div>
      )}

      {/* --- FORMULARIO IZQUIERDO --- */}
      <div className="w-full lg:w-1/3 bg-white p-6 rounded-lg shadow-sm border border-neutral-200 h-fit">
        <h2 className="text-xl font-bold text-neutral-800 mb-6 flex items-center">
          <svg className="w-6 h-6 mr-2 text-tebaev-maroon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
          Nuevo Material Académico
        </h2>
        
        <form onSubmit={handleInitialSubmit} className="space-y-5">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-neutral-700 mb-1">Título del Recurso</label>
            <input type="text" id="title" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-4 py-2 border border-neutral-300 rounded-md shadow-sm focus:ring-2 focus:ring-tebaev-maroon focus:border-tebaev-maroon" placeholder="Ej. Guía de Estudio 1er Parcial..." />
          </div>

          {/* Campo de Materia */}
          <div>
            <label htmlFor="materia" className="block text-sm font-medium text-neutral-700 mb-1">Materia</label>
            <input type="text" id="materia" required value={materia} onChange={(e) => setMateria(e.target.value)} className="w-full px-4 py-2 border border-neutral-300 rounded-md shadow-sm focus:ring-2 focus:ring-tebaev-maroon focus:border-tebaev-maroon" placeholder="Ej. Matemáticas, Historia..." />
          </div>

          {/* Campo de Grupo Destino */}
          <div>
            <label htmlFor="grupoDestino" className="block text-sm font-medium text-neutral-700 mb-1">Grupo Destino</label>
            <select 
              id="grupoDestino" 
              value={grupoDestino} 
              onChange={(e) => setGrupoDestino(e.target.value)}
              className="w-full px-4 py-2 border border-neutral-300 rounded-md shadow-sm focus:ring-2 focus:ring-tebaev-maroon focus:border-tebaev-maroon"
            >
              <option value="1A">Grupo 1A</option>
              <option value="2A">Grupo 2A</option>
              <option value="3A">Grupo 3A</option>
              <option value="4A">Grupo 4A</option>
              <option value="5A">Grupo 5A</option>
              <option value="6A">Grupo 6A</option>
            </select>
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium text-neutral-700 mb-1">Instrucciones (Opcional)</label>
            <textarea id="description" rows="3" value={description} onChange={(e) => setDescription(e.target.value)} className="w-full px-4 py-2 border border-neutral-300 rounded-md shadow-sm focus:ring-2 focus:ring-tebaev-maroon focus:border-tebaev-maroon resize-none" placeholder="Ej. Leer el capítulo 2 para la tarea..."></textarea>
          </div>

          <div className="p-4 border-2 border-dashed border-neutral-300 rounded-lg bg-neutral-50 text-center hover:bg-neutral-100 transition-colors">
            <label className="block text-sm font-medium text-neutral-700 mb-2 cursor-pointer">
              Seleccionar Documento (PDF, Word, etc.)
            </label>
            <input 
              type="file" 
              id="fileInput"
              required
              accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx"
              onChange={(e) => setFile(e.target.files[0])}
              className="block w-full text-sm text-neutral-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-tebaev-maroon/10 file:text-tebaev-maroon hover:file:bg-tebaev-maroon/20 cursor-pointer"
            />
          </div>

          <button type="submit" className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-tebaev-maroon hover:bg-tebaev-maroon/90 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-tebaev-maroon">
            Subir a la Plataforma
          </button>
        </form>
      </div>

      {/* --- COLUMNA DERECHA --- */}
      <div className="w-full lg:w-2/3">
        <h2 className="text-xl font-bold text-neutral-800 mb-6 flex items-center">
          <svg className="w-6 h-6 mr-2 text-tebaev-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"></path></svg>
          Archivos Disponibles
        </h2>
        
        <div className="space-y-4">
          {resourcesList.length === 0 ? (
            <div className="bg-white p-8 rounded-lg border border-dashed border-neutral-300 text-center text-neutral-500">
              No hay recursos subidos aún. Usa el formulario de la izquierda para compartir el primer archivo.
            </div>
          ) : (
            resourcesList.map((recurso) => (
              <div key={recurso.id} className="bg-white p-5 rounded-lg shadow-sm border border-neutral-200 flex justify-between items-center hover:border-tebaev-gold transition-colors">
                
                <div className="w-12 h-12 rounded-lg bg-red-100 flex items-center justify-center flex-shrink-0 mr-4 text-red-600">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path></svg>
                </div>

                <div className="flex-1 min-w-0">
                  <h3 className="text-lg font-semibold text-neutral-900 truncate">
                    <a href={recurso.url} target="_blank" rel="noreferrer" className="hover:text-blue-600 hover:underline">
                      {recurso.titulo}
                    </a>
                  </h3>
                  <p className="text-sm text-neutral-500 mt-1 truncate">
                    <span className="font-medium text-neutral-700">{recurso.materia}</span> • {recurso.descripcion}
                  </p>
                  <div className="mt-2 flex items-center text-xs text-neutral-400 font-medium">
                    <span className="bg-neutral-100 px-2 py-1 rounded text-neutral-600 mr-3 uppercase">
                      {recurso.tipo || 'DOC'}
                    </span>
                    <span className="mr-3">{formatearFecha(recurso.timestamp)}</span>
                    <span className="bg-tebaev-gold text-white px-2 py-1 rounded mr-3 font-bold">
                      {recurso.grupo || 'General'}
                    </span>
                    <span className="truncate">Subido por: {recurso.autor}</span>
                  </div>
                </div>
                
                <button onClick={() => handleDelete(recurso.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-md transition-colors flex-shrink-0 ml-4" title="Eliminar recurso">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                </button>
              </div>
            ))
          )}
        </div>
      </div>
      
    </div>
  );
};

export default ResourceManager;