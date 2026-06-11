import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Layout from '../../components/layout/Layout';
import BotonBiblioteca from '../../components/ui/BotonBiblioteca';
import { imagenUrl, tmdb } from '../../lib/tmdb';

const ORIGEN = { CN: '🇨🇳 China', TW: '🇹🇼 Taiwan', HK: '🇭🇰 Hong Kong' };

export default function DetalleSerie() {
  const router = useRouter();
  const { id } = router.query;
  const [serie, setSerie] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    if (!id) return;
    tmdb.serieDetalle(id)
      .then(data => { setSerie(data); setCargando(false); })
      .catch(() => setCargando(false));
  }, [id]);

  if (cargando) return <Layout><div className="pagina-cargando">Cargando drama...</div></Layout>;
  if (!serie || serie.success === false) return <Layout><div className="pagina-error">Drama no encontrado</div></Layout>;

  const año = serie.first_air_date?.substring(0, 4);
  const reparto = serie.credits?.cast?.slice(0, 8) || [];
  const paises = serie.origin_country?.map(c => ORIGEN[c] || c).join(' · ') || '';
  const episodiosPorTemp = serie.episode_run_time?.[0];
  const estaActiva = serie.status === 'Returning Series' || serie.status === 'In Production';
  const estaFinalizada = serie.status === 'Ended' || serie.status === 'Canceled';

  const estadoLabel = estaActiva ? 'En emisión' : estaFinalizada ? (serie.status === 'Canceled' ? 'Cancelada' : 'Finalizada') : serie.status || '';

  return (
    <Layout>
      <div className="detalle-pagina">
        <div className="detalle-backdrop" style={{
          backgroundImage: serie.backdrop_path ? `url(${imagenUrl(serie.backdrop_path, 'w1280')})` : 'none'
        }}>
          <div className="backdrop-overlay" />
        </div>

        <div className="detalle-contenido">
          <div className="detalle-poster-col">
            <img src={imagenUrl(serie.poster_path, 'w500')} alt={serie.name} className="detalle-poster" />
            <BotonBiblioteca tmdbId={id} tipo="serie" titulo={serie.name} poster={serie.poster_path} />
          </div>

          <div className="detalle-info-col">
            <div className="detalle-origen-row">
              {paises && <span className="detalle-pais">{paises}</span>}
              <span className={`detalle-tipo-badge ${estaActiva ? 'activo' : ''}`}>C-Drama</span>
            </div>

            <h1 className="detalle-titulo">{serie.name}</h1>
            {serie.original_name && serie.original_name !== serie.name && (
              <p className="detalle-nombre-original">{serie.original_name}</p>
            )}
            {serie.tagline && <p className="detalle-tagline">&ldquo;{serie.tagline}&rdquo;</p>}

            <div className="detalle-meta">
              {año && <span>📅 {año}</span>}
              {serie.number_of_seasons && (
                <span>📺 {serie.number_of_seasons} temporada{serie.number_of_seasons > 1 ? 's' : ''}</span>
              )}
              {serie.number_of_episodes && (
                <span>🎬 {serie.number_of_episodes} episodios</span>
              )}
              {episodiosPorTemp && <span>⏱ {episodiosPorTemp} min/ep</span>}
              {serie.vote_average > 0 && <span>⭐ {serie.vote_average?.toFixed(1)}</span>}
              {estadoLabel && (
                <span className={`estado-serie ${estaActiva ? 'activa' : estaFinalizada ? 'finalizada' : ''}`}>
                  {estadoLabel}
                </span>
              )}
            </div>

            <div className="detalle-generos">
              {serie.genres?.map(g => (
                <span key={g.id} className="genero-tag">{g.name}</span>
              ))}
            </div>

            {serie.overview && (
              <div className="detalle-seccion">
                <h3>Sinopsis</h3>
                <p>{serie.overview}</p>
              </div>
            )}

            {serie.networks?.length > 0 && (
              <div className="detalle-seccion">
                <h3>Plataforma / Cadena</h3>
                <div className="networks-lista">
                  {serie.networks.map(n => (
                    <span key={n.id} className="network-tag">{n.name}</span>
                  ))}
                </div>
              </div>
            )}

            {serie.created_by?.length > 0 && (
              <div className="detalle-seccion">
                <h3>Creador / Director</h3>
                <p>{serie.created_by.map(c => c.name).join(', ')}</p>
              </div>
            )}

            {reparto.length > 0 && (
              <div className="detalle-seccion">
                <h3>Reparto principal</h3>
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