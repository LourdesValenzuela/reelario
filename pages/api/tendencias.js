import { tmdb } from '../../lib/tmdb';

export default async function handler(req, res) {
  try {
    const [populares, mejores] = await Promise.all([
      tmdb.popularescDramas(1),
      tmdb.mejorCalificadas()
    ]);
    return res.status(200).json({
      populares: populares.results?.slice(0, 12) || [],
      mejores: mejores.results?.slice(0, 12) || []
    });
  } catch (e) {
    return res.status(500).json({ error: 'Error al cargar tendencias' });
  }
}