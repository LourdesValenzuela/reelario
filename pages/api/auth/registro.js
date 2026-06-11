import bcrypt from 'bcryptjs';
import { db } from '../../../lib/db';
import { generarToken } from '../../../lib/auth';
import { v4 as uuid } from 'crypto';

function generarId() {
  return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });
  
  const { nombre, email, contraseña } = req.body;
  
  if (!nombre || !email || !contraseña)
    return res.status(400).json({ error: 'Todos los campos son requeridos' });
  
  if (contraseña.length < 6)
    return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' });

  const existente = db.usuarios.findByEmail(email);
  if (existente) return res.status(400).json({ error: 'El correo ya está registrado' });

  const hash = await bcrypt.hash(contraseña, 10);
  const usuario = db.usuarios.create({
    id: generarId(),
    nombre,
    email,
    contraseña: hash,
    avatar: null,
    creadoEn: new Date().toISOString()
  });

  const { contraseña: _, ...usuarioSeguro } = usuario;
  const token = generarToken({ id: usuario.id, email: usuario.email });

  return res.status(201).json({ token, usuario: usuarioSeguro });
}
