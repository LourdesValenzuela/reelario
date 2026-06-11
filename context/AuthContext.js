import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import Cookies from 'js-cookie';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  const cargarUsuario = useCallback(async () => {
    const token = Cookies.get('reelario_token');
    if (!token) { setCargando(false); return; }
    try {
      const res = await fetch('/api/auth/perfil', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUsuario(data.usuario);
      } else {
        Cookies.remove('reelario_token');
      }
    } catch {
      Cookies.remove('reelario_token');
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => { cargarUsuario(); }, [cargarUsuario]);

  const iniciarSesion = async (email, contraseña) => {
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, contraseña })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error al iniciar sesión');
    Cookies.set('reelario_token', data.token, { expires: 7 });
    setUsuario(data.usuario);
    return data.usuario;
  };

  const registrarse = async (nombre, email, contraseña) => {
    const res = await fetch('/api/auth/registro', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nombre, email, contraseña })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Error al registrarse');
    Cookies.set('reelario_token', data.token, { expires: 7 });
    setUsuario(data.usuario);
    return data.usuario;
  };

  const cerrarSesion = () => {
    Cookies.remove('reelario_token');
    setUsuario(null);
  };

  const obtenerToken = () => Cookies.get('reelario_token');

  return (
    <AuthContext.Provider value={{ usuario, cargando, iniciarSesion, registrarse, cerrarSesion, obtenerToken, recargar: cargarUsuario }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return ctx;
};
