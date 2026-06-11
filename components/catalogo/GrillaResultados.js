import TarjetaTitulo from '../ui/TarjetaTitulo';

export default function GrillaResultados({ items, tipo, cargando, mensaje_vacio = 'No hay resultados' }) {
  if (cargando) return (
    <div className="grilla-loading">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="tarjeta-skeleton" />
      ))}
    </div>
  );

  if (!items || items.length === 0) return (
    <div className="empty-state">
      <span className="empty-icon">🎬</span>
      <p>{mensaje_vacio}</p>
    </div>
  );

  return (
    <div className="grilla-titulos">
      {items.map(item => (
        <TarjetaTitulo key={`${item.id}-${tipo || item.media_type}`} item={item} tipo={tipo} />
      ))}
    </div>
  );
}
