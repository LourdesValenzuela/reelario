import { db } from '../../../lib/db';
import { obtenerUsuarioDeSolicitud } from '../../../lib/auth';

export default async function handler(req, res) {
  const payload = obtenerUsuarioDeSolicitud(req);
  if (!payload) return res.status(401).json({ error: 'No autorizado' });

  const usuario = db.usuarios.findById(payload.id);
  if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });

  const { contraseña: _, ...usuarioSeguro } = usuario;
  return res.status(200).json({ usuario: usuarioSeguro });
}
