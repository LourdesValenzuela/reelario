import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';

const BibliotecaContext = createContext(null);

export function BibliotecaProvider({ children }) {
  const { usuario, obtenerToken } = useAuth();
  const [biblioteca, setBiblioteca] = useState([]);
  const [cargando, setCargando] = useState(false);

  const cargarBiblioteca = useCallback(async () => {
    if (!usuario) { setBiblioteca([]); return; }
    setCargando(true);
    try {
      const res = await fetch('/api/biblioteca', {
        headers: { Authorization: `Bearer ${obtenerToken()}` }
      });
      if (res.ok) {
        const data = await res.json();
        setBiblioteca(data.items);
      }
    } finally {
      setCargando(false);
    }
  }, [usuario, obtenerToken]);

  useEffect(() => { cargarBiblioteca(); }, [cargarBiblioteca]);

  const obtenerItem = (tmdbId, tipo) =>
    biblioteca.find(b => b.tmdbId === String(tmdbId) && b.tipo === tipo);

  const guardarEnBiblioteca = async (datos) => {
    const res = await fetch('/api/biblioteca', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        Authorization: `Bearer ${obtenerToken()}`
      },
      body: JSON.stringify(datos)
    });
    if (res.ok) await cargarBiblioteca();
    return res.ok;
  };

  const eliminarDeBiblioteca = async (tmdbId, tipo) => {
    const res = await fetch(`/api/biblioteca?tmdbId=${tmdbId}&tipo=${tipo}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${obtenerToken()}` }
    });
    if (res.ok) await cargarBiblioteca();
    return res.ok;
  };

  const esFavorito = (tmdbId, tipo) => {
    const item = obtenerItem(tmdbId, tipo);
    return item?.esFavorito || false;
  };

  const estadisticas = {
    total: biblioteca.length,
    vistos: biblioteca.filter(b => b.estado === 'visto').length,
    viendo: biblioteca.filter(b => b.estado === 'viendo').length,
    pendientes: biblioteca.filter(b => b.estado === 'pendiente').length,
    favoritos: biblioteca.filter(b => b.esFavorito).length,
    peliculas: biblioteca.filter(b => b.tipo === 'pelicula').length,
    series: biblioteca.filter(b => b.tipo === 'serie').length,
  };

  return (
    <BibliotecaContext.Provider value={{
      biblioteca, cargando, obtenerItem, guardarEnBiblioteca,
      eliminarDeBiblioteca, esFavorito, estadisticas, recargar: cargarBiblioteca
    }}>
      {children}
    </BibliotecaContext.Provider>
  );
}

export const useBiblioteca = () => {
  const ctx = useContext(BibliotecaContext);
  if (!ctx) throw new Error('useBiblioteca debe usarse dentro de BibliotecaProvider');
  return ctx;
};
