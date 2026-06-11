import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const { iniciarSesion } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ email: '', contraseña: '' });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);
    try {
      await iniciarSesion(form.email, form.contraseña);
      router.push(router.query.redirect || '/');
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <Link href="/" className="auth-logo">🎬 Reelario</Link>
          <h1>Iniciar Sesión</h1>
          <p>Bienvenido de vuelta</p>
        </div>
        {error && <div className="auth-error">{error}</div>}
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-grupo">
            <label>Correo electrónico</label>
            <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="tu@correo.com" required />
          </div>
          <div className="form-grupo">
            <label>Contraseña</label>
            <input type="password" value={form.contraseña} onChange={e => setForm({...form, contraseña: e.target.value})} placeholder="••••••••" required />
          </div>
          <button type="submit" disabled={cargando} className="btn-auth">
            {cargando ? 'Iniciando sesión...' : 'Iniciar Sesión'}
          </button>
        </form>
        <p className="auth-footer">
          ¿No tienes cuenta? <Link href="/auth/registro">Registrarse</Link>
        </p>
      </div>
    </div>
  );
}
