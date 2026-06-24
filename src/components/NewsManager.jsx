// src/components/NewsManager.jsx
import React, { useState, useEffect } from 'react';
// 1. Ya no importamos 'storage' de firebase
import { db, auth } from '../firebase/config'; 
import { collection, addDoc, query, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';

const NewsManager = () => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [imageFile, setImageFile] = useState(null); 
  const [newsList, setNewsList] = useState([]);
  const [userData, setUserData] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'noticias'), orderBy('timestamp', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const noticiasData = snapshot.docs.map(documento => ({
        id: documento.id,
        ...documento.data()
      }));
      setNewsList(noticiasData);
    });
    return () => unsubscribe();
  }, []);
  
  useEffect(() => {
    if (auth.currentUser?.uid) {
      const unsub = onSnapshot(doc(db, 'usuarios', auth.currentUser.uid), (docSnap) => {
        if (docSnap.exists()) setUserData(docSnap.data());
      });
      return () => unsub();
    }
  }, []);

  const handleInitialSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setShowConfirm(true);
  };

  const confirmPublish = async () => {
    setShowConfirm(false);
    setIsPublishing(true);

    try {
      let imageUrl = "";

      // Subida de imagen a Cloudinary
      if (imageFile) {
        const formData = new FormData();
        formData.append("file", imageFile);
        formData.append("upload_preset", "educontrol_images"); 

        const res = await fetch("https://api.cloudinary.com/v1_1/daw02qtms/image/upload", {
          method: "POST",
          body: formData,
        });

        const cloudData = await res.json();
        imageUrl = cloudData.secure_url; 
      }

      await new Promise(resolve => setTimeout(resolve, 500));

      // Guardamos en Firestore
      await addDoc(collection(db, 'noticias'), {
        titulo: title,
        contenido: content,
        autor: auth.currentUser?.email || 'Dirección TEBAEV',
        fotoAutor: userData?.fotoPerfil || "",
        urlImagen: imageUrl, 
        timestamp: Date.now() 
      });

      // ====================================================================
      // 3. DISPARAR NOTIFICACIÓN PUSH A LOS CELULARES VÍA ONESIGNAL
      // ====================================================================
      
      const oneSignalAppId = "80535289-53fd-43f3-b992-0326826ad836"; 
      
      const restApiKey = "os_v2_app_qbjvfckt7vb7homsamtie2wygymignxx7s4euvn6zot4jm23rwx7ttm75tqytiy625w4ltdcv2pkh4olvjffjhgz2cgrigiivvhuo5i"

      const notificationBody = {
        app_id: oneSignalAppId,
        included_segments: ["All"], 
        headings: { "en": "Nuevo Aviso Oficial", "es": "Nuevo Aviso Oficial" },
        contents: { "en": title, "es": title } 
      };

      await fetch("https://corsproxy.io/?https://onesignal.com/api/v1/notifications", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Basic ${restApiKey}` 
        },
        body: JSON.stringify(notificationBody)
      });
      // ====================================================================

      // Limpiamos el formulario
      setTitle('');
      setContent('');
      setImageFile(null); 
      document.getElementById('imageInput').value = '';

    } catch (error) {
      console.error("Error al publicar la noticia:", error);
      alert('Hubo un error de conexión al publicar el aviso.');
    } finally {
      setIsPublishing(false);
    }
  };

  const handleDelete = async (id) => {
    const confirmar = window.confirm("¿Estás seguro de que deseas eliminar este aviso de la app de los estudiantes?");
    if (confirmar) {
      try {
        await deleteDoc(doc(db, 'noticias', id));
      } catch (error) {
        console.error("Error al eliminar:", error);
        alert("No se pudo eliminar el aviso.");
      }
    }
  };

  const formatearFecha = (timestamp) => {
    if (!timestamp) return 'Reciente';
    const fecha = new Date(timestamp);
    return fecha.toLocaleDateString('es-MX', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8 relative">
      
      {/* --- OVERLAYS --- */}
      {showConfirm && (
        <div className="fixed inset-0 bg-neutral-900/60 z-[90] flex flex-col items-center justify-center p-4 backdrop-blur-sm transition-opacity">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6 overflow-hidden">
            <div className="flex items-center mb-4">
              <div className="bg-amber-100 p-2 rounded-full mr-3">
                <svg className="w-6 h-6 text-tebaev-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
              </div>
              <h3 className="text-lg font-bold text-neutral-900">¿Publicar aviso oficial?</h3>
            </div>
            <p className="text-neutral-600 mb-6 text-sm">Estás a punto de enviar el aviso <span className="font-semibold text-neutral-800">"{title}"</span>. Esta acción notificará inmediatamente a los dispositivos móviles de todos los alumnos. ¿Deseas continuar?</p>
            <div className="flex justify-end space-x-3">
              <button onClick={() => setShowConfirm(false)} className="px-4 py-2 text-sm font-medium text-neutral-700 bg-neutral-100 hover:bg-neutral-200 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-neutral-300">Cancelar</button>
              <button onClick={confirmPublish} className="px-4 py-2 text-sm font-medium text-white bg-tebaev-maroon hover:bg-tebaev-maroon/90 rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-tebaev-maroon">Sí, publicar</button>
            </div>
          </div>
        </div>
      )}

      {isPublishing && (
        <div className="fixed inset-0 bg-neutral-900/60 z-[100] flex flex-col items-center justify-center backdrop-blur-sm transition-opacity">
          <div className="w-12 h-12 border-4 border-white/20 border-t-tebaev-gold rounded-full animate-spin"></div>
          <p className="mt-4 text-white font-medium tracking-wide">Subiendo imagen y publicando...</p>
        </div>
      )}

      {/* --- FORMULARIO IZQUIERDO --- */}
      <div className="w-full lg:w-1/3 bg-white p-6 rounded-lg shadow-sm border border-neutral-200 h-fit">
        <h2 className="text-xl font-bold text-neutral-800 mb-6 flex items-center">
          <svg className="w-6 h-6 mr-2 text-tebaev-maroon" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"></path></svg>
          Publicar Nuevo Aviso
        </h2>
        
        <form onSubmit={handleInitialSubmit} className="space-y-5">
          <div>
            <label htmlFor="title" className="block text-sm font-medium text-neutral-700 mb-1">Título del Aviso</label>
            <input type="text" id="title" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-4 py-2 border border-neutral-300 rounded-md shadow-sm focus:ring-2 focus:ring-tebaev-maroon focus:border-tebaev-maroon disabled:bg-neutral-100" placeholder="Ej. Suspensión de labores, Junta de padres..." />
          </div>

          <div>
            <label htmlFor="content" className="block text-sm font-medium text-neutral-700 mb-1">Contenido o Detalles</label>
            <textarea id="content" required rows="5" value={content} onChange={(e) => setContent(e.target.value)} className="w-full px-4 py-2 border border-neutral-300 rounded-md shadow-sm focus:ring-2 focus:ring-tebaev-maroon focus:border-tebaev-maroon resize-none disabled:bg-neutral-100" placeholder="Escribe aquí los detalles que los alumnos verán en su aplicación móvil..."></textarea>
          </div>

          <div>
            <label className="block text-sm font-medium text-neutral-700 mb-1">
              Imagen de respaldo (Opcional)
            </label>
            <input 
              type="file" 
              id="imageInput"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files[0])}
              className="block w-full text-sm text-neutral-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-tebaev-maroon/10 file:text-tebaev-maroon hover:file:bg-tebaev-maroon/20 transition-colors cursor-pointer"
            />
          </div>

          <button type="submit" className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-tebaev-maroon hover:bg-tebaev-maroon/90 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-tebaev-maroon">
            Publicar en la App
          </button>
        </form>
      </div>

      {/* --- COLUMNA DERECHA --- */}
      <div className="w-full lg:w-2/3">
        <h2 className="text-xl font-bold text-neutral-800 mb-6 flex items-center">
          <svg className="w-6 h-6 mr-2 text-tebaev-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 002-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
          Últimos Avisos Publicados
        </h2>
        
        <div className="space-y-4">
          {newsList.length === 0 ? (
            <div className="bg-white p-8 rounded-lg border border-dashed border-neutral-300 text-center text-neutral-500">
              No hay avisos publicados. Escribe uno en el formulario de la izquierda.
            </div>
          ) : (
            newsList.map((noticia) => (
              <div key={noticia.id} className="bg-white p-5 rounded-lg shadow-sm border border-neutral-200 flex justify-between items-start hover:border-tebaev-gold transition-colors">
                
                {noticia.urlImagen && (
                  <img 
                    src={noticia.urlImagen} 
                    alt="Miniatura" 
                    className="w-20 h-20 object-cover rounded-md mr-4 border border-neutral-200 flex-shrink-0"
                  />
                )}

                <div className="mt-3 flex items-center text-xs text-neutral-500 font-medium">
                    <span className="bg-neutral-100 px-2 py-1 rounded text-neutral-600 mr-3">
                      {formatearFecha(noticia.timestamp)}
                    </span>
                    <div className="flex items-center space-x-2">
                      {noticia.fotoAutor ? (
                        <img src={noticia.fotoAutor} alt="Autor" className="w-6 h-6 rounded-full object-cover border border-neutral-200" />
                      ) : (
                        <div className="w-6 h-6 bg-tebaev-gold rounded-full flex items-center justify-center text-white font-bold uppercase text-[10px]">
                          {noticia.autor.charAt(0)}
                        </div>
                      )}
                      <span className="truncate text-neutral-700">Por: {noticia.autor}</span>
                    </div>
                  </div>
                
                <button onClick={() => handleDelete(noticia.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-md transition-colors flex-shrink-0 ml-4" title="Eliminar aviso">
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

export default NewsManager;