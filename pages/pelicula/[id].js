import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/layout/Layout';
import BotonBiblioteca from '../../components/ui/BotonBiblioteca';
import { imagenUrl, tmdb } from '../../lib/tmdb';

export default function DetallePelicula() {
  const router = useRouter();
  const { id } = router.query;
  const [pelicula, setPelicula] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (!id) return;
    tmdb.peliculaDetalle(id)
      .then(data => { setPelicula(data); setCargando(false); })
      .catch(() => setCargando(false));
  }, [id]);

  if (cargando) return <Layout><div className="pagina-cargando">Cargando...</div></Layout>;
  if (!pelicula || pelicula.success === false) return <Layout><div className="pagina-error">Película no encontrada</div></Layout>;

  const año = pelicula.release_date?.substring(0, 4);
  const duracion = pelicula.runtime ? `${Math.floor(pelicula.runtime / 60)}h ${pelicula.runtime % 60}m` : null;
  const director = pelicula.credits?.crew?.find(c => c.job === 'Director');
  const reparto = pelicula.credits?.cast?.slice(0, 6) || [];

  return (
    <Layout>
      <div className="detalle-pagina">
        <div className="detalle-backdrop" style={{
          backgroundImage: pelicula.backdrop_path ? `url(${imagenUrl(pelicula.backdrop_path, 'w1280')})` : 'none'
        }}>
          <div className="backdrop-overlay" />
        </div>

        <div className="detalle-contenido">
          <div className="detalle-poster-col">
            <img src={imagenUrl(pelicula.poster_path, 'w500')} alt={pelicula.title} className="detalle-poster" />
            <BotonBiblioteca tmdbId={id} tipo="pelicula" titulo={pelicula.title} poster={pelicula.poster_path} />
          </div>

          <div className="detalle-info-col">
            <div className="detalle-tipo-badge">Película</div>
            <h1 className="detalle-titulo">{pelicula.title}</h1>
            {pelicula.tagline && <p className="detalle-tagline">"{pelicula.tagline}"</p>}

            <div className="detalle-meta">
              {año && <span>{año}</span>}
              {duracion && <span>{duracion}</span>}
              {pelicula.vote_average > 0 && <span>⭐ {pelicula.vote_average?.toFixed(1)}</span>}
              {pelicula.original_language && <span>{pelicula.original_language.toUpperCase()}</span>}
            </div>

            <div className="detalle-generos">
              {pelicula.genres?.map(g => (
                <span key={g.id} className="genero-tag">{g.name}</span>
              ))}
            </div>

            {pelicula.overview && (
              <div className="detalle-seccion">
                <h3>Sinopsis</h3>
                <p>{pelicula.overview}</p>
              </div>
            )}

            {director && (
              <div className="detalle-seccion">
                <h3>Director</h3>
                <p>{director.name}</p>
              </div>
            )}

            {reparto.length > 0 && (
              <div className="detalle-seccion">
                <h3>Reparto</h3>
                <div className="reparto-lista">
                  {reparto.map(a => (
                    <div key={a.id} className="actor-item">
                      {a.profile_path
                        ? <img src={imagenUrl(a.profile_path, 'w185')} alt={a.name} />
                        : <div className="actor-placeholder">{a.name[0]}</div>
                      }
                      <div>
                        <p className="actor-nombre">{a.name}</p>
                        <p className="actor-personaje">{a.character}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
