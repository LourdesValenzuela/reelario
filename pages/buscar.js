/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/layout/Layout';
import GrillaResultados from '../components/catalogo/GrillaResultados';

export default function Buscar() {
  const router = useRouter();
  const { q } = router.query;
  const [resultados, setResultados] = useState([]);
  const [cargando, setCargando] = useState(false);
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const inputRef = useRef(null);

  const cargar = useCallback((query, pag) => {
    setCargando(true);
    fetch(`/api/buscar?q=${encodeURIComponent(query)}&pagina=${pag}`)
      .then(r => r.json())
      .then(data => {
        setResultados(data.results || []);
        setTotalPaginas(Math.min(data.total_pages || 1, 10));
        setCargando(false);
      })
      .catch(() => setCargando(false));
  }, []);

  useEffect(() => {
    if (!router.isReady || !q) return;
    if (inputRef.current) inputRef.current.value = q;
    setPagina(1);
    cargar(q, 1);
  }, [q, router.isReady]);

  useEffect(() => {
    if (!q) return;
    cargar(q, pagina);
  }, [pagina]);

  const handleBuscar = (e) => {
    e.preventDefault();
    const valor = inputRef.current?.value?.trim();
    if (valor) {
      router.push(`/buscar?q=${encodeURIComponent(valor)}`);
    }
  };

  return (
    <Layout>
      <div className="pagina-buscar">
        <form onSubmit={handleBuscar} className="buscar-form-grande">
          <input
            ref={inputRef}
            type="text"
            defaultValue={q || ''}
            placeholder="Buscar dramas chinos..."
            className="buscar-input-grande"
            autoFocus
          />
          <button type="submit" className="buscar-btn-grande">Buscar</button>
        </form>

        {q ? (
          <div className="buscar-resultados">
            <h2 className="buscar-titulo">
              {cargando ? 'Buscando...' : `Resultados para "${q}"`}
              {!cargando && <span className="buscar-count">{resultados.length} resultados</span>}
            </h2>
            <GrillaResultados items={resultados} tipo="serie" cargando={cargando}
              mensaje_vacio={`No se encontraron series para "${q}"`} />
            {totalPaginas > 1 && !cargando && (
              <div className="paginacion">
                <button onClick={() => setPagina(p => Math.max(1, p - 1))} disabled={pagina === 1} className="pag-btn">← Anterior</button>
                <span className="pag-info">Página {pagina} de {totalPaginas}</span>
                <button onClick={() => setPagina(p => Math.min(totalPaginas, p + 1))} disabled={pagina === totalPaginas} className="pag-btn">Siguiente →</button>
              </div>
            )}
          </div>
        ) : (
          <div className="buscar-sugerencias">
            <p className="buscar-hint">Busca por título en español, inglés o chino (pinyin)</p>
            <div className="buscar-ejemplos">
              <p>Prueba buscando:</p>
              {['The Untamed', 'Word of Honor', 'Nirvana in Fire', 'Story of Yanxi Palace', 'Love Between Fairy and Devil'].map(t => (
                <button key={t} onClick={() => router.push(`/buscar?q=${encodeURIComponent(t)}`)} className="ejemplo-btn">
                  {t}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}