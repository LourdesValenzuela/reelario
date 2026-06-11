import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { useAuth } from '../../context/AuthContext';

export default function Registro() {
  const { registrarse } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({ nombre: '', email: '', contraseña: '', confirmar: '' });
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.contraseña !== form.confirmar) { setError('Las contraseñas no coinciden'); return; }
    setCargando(true);
    try {
      await registrarse(form.nombre, form.email, form.contraseña);
      router.push('/');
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
          <h1>Crear Cuenta</h1>
          <p>Comienza tu catálogo personal</p>
        </div>
        {error && <div className="auth-error">{error}</div>}
        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-grupo">
            <label>Nombre</label>
            <input type="text" value={form.nombre} onChange={e => setForm({...form, nombre: e.target.value})} placeholder="Tu nombre" required />
          </div>
          <div className="form-grupo">
            <label>Correo electrónico</label>
            <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} placeholder="tu@correo.com" required />
          </div>
          <div className="form-grupo">
            <label>Contraseña</label>
            <input type="password" value={form.contraseña} onChange={e => setForm({...form, contraseña: e.target.value})} placeholder="Mínimo 6 caracteres" required />
          </div>
          <div className="form-grupo">
            <label>Confirmar contraseña</label>
            <input type="password" value={form.confirmar} onChange={e => setForm({...form, confirmar: e.target.value})} placeholder="Repite tu contraseña" required />
          </div>
          <button type="submit" disabled={cargando} className="btn-auth">
            {cargando ? 'Creando cuenta...' : 'Crear Cuenta'}
          </button>
        </form>
        <p className="auth-footer">
          ¿Ya tienes cuenta? <Link href="/auth/login">Iniciar Sesión</Link>
        </p>
      </div>
    </div>
  );
}
