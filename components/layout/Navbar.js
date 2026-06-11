import Link from 'next/link';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { usuario, cerrarSesion } = useAuth();
  const router = useRouter();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [busqueda, setBusqueda] = useState('');

  const handleBuscar = (e) => {
    e.preventDefault();
    if (busqueda.trim()) {
      router.push(`/buscar?q=${encodeURIComponent(busqueda.trim())}`);
      setBusqueda('');
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link href="/" className="navbar-logo">
          <span className="logo-icon">剧</span>
          <span className="logo-text">Dramalog</span>
        </Link>

        <form onSubmit={handleBuscar} className="navbar-search">
          <input
            type="text"
            placeholder="Buscar C-Dramas..."
            value={busqueda}
            onChange={e => setBusqueda(e.target.value)}
            className="search-input"
          />
          <button type="submit" className="search-btn">
            <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
            </svg>
          </button>
        </form>

        <div className="navbar-actions">
          <Link href="/explorar" className={`nav-link ${router.pathname === '/explorar' ? 'active' : ''}`}>
            Explorar
          </Link>
          {usuario ? (
            <>
              <Link href="/biblioteca" className={`nav-link ${router.pathname === '/biblioteca' ? 'active' : ''}`}>
                Mi Lista
              </Link>
              <div className="user-menu">
                <button onClick={() => setMenuAbierto(!menuAbierto)} className="user-btn">
                  <span className="user-avatar">{usuario.nombre?.[0]?.toUpperCase()}</span>
                  <span className="user-name">{usuario.nombre}</span>
                  <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7"/>
                  </svg>
                </button>
                {menuAbierto && (
                  <div className="dropdown-menu">
                    <Link href="/perfil" className="dropdown-item" onClick={() => setMenuAbierto(false)}>Mi Perfil</Link>
                    <Link href="/biblioteca" className="dropdown-item" onClick={() => setMenuAbierto(false)}>Mi Lista</Link>
                    <Link href="/importar" className="dropdown-item" onClick={() => setMenuAbierto(false)}>Importar lista</Link>
                    <hr className="dropdown-divider" />
                    <button onClick={() => { cerrarSesion(); setMenuAbierto(false); router.push('/'); }} className="dropdown-item danger">
                      Cerrar Sesión
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link href="/auth/login" className="nav-link">Iniciar Sesión</Link>
              <Link href="/auth/registro" className="btn-primary">Registrarse</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}