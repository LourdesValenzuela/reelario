import { useState } from 'react';
import { useBiblioteca } from '../../context/BibliotecaContext';
import { useAuth } from '../../context/AuthContext';
import Estrellas from './Estrellas';

const ESTADOS = ['pendiente', 'viendo', 'visto'];
const LABELS = { pendiente: 'Pendiente', viendo: 'Viendo', visto: 'Visto' };

export default function BotonBiblioteca({ tmdbId, tipo, titulo, poster }) {
  const { usuario } = useAuth();
  const { obtenerItem, guardarEnBiblioteca, eliminarDeBiblioteca } = useBiblioteca();
  const [abierto, setAbierto] = useState(false);
  const [guardando, setGuardando] = useState(false);

  if (!usuario) return (
    <a href="/auth/login" className="btn-biblioteca btn-añadir">
      + Agregar a biblioteca
    </a>
  );

  const item = obtenerItem(tmdbId, tipo);

  const guardar = async (datos) => {
    setGuardando(true);
    await guardarEnBiblioteca({ tmdbId: String(tmdbId), tipo, titulo, poster, ...datos });
    setGuardando(false);
  };

  const eliminar = async () => {
    setGuardando(true);
    await eliminarDeBiblioteca(String(tmdbId), tipo);
    setGuardando(false);
    setAbierto(false);
  };

  if (!item) {
    return (
      <button onClick={() => guardar({ estado: 'pendiente', esFavorito: false })} disabled={guardando} className="btn-biblioteca btn-añadir">
        {guardando ? 'Guardando...' : '+ Agregar a biblioteca'}
      </button>
    );
  }

  return (
    <div className="biblioteca-control">
      <button onClick={() => setAbierto(!abierto)} className={`btn-biblioteca btn-en-biblioteca estado-${item.estado}`}>
        ✓ {LABELS[item.estado]}
        <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/>
        </svg>
      </button>

      {abierto && (
        <div className="biblioteca-panel">
          <div className="panel-seccion">
            <p className="panel-label">Estado</p>
            <div className="estado-opciones">
              {ESTADOS.map(e => (
                <button key={e} onClick={() => guardar({ estado: e, esFavorito: item.esFavorito, calificacion: item.calificacion })}
                  className={`estado-btn ${item.estado === e ? 'activo' : ''}`}>
                  {LABELS[e]}
                </button>
              ))}
            </div>
          </div>

          <div className="panel-seccion">
            <p className="panel-label">Mi calificación</p>
            <Estrellas
              valor={item.calificacion}
              onChange={cal => guardar({ estado: item.estado, esFavorito: item.esFavorito, calificacion: cal })}
            />
          </div>

          <div className="panel-seccion">
            <button onClick={() => guardar({ estado: item.estado, calificacion: item.calificacion, esFavorito: !item.esFavorito })}
              className={`fav-btn ${item.esFavorito ? 'activo' : ''}`}>
              {item.esFavorito ? '❤️ En favoritos' : '🤍 Agregar a favoritos'}
            </button>
          </div>

          <button onClick={eliminar} disabled={guardando} className="eliminar-btn">
            Eliminar de biblioteca
          </button>
        </div>
      )}
    </div>
  );
}
