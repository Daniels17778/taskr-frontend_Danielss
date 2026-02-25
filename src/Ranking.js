import { useState, useEffect } from "react";
import "./Ranking.css";

const API_BASE = "http://localhost:8000/api/";
const MEDALLAS = ["🥇", "🥈", "🥉"];

// Avatar con fallback a iniciales si Twitter no existe
function Avatar({ src, username, size = 32 }) {
  const [error, setError] = useState(false);
  if (!src || error) {
    return (
      <span
        className="ranking-avatar-fallback"
        style={{ width: size, height: size, fontSize: size * 0.38 }}
      >
        {username.slice(0, 2).toUpperCase()}
      </span>
    );
  }
  return (
    <img
      src={src}
      alt={username}
      className="ranking-avatar"
      style={{ width: size, height: size }}
      onError={() => setError(true)}
    />
  );
}

function Ranking({ token, usuarioActual, onVerPerfil }) {
  const [ranking, setRanking] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState("");

  useEffect(() => {
    fetch(`${API_BASE}ranking/?limit=20`, {
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type":  "application/json",
      },
    })
      .then(res => res.ok ? res.json() : Promise.reject(res.status))
      .then(data => { setRanking(data); setLoading(false); })
      .catch(() => { setError("No se pudo cargar el ranking."); setLoading(false); });
  }, [token]);

  return (
    <div className="ranking-section">
      <div className="ranking-header">
        <h2 className="ranking-title">🏆 Ranking Global</h2>
        <p className="ranking-sub">Los patos más productivos del mundo</p>
      </div>

      {loading && (
        <div className="ranking-loading">
          <span className="loading-duck">🦆</span>
          <span>Cargando ranking...</span>
        </div>
      )}

      {error && <p className="ranking-error">{error}</p>}

      {!loading && !error && ranking.length === 0 && (
        <div className="ranking-vacio">Aún no hay participantes 🌙</div>
      )}

      {!loading && !error && ranking.length > 0 && (
        <div className="ranking-table-wrap">
          <table className="ranking-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Usuario</th>
                <th>Pato</th>
                <th>✅ Cumplidas</th>
                <th>⭐ Puntos</th>
              </tr>
            </thead>
            <tbody>
              {ranking.map((row, i) => {
                const esTuyo = row.usuario === usuarioActual;
                return (
                  <tr
                    key={row.usuario}
                    className={`ranking-row ${esTuyo ? "es-tuyo" : ""}`}
                  >
                    <td className="col-pos">
                      {i < 3 ? (
                        <span className="medalla">{MEDALLAS[i]}</span>
                      ) : (
                        <span className="pos-num">{i + 1}</span>
                      )}
                    </td>
                    <td className="col-usuario">
                      <button
                        className="btn-usuario-link"
                        onClick={() => onVerPerfil(row.usuario)}
                      >
                        <Avatar
                          src={row.avatar_url}
                          username={row.usuario}
                          size={28}
                        />
                        @{row.usuario}
                        {esTuyo && <span className="tuyo-badge">tú</span>}
                      </button>
                    </td>
                    <td className="col-pato">
                      {row.nombre_pato
                        ? <span className="nombre-pato-tag">🦆 {row.nombre_pato}</span>
                        : <span className="sin-nombre">—</span>
                      }
                    </td>
                    <td className="col-cumplidas">
                      <span className="cumplidas-num">{row.tareas_cumplidas}</span>
                    </td>
                    <td className="col-puntos">
                      <span className="puntos-pill">⭐ {row.puntos}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Ranking;