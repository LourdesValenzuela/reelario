const TMDB_BASE = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p';

export const TMDB_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY || '';

export const imagenUrl = (path, tamano = 'w500') =>
  path ? `${TMDB_IMAGE_BASE}/${tamano}${path}` : '/placeholder-poster.svg';

export const GENEROS_CDRAMA = [
  { id: 18, nombre: 'Drama' },
  { id: 10749, nombre: 'Romance' },
  { id: 28, nombre: 'Accion' },
  { id: 14, nombre: 'Fantasia' },
  { id: 36, nombre: 'Historia' },
  { id: 9648, nombre: 'Misterio' },
  { id: 35, nombre: 'Comedia' },
  { id: 10759, nombre: 'Aventura' },
];

function deduplicar(lista) {
  const vistos = new Set();
  return lista.filter(s => {
    if (vistos.has(s.id)) return false;
    vistos.add(s.id);
    return true;
  });
}

async function fetchJSON(url) {
  const res = await fetch(url);
  return res.json();
}

export const tmdb = {
  async buscar(query, pagina = 1) {
    return fetchJSON(
      `${TMDB_BASE}/search/tv?api_key=${TMDB_KEY}&query=${encodeURIComponent(query)}&page=${pagina}&language=es-MX&include_adult=false`
    );
  },

  async serieDetalle(id) {
    return fetchJSON(
      `${TMDB_BASE}/tv/${id}?api_key=${TMDB_KEY}&language=es-MX&append_to_response=credits,videos,external_ids`
    );
  },

  async popularescDramas(pagina = 1) {
    const [cn, tw] = await Promise.all([
      fetchJSON(`${TMDB_BASE}/discover/tv?api_key=${TMDB_KEY}&language=es-MX&with_origin_country=CN&first_air_date.gte=2010-01-01&without_genres=16&sort_by=popularity.desc&page=${pagina}`),
      fetchJSON(`${TMDB_BASE}/discover/tv?api_key=${TMDB_KEY}&language=es-MX&with_origin_country=TW&first_air_date.gte=2010-01-01&without_genres=16&sort_by=popularity.desc&page=${pagina}`),
    ]);
    const combinados = deduplicar([...(cn.results || []), ...(tw.results || [])])
      .sort((a, b) => b.popularity - a.popularity);
    return {
      results: combinados,
      total_pages: Math.max(cn.total_pages || 1, tw.total_pages || 1)
    };
  },

  async porGenero(generoId, pagina = 1) {
    const [cn, tw] = await Promise.all([
      fetchJSON(`${TMDB_BASE}/discover/tv?api_key=${TMDB_KEY}&language=es-MX&with_origin_country=CN&first_air_date.gte=2010-01-01&without_genres=16&with_genres=${generoId}&sort_by=popularity.desc&page=${pagina}`),
      fetchJSON(`${TMDB_BASE}/discover/tv?api_key=${TMDB_KEY}&language=es-MX&with_origin_country=TW&first_air_date.gte=2010-01-01&without_genres=16&with_genres=${generoId}&sort_by=popularity.desc&page=${pagina}`),
    ]);
    const combinados = deduplicar([...(cn.results || []), ...(tw.results || [])])
      .sort((a, b) => b.popularity - a.popularity);
    return {
      results: combinados,
      total_pages: Math.max(cn.total_pages || 1, tw.total_pages || 1)
    };
  },

  async mejorCalificadas() {
    const [cn, tw] = await Promise.all([
      fetchJSON(`${TMDB_BASE}/discover/tv?api_key=${TMDB_KEY}&language=es-MX&with_origin_country=CN&first_air_date.gte=2010-01-01&without_genres=16&sort_by=vote_average.desc&vote_count.gte=50&page=1`),
      fetchJSON(`${TMDB_BASE}/discover/tv?api_key=${TMDB_KEY}&language=es-MX&with_origin_country=TW&first_air_date.gte=2010-01-01&without_genres=16&sort_by=vote_average.desc&vote_count.gte=50&page=1`),
    ]);
    const combinados = deduplicar([...(cn.results || []), ...(tw.results || [])])
      .sort((a, b) => b.vote_average - a.vote_average);
    return { results: combinados };
  }
};