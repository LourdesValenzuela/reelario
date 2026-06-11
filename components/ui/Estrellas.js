import { useState } from 'react';

export default function Estrellas({ valor, onChange, solo_lectura = false, tamaño = 'md' }) {
  const [hover, setHover] = useState(0);
  const total = 5;

  return (
    <div className={`estrellas estrellas-${tamaño}`}>
      {Array.from({ length: total }, (_, i) => i + 1).map(n => (
        <button
          key={n}
          type="button"
          disabled={solo_lectura}
          onClick={() => !solo_lectura && onChange?.(n)}
          onMouseEnter={() => !solo_lectura && setHover(n)}
          onMouseLeave={() => !solo_lectura && setHover(0)}
          className={`estrella ${n <= (hover || valor || 0) ? 'activa' : ''}`}
          title={`${n} estrella${n > 1 ? 's' : ''}`}
        >
          ★
        </button>
      ))}
      {valor && <span className="estrellas-valor">{valor}/5</span>}
    </div>
  );
}
