import { db } from '../../lib/db';
import { obtenerUsuarioDeSolicitud } from '../../lib/auth';

const TMDB_BASE = 'https://api.themoviedb.org/3';
const TMDB_KEY = process.env.NEXT_PUBLIC_TMDB_API_KEY || '';

async function buscarSerie(nombre) {
  const res = await fetch(
    `${TMDB_BASE}/search/tv?api_key=${TMDB_KEY}&query=${encodeURIComponent(nombre)}&language=es-MX&include_adult=false`
  );
  const data = await res.json();
  return data.results?.[0] || null;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });

  const payload = obtenerUsuarioDeSolicitud(req);
  if (!payload) return res.status(401).json({ error: 'No autorizado' });

  const { nombres } = req.body; // array de strings
  if (!Array.isArray(nombres) || nombres.length === 0)
    return res.status(400).json({ error: 'Lista vacía' });

  const resultados = [];

  for (const nombre of nombres) {
    const limpio = nombre.trim();
    if (!limpio) continue;

    try {
      const serie = await buscarSerie(limpio);
      if (!serie) {
        resultados.push({ nombre: limpio, estado: 'no_encontrado' });
        continue;
      }

      db.biblioteca.upsert({
        usuarioId: payload.id,
        tmdbId: String(serie.id),
        tipo: 'serie',
        titulo: serie.name,
        poster: serie.poster_path || null,
        estado: 'pendiente',
        esFavorito: false,
        calificacion: null,
      });

      resultados.push({ nombre: limpio, estado: 'agregado', titulo: serie.name, poster: serie.poster_path });
    } catch {
      resultados.push({ nombre: limpio, estado: 'error' });
    }
  }

  return res.status(200).json({ resultados });
}