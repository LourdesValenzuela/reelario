import jwt from 'jsonwebtoken';

const SECRET = process.env.JWT_SECRET || 'reelario_secret_dev_2024';

export function generarToken(payload) {
  return jwt.sign(payload, SECRET, { expiresIn: '7d' });
}

export function verificarToken(token) {
  try {
    return jwt.verify(token, SECRET);
  } catch {
    return null;
  }
}

export function obtenerUsuarioDeSolicitud(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader) return null;
  const token = authHeader.replace('Bearer ', '');
  return verificarToken(token);
}
