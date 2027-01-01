import { useRef } from 'react';

function BentoTile({ children, className = '', style = {} }) {
  const tileRef = useRef(null);

  const handleMouseMove = (e) => {
    const el = tileRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    el.style.setProperty('--mouse-x', `${e.clientX - rect.left}px`);
    el.style.setProperty('--mouse-y', `${e.clientY - rect.top}px`);
  };

  return (
    <div
      ref={tileRef}
      className={`bento-tile ${className}`}
      style={style}
      onMouseMove={handleMouseMove}
    >
      {children}
    </div>
  );
}

export default BentoTile;
