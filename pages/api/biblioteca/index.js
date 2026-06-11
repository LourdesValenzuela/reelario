import { db } from '../../../lib/db';
import { obtenerUsuarioDeSolicitud } from '../../../lib/auth';

export default async function handler(req, res) {
  const payload = obtenerUsuarioDeSolicitud(req);
  if (!payload) return res.status(401).json({ error: 'No autorizado' });

  if (req.method === 'GET') {
    const items = db.biblioteca.findByUsuario(payload.id);
    return res.status(200).json({ items });
  }

  if (req.method === 'POST') {
    const { tmdbId, tipo, titulo, poster, estado, calificacion, esFavorito } = req.body;
    if (!tmdbId || !tipo || !titulo) return res.status(400).json({ error: 'Datos incompletos' });

    const item = db.biblioteca.upsert({
      usuarioId: payload.id,
      tmdbId: String(tmdbId),
      tipo,
      titulo,
      poster: poster || null,
      estado: estado || 'pendiente',
      calificacion: calificacion || null,
      esFavorito: esFavorito || false,
    });
    return res.status(200).json({ item });
  }

  if (req.method === 'DELETE') {
    const { tmdbId, tipo } = req.query;
    if (!tmdbId || !tipo) return res.status(400).json({ error: 'Datos incompletos' });
    db.biblioteca.delete(payload.id, tmdbId, tipo);
    return res.status(200).json({ ok: true });
  }

  return res.status(405).json({ error: 'Método no permitido' });
}
