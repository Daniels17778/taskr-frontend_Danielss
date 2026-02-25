import { useState } from "react";
import Duck, { ACCESORIOS } from "./Duck";
import "./Tienda.css";

function Tienda({ puntos, accesoriosComprados, accesoriosEquipados, nombrePato, onComprar, onEquipar, onCerrar, onNombreChange }) {
  const [editandoNombre, setEditandoNombre] = useState(false);
  const [inputNombre,    setInputNombre]    = useState(nombrePato);

  const guardarNombre = () => {
    onNombreChange(inputNombre.trim());
    setEditandoNombre(false);
  };

  return (
    <div className="tienda-overlay" onClick={onCerrar}>
      <div className="tienda-modal" onClick={e => e.stopPropagation()}>

        <div className="tienda-header">
          <div>
            <h2 className="tienda-title">🛍️ Tienda del Pato</h2>
            <p className="tienda-sub">Canjea tus puntos por accesorios</p>
          </div>
          <div className="tienda-puntos-badge">
            <span>⭐</span>
            <span>{puntos} pts</span>
          </div>
          <button className="tienda-close" onClick={onCerrar}>✕</button>
        </div>

        {/* ── PREVIEW DEL PATO ── */}
        <div className="tienda-preview">
          <Duck accesoriosEquipados={accesoriosEquipados} nombre={nombrePato} />

          {/* Nombre del pato */}
          <div className="nombre-pato-area">
            {editandoNombre ? (
              <div className="nombre-edit">
                <input
                  className="nombre-input"
                  value={inputNombre}
                  onChange={e => setInputNombre(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === "Enter")  guardarNombre();
                    if (e.key === "Escape") setEditandoNombre(false);
                  }}
                  maxLength={14}
                  placeholder="Nombre del pato..."
                  autoFocus
                />
                <button className="btn-nombre-ok" onClick={guardarNombre}>✓</button>
                <button className="btn-nombre-cancel" onClick={() => setEditandoNombre(false)}>✕</button>
              </div>
            ) : (
              <button className="btn-nombre-trigger" onClick={() => { setInputNombre(nombrePato); setEditandoNombre(true); }}>
                {nombrePato ? (
                  <><span className="nombre-actual">{nombrePato}</span><span className="nombre-edit-icon">✏</span></>
                ) : (
                  <><span className="nombre-placeholder">+ Ponle un nombre</span></>
                )}
              </button>
            )}
          </div>
        </div>

        {/* ── ACCESORIOS ── */}
        <div className="accesorios-grid">
          {ACCESORIOS.map(acc => {
            const comprado = accesoriosComprados.includes(acc.id);
            const equipado = accesoriosEquipados.includes(acc.id);
            const puedePagar = puntos >= acc.costo;

            return (
              <div key={acc.id}
                className={`accesorio-card ${equipado ? "equipado" : ""} ${comprado && !equipado ? "comprado" : ""}`}
              >
                <div className="acc-emoji">{acc.emoji}</div>
                <div className="acc-nombre">{acc.nombre}</div>
                <div className="acc-desc">{acc.descripcion}</div>
                {!comprado && <div className="acc-costo">⭐ {acc.costo} pts</div>}
                <div className="acc-actions">
                  {!comprado ? (
                    <button className="btn-comprar" onClick={() => onComprar(acc)} disabled={!puedePagar}>
                      {puedePagar ? "Comprar" : "Sin puntos"}
                    </button>
                  ) : equipado ? (
                    <button className="btn-equipado" onClick={() => onEquipar(acc.id)}>✓ Equipado</button>
                  ) : (
                    <button className="btn-equipar" onClick={() => onEquipar(acc.id)}>Equipar</button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Tienda;