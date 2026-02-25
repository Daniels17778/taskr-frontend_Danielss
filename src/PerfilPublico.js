import { useState, useEffect } from "react";
import Duck, { ACCESORIOS } from "./Duck";
import "./PerfilPublico.css";

const API_BASE = "http://localhost:8000/api/";

// Avatar reutilizable con fallback a iniciales
function Avatar({ src, username, size = 52 }) {
  const [error, setError] = useState(false);
  if (!src || error) {
    return (
      <div
        className="perfil-avatar"
        style={{ width: size, height: size, fontSize: size * 0.35, borderRadius: 14 }}
      >
        {username.slice(0, 2).toUpperCase()}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={username}
      className="perfil-avatar-img"
      style={{ width: size, height: size }}
      onError={() => setError(true)}
    />
  );
}

function PerfilPublico({ token, username, onVolver }) {
  const [perfil,  setPerfil]  = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");

  useEffect(() => {
    // Carga el perfil completo (accesorios + avatar_url) desde el endpoint público
    fetch(`${API_BASE}perfil-publico/${username}/`, {
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type":  "application/json",
      },
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .then(data => { setPerfil(data); setLoading(false); })
      .catch(() => {
        // Fallback: buscar en ranking si el endpoint falla
        fetch(`${API_BASE}ranking/?limit=100`, {
          headers: { "Authorization": `Bearer ${token}` },
        })
          .then(res => res.ok ? res.json() : Promise.reject(res.status))
          .then(data => {
            const encontrado = data.find(u => u.usuario === username);
            if (encontrado) { setPerfil(encontrado); }
            else            { setError("Usuario no encontrado."); }
            setLoading(false);
          })
          .catch(() => { setError("No se pudo cargar el perfil."); setLoading(false); });
      });
  }, [token, username]);

  if (loading) {
    return (
      <div className="perfil-publico">
        <div className="perfil-loading">
          <span className="loading-duck">🦆</span>
          <span>Cargando perfil...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="perfil-publico">
        <button className="btn-volver" onClick={onVolver}>← Volver</button>
        <p className="perfil-error">{error}</p>
      </div>
    );
  }

  const accesoriosEquipados = perfil?.accesorios_equipados || [];
  const accesoriosComprados = perfil?.accesorios_comprados || [];
  const tareasCumplidas     = perfil?.tareas_cumplidas     ?? 0;
  const tareasPendientes    = perfil?.tareas_pendientes    ?? 0;
  const totalTareas         = tareasCumplidas + tareasPendientes;
  const porcentaje          = totalTareas > 0 ? Math.round((tareasCumplidas / totalTareas) * 100) : 0;

  const accesoriosInfo = ACCESORIOS.filter(a => accesoriosComprados.includes(a.id));

  return (
    <div className="perfil-publico">

      {/* VOLVER */}
      <button className="btn-volver" onClick={onVolver}>
        ← Volver al ranking
      </button>

      <div className="perfil-grid">

        {/* ── COLUMNA IZQUIERDA: pato ── */}
        <div className="perfil-duck-col">
          <div className="perfil-duck-card">
            <Duck accesoriosEquipados={accesoriosEquipados} nombre={perfil?.nombre_pato || ""} />

            {perfil?.nombre_pato && (
              <div className="perfil-pato-nombre">
                🦆 {perfil.nombre_pato}
              </div>
            )}

            {/* Accesorios comprados */}
            <div className="perfil-accesorios">
              <p className="accesorios-label">Accesorios</p>
              {accesoriosInfo.length === 0 ? (
                <p className="sin-accesorios">Ninguno aún</p>
              ) : (
                <div className="accesorios-chips">
                  {accesoriosInfo.map(a => (
                    <span
                      key={a.id}
                      className={`acc-chip ${accesoriosEquipados.includes(a.id) ? "equipado" : ""}`}
                      title={a.descripcion}
                    >
                      {a.emoji} {a.nombre}
                      {accesoriosEquipados.includes(a.id) && <span className="chip-on"> ✓</span>}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* ── COLUMNA DERECHA: stats ── */}
        <div className="perfil-stats-col">

          {/* Header usuario con avatar de Twitter */}
          <div className="perfil-usuario-header">
            <Avatar
              src={perfil?.avatar_url}
              username={username}
              size={52}
            />
            <div>
              <h1 className="perfil-username">@{username}</h1>
              <p className="perfil-sub">Perfil público</p>
            </div>
          </div>

          {/* Puntos */}
          <div className="stat-card puntos-card">
            <div className="stat-icon">⭐</div>
            <div>
              <div className="stat-valor">{perfil?.puntos ?? 0}</div>
              <div className="stat-label">Puntos totales</div>
            </div>
          </div>

          {/* Tareas */}
          <div className="tareas-stats-grid">
            <div className="stat-card">
              <div className="stat-icon verde">✅</div>
              <div>
                <div className="stat-valor">{tareasCumplidas}</div>
                <div className="stat-label">Cumplidas</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon naranja">⏳</div>
              <div>
                <div className="stat-valor">{tareasPendientes}</div>
                <div className="stat-label">Pendientes</div>
              </div>
            </div>
          </div>

          {/* Barra de progreso */}
          {totalTareas > 0 && (
            <div className="progreso-wrap">
              <div className="progreso-header">
                <span className="progreso-label">Progreso general</span>
                <span className="progreso-pct">{porcentaje}%</span>
              </div>
              <div className="progreso-bar">
                <div className="progreso-fill" style={{ width: `${porcentaje}%` }} />
              </div>
              <p className="progreso-sub">{tareasCumplidas} de {totalTareas} tareas completadas</p>
            </div>
          )}

          {/* Total accesorios */}
          <div className="stat-card acc-stat-card">
            <div className="stat-icon">🛍️</div>
            <div>
              <div className="stat-valor">{accesoriosComprados.length}</div>
              <div className="stat-label">Accesorios desbloqueados</div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

export default PerfilPublico;