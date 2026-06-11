import { useEffect, useState } from 'react';
import Layout from '../components/layout/Layout';
import GrillaResultados from '../components/catalogo/GrillaResultados';
import { useAuth } from '../context/AuthContext';
import Link from 'next/link';
import { GENEROS_CDRAMA } from '../lib/tmdb';

export default function Inicio() {
  const { usuario } = useAuth();
  const [tendencias, setTendencias] = useState({ populares: [], mejores: [] });
  const [cargando, setCargando] = useState(true);
  const [tab, setTab] = useState('populares');

  useEffect(() => {
    fetch('/api/tendencias')
      .then(r => r.json())
      .then(d => { setTendencias(d); setCargando(false); })
      .catch(() => setCargando(false));
  }, []);

  return (
    <Layout>
      {!usuario && (
        <section className="hero">
          <div className="hero-content">
            <p className="hero-eyebrow">Tu catálogo de C-Dramas</p>
            <h1 className="hero-title">El mundo de los<br /><span className="hero-accent">dramas chinos</span><br />en tus manos</h1>
            <p className="hero-desc">Organiza, califica y descubre series chinas. Desde xianxia épicos hasta romances modernos — todo en un solo lugar.</p>
            <div className="hero-ctas">
              <Link href="/auth/registro" className="btn-hero-primary">Comenzar gratis</Link>
              <Link href="/explorar" className="btn-hero-secondary">Explorar dramas</Link>
            </div>
            <div className="hero-generos">
              {GENEROS_CDRAMA.slice(0, 5).map(g => (
                <Link key={g.id} href={`/explorar?genero=${g.id}`} className="hero-genero-tag">
                  {g.nombre}
                </Link>
              ))}
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-deco">
              <div className="deco-circle deco-1" />
              <div className="deco-circle deco-2" />
              <div className="deco-orb" />
              <div className="hero-kanji">剧</div>
            </div>
          </div>
        </section>
      )}

      {usuario && (
        <section className="bienvenida">
          <h2>¡Hola de nuevo, <span className="accent">{usuario.nombre}</span>! 👋</h2>
          <p>¿Qué drama chino explorarás hoy?</p>
        </section>
      )}

      <section className="seccion-generos">
        <div className="seccion-header">
          <h2 className="seccion-titulo">Explorar por género</h2>
        </div>
        <div className="generos-chips">
          {GENEROS_CDRAMA.map(g => (
            <Link key={g.id} href={`/explorar?genero=${g.id}`} className="genero-chip">
              {g.nombre}
            </Link>
          ))}
        </div>
      </section>

      <section className="seccion-tendencias">
        <div className="seccion-header">
          <h2 className="seccion-titulo">Dramas chinos</h2>
          <div className="tabs">
            <button onClick={() => setTab('populares')} className={`tab ${tab === 'populares' ? 'activo' : ''}`}>
              Populares
            </button>
            <button onClick={() => setTab('mejores')} className={`tab ${tab === 'mejores' ? 'activo' : ''}`}>
              Mejor calificados
            </button>
          </div>
        </div>
        <GrillaResultados
          items={tendencias[tab]}
          tipo="serie"
          cargando={cargando}
          mensaje_vacio="No hay dramas disponibles en este momento"
        />
      </section>
    </Layout>
  );
}