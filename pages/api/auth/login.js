import bcrypt from 'bcryptjs';
import { db } from '../../../lib/db';
import { generarToken } from '../../../lib/auth';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });
  
  const { email, contraseña } = req.body;
  if (!email || !contraseña) return res.status(400).json({ error: 'Datos incompletos' });

  const usuario = db.usuarios.findByEmail(email);
  if (!usuario) return res.status(401).json({ error: 'Correo o contraseña incorrectos' });

  const coincide = await bcrypt.compare(contraseña, usuario.contraseña);
  if (!coincide) return res.status(401).json({ error: 'Correo o contraseña incorrectos' });

  const { contraseña: _, ...usuarioSeguro } = usuario;
  const token = generarToken({ id: usuario.id, email: usuario.email });

  return res.status(200).json({ token, usuario: usuarioSeguro });
}
