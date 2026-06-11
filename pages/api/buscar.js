import { tmdb } from '../../lib/tmdb';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Método no permitido' });
  const { q, pagina = 1, genero } = req.query;

  try {
    let data;
    if (genero) {
      data = await tmdb.porGenero(genero, pagina);
    } else if (q) {
      data = await tmdb.buscar(q, pagina);
    } else {
      data = await tmdb.popularescDramas(pagina);
    }
    return res.status(200).json(data);
  } catch (e) {
    return res.status(500).json({ error: 'Error al buscar' });
  }
}