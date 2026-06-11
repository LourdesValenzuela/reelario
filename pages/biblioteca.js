import { useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/layout/Layout';
import { useBiblioteca } from '../context/BibliotecaContext';
import { useAuth } from '../context/AuthContext';
import TarjetaTitulo from '../components/ui/TarjetaTitulo';
import { useEffect } from 'react';

const ESTADOS = { todos: 'Todos', pendiente: 'Pendiente', viendo: 'Viendo', visto: 'Visto' };
const TIPOS = { todos: 'Todos', pelicula: 'Películas', serie: 'Series' };

export default function Biblioteca() {
  const { usuario, cargando: authCargando } = useAuth();
  const { biblioteca, cargando, estadisticas } = useBiblioteca();
  const router = useRouter();
  const [filtroEstado, setFiltroEstado] = useState('todos');
  const [filtroTipo, setFiltroTipo] = useState('todos');
  const [soloFavoritos, setSoloFavoritos] = useState(false);
  const [busqueda, setBusqueda] = useState('');

  useEffect(() => {
    if (!authCargando && !usuario) router.push('/auth/login?redirect=/biblioteca');
  }, [usuario, authCargando]);

  if (authCargando || !usuario) return <Layout><div className="pagina-cargando">Cargando...</div></Layout>;

  const itemsFiltrados = biblioteca.filter(item => {
    if (filtroEstado !== 'todos' && item.estado !== filtroEstado) return false;
    if (filtroTipo !== 'todos' && item.tipo !== filtroTipo) return false;
    if (soloFavoritos && !item.esFavorito) return false;
    if (busqueda && !item.titulo.toLowerCase().includes(busqueda.toLowerCase())) return false;
    return true;
  });

  // Convertir items de biblioteca al formato que espera TarjetaTitulo
  const itemsParaMostrar = itemsFiltrados.map(item => ({
    id: item.tmdbId,
    title: item.tipo === 'pelicula' ? item.titulo : undefined,
    name: item.tipo === 'serie' ? item.titulo : undefined,
    poster_path: item.poster,
    media_type: item.tipo === 'pelicula' ? 'movie' : 'tv',
  }));

  return (
    <Layout>
      <div className="pagina-biblioteca">
        <div className="biblioteca-header">
          <h1>Mi Biblioteca</h1>
          <div className="biblioteca-stats">
            <div className="stat-chip">📽️ {estadisticas.total} títulos</div>
            <div className="stat-chip visto">✓ {estadisticas.vistos} vistos</div>
            <div className="stat-chip viendo">▶ {estadisticas.viendo} viendo</div>
            <div className="stat-chip pendiente">⏳ {estadisticas.pendientes} pendientes</div>
            <div className="stat-chip fav">❤️ {estadisticas.favoritos} favoritos</div>
          </div>
        </div>

        <div className="biblioteca-filtros">
          <input type="text" placeholder="Buscar en mi biblioteca..." value={busqueda}
            onChange={e => setBusqueda(e.target.value)} className="biblioteca-busqueda" />

          <div className="filtros-grupo">
            <span className="filtro-label">Estado:</span>
            {Object.entries(ESTADOS).map(([val, lab]) => (
              <button key={val} onClick={() => setFiltroEstado(val)}
                className={`filtro-btn ${filtroEstado === val ? 'activo' : ''}`}>{lab}</button>
            ))}
          </div>

          <div className="filtros-grupo">
            <span className="filtro-label">Tipo:</span>
            {Object.entries(TIPOS).map(([val, lab]) => (
              <button key={val} onClick={() => setFiltroTipo(val)}
                className={`filtro-btn ${filtroTipo === val ? 'activo' : ''}`}>{lab}</button>
            ))}
          </div>

          <button onClick={() => setSoloFavoritos(!soloFavoritos)}
            className={`filtro-btn ${soloFavoritos ? 'activo' : ''}`}>
            ❤️ Solo favoritos
          </button>
        </div>

        {cargando ? (
          <div className="grilla-loading">
            {Array.from({ length: 8 }).map((_, i) => <div key={i} className="tarjeta-skeleton" />)}
          </div>
        ) : itemsParaMostrar.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">{biblioteca.length === 0 ? '📚' : '🔍'}</span>
            <p>{biblioteca.length === 0 ? 'Tu biblioteca está vacía. ¡Empieza a agregar títulos!' : 'No hay títulos con estos filtros'}</p>
            {biblioteca.length === 0 && (
              <a href="/buscar" className="btn-primary" style={{marginTop: '1rem', display: 'inline-block'}}>Explorar catálogo</a>
            )}
          </div>
        ) : (
          <>
            <p className="resultados-count">{itemsParaMostrar.length} título{itemsParaMostrar.length !== 1 ? 's' : ''}</p>
            <div className="grilla-titulos">
              {itemsFiltrados.map(item => (
                <TarjetaTitulo
                  key={`${item.tmdbId}-${item.tipo}`}
                  item={{
                    id: item.tmdbId,
                    title: item.tipo === 'pelicula' ? item.titulo : undefined,
                    name: item.tipo === 'serie' ? item.titulo : undefined,
                    poster_path: item.poster,
                    media_type: item.tipo === 'pelicula' ? 'movie' : 'tv',
                  }}
                  tipo={item.tipo}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </Layout>
  );
}
