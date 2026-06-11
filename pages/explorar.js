/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/layout/Layout';
import GrillaResultados from '../components/catalogo/GrillaResultados';
import { GENEROS_CDRAMA } from '../lib/tmdb';
import Link from 'next/link';

export default function Explorar() {
  const router = useRouter();
  const { genero } = router.query;
  const [series, setSeries] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [generoActivo, setGeneroActivo] = useState(null);

  const generoActual = GENEROS_CDRAMA.find(g => String(g.id) === String(genero));

  const cargar = useCallback((gen, pag) => {
    const url = gen
      ? `/api/buscar?genero=${gen}&pagina=${pag}`
      : `/api/buscar?pagina=${pag}`;
    setCargando(true);
    fetch(url)
      .then(r => r.json())
      .then(data => {
        setSeries(data.results || []);
        setTotalPaginas(Math.min(data.total_pages || 1, 10));
        setCargando(false);
      })
      .catch(() => setCargando(false));
  }, []);

  useEffect(() => {
    if (router.isReady) {
      setPagina(1);
      setGeneroActivo(genero);
      cargar(genero, 1);
    }
  }, [genero, router.isReady]);

  useEffect(() => {
    if (!router.isReady) return;
    if (generoActivo !== genero) return; // evitar doble fetch al cambiar género
    cargar(genero, pagina);
  }, [pagina]);

  return (
    <Layout>
      <div className="pagina-explorar">
        <div className="explorar-header">
          <h1 className="explorar-titulo">
            {generoActual ? generoActual.nombre : 'Explorar C-Dramas'}
          </h1>
          <p className="explorar-subtitulo">Series chinas originales de China, Taiwan y Hong Kong</p>
        </div>

        <div className="explorar-generos">
          <Link href="/explorar" className={`genero-chip ${!genero ? 'activo' : ''}`}>
            Todos
          </Link>
          {GENEROS_CDRAMA.map(g => (
            <Link key={g.id} href={`/explorar?genero=${g.id}`}
              className={`genero-chip ${String(g.id) === String(genero) ? 'activo' : ''}`}>
              {g.nombre}
            </Link>
          ))}
        </div>

        <GrillaResultados
          items={series}
          tipo="serie"
          cargando={cargando}
          mensaje_vacio="No hay series disponibles con este filtro"
        />

        {totalPaginas > 1 && !cargando && (
          <div className="paginacion">
            <button onClick={() => setPagina(p => Math.max(1, p - 1))} disabled={pagina === 1} className="pag-btn">
              ← Anterior
            </button>
            <span className="pag-info">Página {pagina} de {totalPaginas}</span>
            <button onClick={() => setPagina(p => Math.min(totalPaginas, p + 1))} disabled={pagina === totalPaginas} className="pag-btn">
              Siguiente →
            </button>
          </div>
        )}
      </div>
    </Layout>
  );
}