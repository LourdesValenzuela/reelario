import { useState } from 'react';
import Link from 'next/link';
import { imagenUrl } from '../../lib/tmdb';
import { useBiblioteca } from '../../context/BibliotecaContext';
import { useAuth } from '../../context/AuthContext';

const ESTADOS = {
  pendiente: { label: 'Pendiente', color: '#f59e0b' },
  viendo:    { label: 'Viendo',    color: '#3b82f6' },
  visto:     { label: 'Visto',     color: '#10b981' },
};

export default function TarjetaTitulo({ item, tipo: tipoProp }) {
  const { usuario } = useAuth();
  const { obtenerItem, guardarEnBiblioteca, eliminarDeBiblioteca } = useBiblioteca();
  const [guardando, setGuardando] = useState(false);

  const tipo = tipoProp || (item.media_type === 'tv' ? 'serie' : 'pelicula');
  const id = item.id;
  const titulo = item.title || item.name;
  const año = (item.release_date || item.first_air_date || '').substring(0, 4);
  const poster = imagenUrl(item.poster_path, 'w300');
  const calificacion = item.vote_average?.toFixed(1);
  const enBiblioteca = usuario ? obtenerItem(id, tipo) : null;

  const guardar = async (campos) => {
    setGuardando(true);
    await guardarEnBiblioteca({
      tmdbId: String(id), tipo, titulo,
      poster: item.poster_path,
      estado: enBiblioteca?.estado || 'pendiente',
      esFavorito: enBiblioteca?.esFavorito || false,
      calificacion: enBiblioteca?.calificacion || null,
      ...campos,
    });
    setGuardando(false);
  };

  const toggleLista = async (e) => {
    e.preventDefault();
    if (guardando) return;
    if (enBiblioteca) {
      await eliminarDeBiblioteca(String(id), tipo);
    } else {
      await guardar({ estado: 'pendiente' });
    }
  };

  const cambiarEstado = async (e, nuevoEstado) => {
    e.preventDefault();
    await guardar({ estado: nuevoEstado });
  };

  const cambiarCalificacion = async (e, estrellas) => {
    e.preventDefault();
    await guardar({ calificacion: estrellas });
  };

  return (
    <div className="tarjeta">
      <Link href={`/serie/${id}`} className="tarjeta-link">
        <div className="tarjeta-poster">
          <img src={poster} alt={titulo} loading="lazy" />

          {calificacion && <span className="tarjeta-rating">⭐ {calificacion}</span>}

          {enBiblioteca && (
            <span className="tarjeta-estado" style={{ background: ESTADOS[enBiblioteca.estado]?.color }}>
              {ESTADOS[enBiblioteca.estado]?.label}
            </span>
          )}

          {/* Panel que aparece al hacer hover */}
          {usuario && (
            <div className="tarjeta-overlay">
              {!enBiblioteca ? (
                <button onClick={toggleLista} className="overlay-agregar" disabled={guardando}>
                  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4"/>
                  </svg>
                  Agregar a mi lista
                </button>
              ) : (
                <>
                  {/* Estrellas */}
                  <div className="overlay-estrellas">
                    {[1, 2, 3, 4, 5].map(n => (
                      <button
                        key={n}
                        onClick={(e) => cambiarCalificacion(e, n)}
                        className={`overlay-estrella ${n <= (enBiblioteca.calificacion || 0) ? 'activa' : ''}`}
                      >★</button>
                    ))}
                  </div>

                  {/* Botones de estado */}
                  <div className="overlay-estados">
                    {Object.entries(ESTADOS).map(([key, val]) => (
                      <button
                        key={key}
                        onClick={(e) => cambiarEstado(e, key)}
                        className={`overlay-estado-btn ${enBiblioteca.estado === key ? 'activo' : ''}`}
                        style={{ '--estado-color': val.color }}
                      >
                        {val.label}
                      </button>
                    ))}
                  </div>

                  {/* Favorito y quitar */}
                  <div className="overlay-bottom">
                    <button
                      onClick={(e) => { e.preventDefault(); guardar({ esFavorito: !enBiblioteca.esFavorito }); }}
                      className={`overlay-fav ${enBiblioteca.esFavorito ? 'activo' : ''}`}
                    >
                      {enBiblioteca.esFavorito ? '❤️' : '🤍'} Favorito
                    </button>
                    <button onClick={toggleLista} className="overlay-quitar">
                      Quitar
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        <div className="tarjeta-info">
          <h3 className="tarjeta-titulo">{titulo}</h3>
          <div className="tarjeta-meta">
            {año && <span className="tarjeta-año">{año}</span>}
            {enBiblioteca?.calificacion && (
              <span className="tarjeta-mi-cal">{'★'.repeat(enBiblioteca.calificacion)}</span>
            )}
          </div>
        </div>
      </Link>
    </div>
  );
}