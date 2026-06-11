/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/router';
import Layout from '../components/layout/Layout';
import { useAuth } from '../context/AuthContext';
import { useBiblioteca } from '../context/BibliotecaContext';
import { imagenUrl } from '../lib/tmdb';

export default function Importar() {
  const { usuario, cargando: authCargando, obtenerToken } = useAuth();
  const { recargar } = useBiblioteca();
  const router = useRouter();
  const inputArchivo = useRef(null);

  const [nombres, setNombres] = useState([]);
  const [archivoNombre, setArchivoNombre] = useState('');
  const [importando, setImportando] = useState(false);
  const [resultados, setResultados] = useState([]);
  const [progreso, setProgreso] = useState(0);

  useEffect(() => {
    if (!authCargando && !usuario) router.push('/auth/login?redirect=/importar');
  }, [usuario, authCargando]);

  const handleArchivo = (e) => {
    const archivo = e.target.files[0];
    if (!archivo) return;
    setArchivoNombre(archivo.name);
    setResultados([]);

    const reader = new FileReader();
    reader.onload = (ev) => {
      const lineas = ev.target.result
        .split('\n')
        .map(l => l.trim())
        .filter(l => l.length > 0);
      setNombres(lineas);
    };
    reader.readAsText(archivo);
  };

  const handleImportar = async () => {
    if (!nombres.length) return;
    setImportando(true);
    setResultados([]);
    setProgreso(0);

    // Enviar en lotes de 10 para mostrar progreso
    const LOTE = 10;
    const todosResultados = [];

    for (let i = 0; i < nombres.length; i += LOTE) {
      const lote = nombres.slice(i, i + LOTE);
      const res = await fetch('/api/importar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${obtenerToken()}`,
        },
        body: JSON.stringify({ nombres: lote }),
      });
      const data = await res.json();
      todosResultados.push(...(data.resultados || []));
      setProgreso(Math.min(i + LOTE, nombres.length));
      setResultados([...todosResultados]);
    }

    await recargar();
    setImportando(false);
  };

  const agregados = resultados.filter(r => r.estado === 'agregado').length;
  const noEncontrados = resultados.filter(r => r.estado === 'no_encontrado').length;

  if (authCargando || !usuario) return <Layout><div className="pagina-cargando">Cargando...</div></Layout>;

  return (
    <Layout>
      <div className="pagina-importar">
        <div className="importar-header">
          <h1>Importar lista</h1>
          <p>Sube un archivo <code>.txt</code> con un nombre de serie por línea y las agregaremos a tu biblioteca automáticamente.</p>
        </div>

        <div className="importar-ejemplo">
          <p className="ejemplo-label">Ejemplo de formato:</p>
          <pre>{`The Untamed\nNirvana in Fire\nWord of Honor\nStory of Yanxi Palace`}</pre>
        </div>

        <div className="importar-zona">
          <input
            ref={inputArchivo}
            type="file"
            accept=".txt"
            onChange={handleArchivo}
            style={{ display: 'none' }}
          />

          {!archivoNombre ? (
            <button onClick={() => inputArchivo.current.click()} className="importar-drop">
              <span className="drop-icono">📄</span>
              <span className="drop-titulo">Seleccionar archivo .txt</span>
              <span className="drop-sub">Haz clic para elegir</span>
            </button>
          ) : (
            <div className="importar-archivo-info">
              <span className="archivo-icono">📄</span>
              <div>
                <p className="archivo-nombre">{archivoNombre}</p>
                <p className="archivo-count">{nombres.length} series detectadas</p>
              </div>
              <button onClick={() => { setArchivoNombre(''); setNombres([]); setResultados([]); }} className="archivo-cambiar">
                Cambiar
              </button>
            </div>
          )}

          {nombres.length > 0 && (
            <div className="importar-preview">
              <p className="preview-label">Series a importar:</p>
              <ul className="preview-lista">
                {nombres.slice(0, 5).map((n, i) => <li key={i}>{n}</li>)}
                {nombres.length > 5 && <li className="preview-mas">y {nombres.length - 5} más...</li>}
              </ul>
            </div>
          )}

          {nombres.length > 0 && !importando && resultados.length === 0 && (
            <button onClick={handleImportar} className="btn-importar">
              Importar {nombres.length} series
            </button>
          )}

          {importando && (
            <div className="importar-progreso">
              <div className="progreso-barra">
                <div
                  className="progreso-fill"
                  style={{ width: `${(progreso / nombres.length) * 100}%` }}
                />
              </div>
              <p>{progreso} de {nombres.length} procesadas...</p>
            </div>
          )}
        </div>

        {resultados.length > 0 && (
          <div className="importar-resultados">
            <div className="resultados-resumen">
              <span className="resumen-ok">✓ {agregados} agregadas</span>
              {noEncontrados > 0 && <span className="resumen-error">✗ {noEncontrados} no encontradas</span>}
            </div>

            <div className="resultados-lista">
              {resultados.map((r, i) => (
                <div key={i} className={`resultado-item ${r.estado}`}>
                  {r.poster && (
                    <img src={imagenUrl(r.poster, 'w92')} alt={r.titulo} className="resultado-poster" />
                  )}
                  <div className="resultado-info">
                    <p className="resultado-buscado">{r.nombre}</p>
                    {r.titulo && r.titulo !== r.nombre && (
                      <p className="resultado-encontrado">→ {r.titulo}</p>
                    )}
                  </div>
                  <span className="resultado-badge">
                    {r.estado === 'agregado' ? '✓ Agregada' : '✗ No encontrada'}
                  </span>
                </div>
              ))}
            </div>

            <button onClick={() => router.push('/biblioteca')} className="btn-ir-biblioteca">
              Ver mi biblioteca →
            </button>
          </div>
        )}
      </div>
    </Layout>
  );
}