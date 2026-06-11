// Base de datos simple usando archivos JSON (para desarrollo/demo)
// En producción, reemplazar con PostgreSQL/MongoDB
import fs from 'fs';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'data');

function ensureDir() {
  if (!fs.existsSync(DB_PATH)) fs.mkdirSync(DB_PATH, { recursive: true });
}

function readDB(file) {
  ensureDir();
  const filePath = path.join(DB_PATH, `${file}.json`);
  if (!fs.existsSync(filePath)) return [];
  return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
}

function writeDB(file, data) {
  ensureDir();
  fs.writeFileSync(path.join(DB_PATH, `${file}.json`), JSON.stringify(data, null, 2));
}

export const db = {
  usuarios: {
    findAll: () => readDB('usuarios'),
    findById: (id) => readDB('usuarios').find(u => u.id === id),
    findByEmail: (email) => readDB('usuarios').find(u => u.email === email),
    create: (usuario) => {
      const todos = readDB('usuarios');
      todos.push(usuario);
      writeDB('usuarios', todos);
      return usuario;
    },
    update: (id, datos) => {
      const todos = readDB('usuarios');
      const idx = todos.findIndex(u => u.id === id);
      if (idx === -1) return null;
      todos[idx] = { ...todos[idx], ...datos };
      writeDB('usuarios', todos);
      return todos[idx];
    }
  },
  biblioteca: {
    findByUsuario: (usuarioId) => readDB('biblioteca').filter(b => b.usuarioId === usuarioId),
    findOne: (usuarioId, tmdbId, tipo) =>
      readDB('biblioteca').find(b => b.usuarioId === usuarioId && b.tmdbId === tmdbId && b.tipo === tipo),
    upsert: (datos) => {
      const todos = readDB('biblioteca');
      const idx = todos.findIndex(b =>
        b.usuarioId === datos.usuarioId && b.tmdbId === datos.tmdbId && b.tipo === datos.tipo
      );
      if (idx === -1) {
        todos.push({ ...datos, creadoEn: new Date().toISOString() });
      } else {
        todos[idx] = { ...todos[idx], ...datos, actualizadoEn: new Date().toISOString() };
      }
      writeDB('biblioteca', todos);
      return datos;
    },
    delete: (usuarioId, tmdbId, tipo) => {
      const todos = readDB('biblioteca');
      const filtrados = todos.filter(b =>
        !(b.usuarioId === usuarioId && b.tmdbId === tmdbId && b.tipo === tipo)
      );
      writeDB('biblioteca', filtrados);
    }
  }
};
