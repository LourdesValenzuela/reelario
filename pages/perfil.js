import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/layout/Layout';
import { useAuth } from '../context/AuthContext';
import { useBiblioteca } from '../context/BibliotecaContext';
import TarjetaTitulo from '../components/ui/TarjetaTitulo';

export default function Perfil() {
  const { usuario, cargando: authCargando } = useAuth();
  const { biblioteca, estadisticas, cargando } = useBiblioteca();
  const router = useRouter();

  useEffect(() => {
    if (!authCargando && !usuario) router.push('/auth/login?redirect=/perfil');
  }, [usuario, authCargando]);

  if (authCargando || !usuario) return <Layout><div className="pagina-cargando">Cargando...</div></Layout>;

  const favoritos = biblioteca.filter(b => b.esFavorito).slice(0, 6);
  const recientes = [...biblioteca].reverse().slice(0, 6);
  const calificados = biblioteca.filter(b => b.calificacion);
  const promedioCalif = calificados.length
    ? (calificados.reduce((s, b) => s + b.calificacion, 0) / calificados.length).toFixed(1)
    : null;

  return (
    <Layout>
      <div className="pagina-perfil">
        <div className="perfil-header">
          <div className="perfil-avatar">{usuario.nombre?.[0]?.toUpperCase()}</div>
          <div className="perfil-datos">
            <h1>{usuario.nombre}</h1>
            <p className="perfil-email">{usuario.email}</p>
            <p className="perfil-fecha">Miembro desde {new Date(usuario.creadoEn).toLocaleDateString('es-ES', { year: 'numeric', month: 'long' })}</p>
          </div>
        </div>

        <div className="perfil-estadisticas">
          <div className="stat-card">
            <span className="stat-numero">{estadisticas.total}</span>
            <span className="stat-nombre">Total en biblioteca</span>
          </div>
          <div className="stat-card visto">
            <span className="stat-numero">{estadisticas.vistos}</span>
            <span className="stat-nombre">Vistos</span>
          </div>
          <div className="stat-card viendo">
            <span className="stat-numero">{estadisticas.viendo}</span>
            <span className="stat-nombre">Viendo</span>
          </div>
          <div className="stat-card pendiente">
            <span className="stat-numero">{estadisticas.pendientes}</span>
            <span className="stat-nombre">Pendientes</span>
          </div>
          <div className="stat-card favoritos">
            <span className="stat-numero">{estadisticas.favoritos}</span>
            <span className="stat-nombre">Favoritos</span>
          </div>
          <div className="stat-card peliculas">
            <span className="stat-numero">{estadisticas.peliculas}</span>
            <span className="stat-nombre">Películas</span>
          </div>
          <div className="stat-card series">
            <span className="stat-numero">{estadisticas.series}</span>
            <span className="stat-nombre">Series</span>
          </div>
          {promedioCalif && (
            <div className="stat-card calificacion">
              <span className="stat-numero">⭐ {promedioCalif}</span>
              <span className="stat-nombre">Calificación promedio</span>
            </div>
          )}
        </div>

        {favoritos.length > 0 && (
          <section className="perfil-seccion">
            <h2>❤️ Mis Favoritos</h2>
            <div className="grilla-titulos">
              {favoritos.map(item => (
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
          </section>
        )}

        {recientes.length > 0 && (
          <section className="perfil-seccion">
            <h2>🕐 Agregados recientemente</h2>
            <div className="grilla-titulos">
              {recientes.map(item => (
                <TarjetaTitulo
                  key={`${item.tmdbId}-${item.tipo}-r`}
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
          </section>
        )}
      </div>
    </Layout>
  );
}
