import { useState, useEffect, useCallback } from "react";
import Duck from "./Duck";
import Tienda from "./Tienda";
import Ranking from "./Ranking";
import PerfilPublico from "./PerfilPublico";
import Chat from "./Chat";
import "./Tareas.css";

const API          = "http://localhost:8000/api/tareas/";
const API_PERFIL   = "http://localhost:8000/api/perfil/";
const PUNTOS_TAREA = 5;

function Tareas({ token, usuario, onLogout }) {
  const [vista,               setVista]               = useState("tareas");
  const [perfilVisto,         setPerfilVisto]         = useState(null);

  const [tareas,              setTareas]              = useState([]);
  const [nuevaTarea,          setNuevaTarea]          = useState("");
  const [editandoId,          setEditandoId]          = useState(null);
  const [textoEditado,        setTextoEditado]        = useState("");
  const [tab,                 setTab]                 = useState("pendientes");

  const [puntos,              setPuntos]              = useState(0);
  const [accesoriosComprados, setAccesoriosComprados] = useState([]);
  const [accesoriosEquipados, setAccesoriosEquipados] = useState([]);
  const [nombrePato,          setNombrePato]          = useState("");
  const [perfilCargado,       setPerfilCargado]       = useState(false);

  const [tiendaAbierta,       setTiendaAbierta]       = useState(false);
  const [puntosAnimacion,     setPuntosAnimacion]     = useState(null);
  const [chatNotif,           setChatNotif]           = useState(false);

  const headers = {
    "Content-Type":  "application/json",
    "Authorization": `Bearer ${token}`,
  };

  const cargarPerfil = useCallback(() => {
    fetch(API_PERFIL, { headers })
      .then(res => { if (res.status === 401) { onLogout(); return null; } return res.json(); })
      .then(data => {
        if (!data) return;
        setPuntos(data.puntos);
        setAccesoriosComprados(data.accesorios_comprados || []);
        setAccesoriosEquipados(data.accesorios_equipados || []);
        setNombrePato(data.nombre_pato || "");
        setPerfilCargado(true);
      })
      .catch(() => setPerfilCargado(true));
  }, [token]);

  useEffect(() => { cargarPerfil(); }, [cargarPerfil]);

  const guardarPerfil = useCallback((campos) => {
    fetch(API_PERFIL, { method: "PATCH", headers, body: JSON.stringify(campos) }).catch(() => {});
  }, [token]);

  useEffect(() => {
    fetch(API, { headers })
      .then(res => { if (res.status === 401) { onLogout(); return null; } return res.json(); })
      .then(data => data && setTareas(data));
  }, []);

  const agregarTarea = async () => {
    if (nuevaTarea.trim() === "") return;
    const res   = await fetch(API, { method: "POST", headers, body: JSON.stringify({ texto: nuevaTarea.trim(), hecha: false }) });
    const nueva = await res.json();
    setTareas(prev => [nueva, ...prev]);
    setNuevaTarea("");
  };

  const toggleHecha = async (tarea) => {
    const res         = await fetch(`${API}${tarea.id}/`, { method: "PATCH", headers, body: JSON.stringify({ hecha: !tarea.hecha }) });
    const actualizada = await res.json();
    setTareas(prev => prev.map(t => t.id === tarea.id ? actualizada : t));
    const nuevoPuntos = !tarea.hecha ? puntos + PUNTOS_TAREA : Math.max(0, puntos - PUNTOS_TAREA);
    setPuntos(nuevoPuntos);
    triggerAnim(!tarea.hecha ? `+${PUNTOS_TAREA}` : `-${PUNTOS_TAREA}`);
    guardarPerfil({ puntos: nuevoPuntos });
  };

  const activarEdicion = (tarea) => { setEditandoId(tarea.id); setTextoEditado(tarea.texto); };

  const guardarEdicion = async (id) => {
    if (textoEditado.trim() === "") return;
    const res         = await fetch(`${API}${id}/`, { method: "PATCH", headers, body: JSON.stringify({ texto: textoEditado.trim() }) });
    const actualizada = await res.json();
    setTareas(prev => prev.map(t => t.id === id ? actualizada : t));
    setEditandoId(null);
  };

  const eliminarTarea = async (id) => {
    await fetch(`${API}${id}/`, { method: "DELETE", headers });
    setTareas(prev => prev.filter(t => t.id !== id));
  };

  const manejarTecla = (e, id) => {
    if (e.key === "Enter")  guardarEdicion(id);
    if (e.key === "Escape") setEditandoId(null);
  };

  const triggerAnim = (texto) => {
    setPuntosAnimacion(texto);
    setTimeout(() => setPuntosAnimacion(null), 1200);
  };

  const handleComprar = (acc) => {
    if (puntos < acc.costo) return;
    const nuevoPuntos     = puntos - acc.costo;
    const nuevosComprados = [...accesoriosComprados, acc.id];
    setPuntos(nuevoPuntos);
    setAccesoriosComprados(nuevosComprados);
    guardarPerfil({ puntos: nuevoPuntos, accesorios_comprados: nuevosComprados });
  };

  const handleEquipar = (id) => {
    const nuevosEquipados = accesoriosEquipados.includes(id)
      ? accesoriosEquipados.filter(a => a !== id)
      : [...accesoriosEquipados, id];
    setAccesoriosEquipados(nuevosEquipados);
    guardarPerfil({ accesorios_equipados: nuevosEquipados });
  };

  const handleNombreChange = (nombre) => {
    setNombrePato(nombre);
    guardarPerfil({ nombre_pato: nombre });
  };

  const irAlPerfil = (username) => { setPerfilVisto(username); setVista("perfil"); };
  const irAlRanking = () => setVista("ranking");
  const irALasTareas = () => setVista("tareas");
  const irAlChat = () => { setVista("chat"); setChatNotif(false); };

  const pendientes = tareas.filter(t => !t.hecha);
  const hechas     = tareas.filter(t =>  t.hecha);
  const lista      = tab === "pendientes" ? pendientes : hechas;

  return (
    <div className="tareas-app">

      {/* ══ TOPBAR ══ */}
      <header className="topbar">
        <button className="topbar-brand" onClick={irALasTareas}>
          <span className="topbar-dot" />
          <span className="topbar-name">taskr</span>
        </button>

        <nav className="topbar-nav">
          <button className={`nav-tab ${vista === "tareas" ? "active" : ""}`} onClick={irALasTareas}>
            Mis tareas
          </button>
          <button className={`nav-tab ${vista === "ranking" || vista === "perfil" ? "active" : ""}`} onClick={irAlRanking}>
            🏆 Ranking
          </button>
          <button className={`nav-tab ${vista === "chat" ? "active" : ""}`} onClick={irAlChat}>
            💬 Chat
            {chatNotif && vista !== "chat" && <span className="nav-notif-dot" />}
          </button>
        </nav>

        <div className="topbar-right">
          <span className="topbar-user">@{usuario}</span>
          <div className="puntos-wrapper">
            <div className="puntos-badge"><span>⭐</span><span>{puntos}</span></div>
            {puntosAnimacion && (
              <span className={`puntos-anim ${puntosAnimacion.startsWith("+") ? "positivo" : "negativo"}`}>
                {puntosAnimacion}
              </span>
            )}
          </div>
          <button className="btn-pato" onClick={() => setTiendaAbierta(true)} title="Tienda del pato">
            <span>🦆</span>
            {accesoriosComprados.length > 0 && <span className="pato-badge">{accesoriosComprados.length}</span>}
          </button>
          <button className="btn-logout" onClick={onLogout}>Salir</button>
        </div>
      </header>

      {/* ══ VISTA: TAREAS ══ */}
      {vista === "tareas" && (
        <main className="tareas-main">
          {perfilCargado && (
            <div className="duck-topbar-preview">
              <Duck accesoriosEquipados={accesoriosEquipados} nombre={nombrePato} />
              <div className="duck-info">
                {nombrePato && <p className="duck-nombre-display">¡Hola, <strong>{nombrePato}</strong>!</p>}
                <p className="duck-info-tip">Completa tareas → gana ⭐ puntos</p>
                <p className="duck-info-tip">Canjéalos en la tienda para vestir a tu pato</p>
                <button className="btn-tienda-inline" onClick={() => setTiendaAbierta(true)}>
                  🛍️ Tienda ({puntos} pts)
                </button>
              </div>
            </div>
          )}

          <div className="input-area">
            <input
              type="text"
              value={nuevaTarea}
              onChange={e => setNuevaTarea(e.target.value)}
              onKeyDown={e => e.key === "Enter" && agregarTarea()}
              placeholder="Nueva tarea... (Enter para agregar)"
            />
            <button className="btn-agregar" onClick={agregarTarea}>＋</button>
          </div>

          <div className="tabs">
            <button className={`tab ${tab === "pendientes" ? "active" : ""}`} onClick={() => setTab("pendientes")}>
              Pendientes {pendientes.length > 0 && <span className="tab-badge">{pendientes.length}</span>}
            </button>
            <button className={`tab ${tab === "hechas" ? "active" : ""}`} onClick={() => setTab("hechas")}>
              Completadas {hechas.length > 0 && <span className="tab-badge done">{hechas.length}</span>}
            </button>
          </div>

          {lista.length === 0 ? (
            <div className="lista-vacia">
              {tab === "pendientes" ? "No hay tareas pendientes 🌙" : "Aún no has completado ninguna tarea ✨"}
            </div>
          ) : (
            <div className="lista">
              {lista.map(tarea => (
                <div key={tarea.id} className={`tarea ${tarea.hecha ? "hecha" : ""}`}>
                  <button className={`btn-check ${tarea.hecha ? "checked" : ""}`} onClick={() => toggleHecha(tarea)}>
                    {tarea.hecha ? "✓" : ""}
                  </button>
                  {editandoId === tarea.id ? (
                    <div className="tarea-edicion">
                      <input value={textoEditado} onChange={e => setTextoEditado(e.target.value)} onKeyDown={e => manejarTecla(e, tarea.id)} autoFocus />
                      <button className="btn-icon guardar" onClick={() => guardarEdicion(tarea.id)}>💾</button>
                      <button className="btn-icon" onClick={() => setEditandoId(null)}>✕</button>
                    </div>
                  ) : (
                    <>
                      <span className="tarea-texto">{tarea.texto}</span>
                      {!tarea.hecha && <span className="tarea-pts-hint">+{PUNTOS_TAREA}⭐</span>}
                      <div className="acciones">
                        {!tarea.hecha && <button className="btn-icon" onClick={() => activarEdicion(tarea)}>✏</button>}
                        <button className="btn-icon eliminar" onClick={() => eliminarTarea(tarea.id)}>🗑</button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      {/* ══ VISTA: RANKING ══ */}
      {vista === "ranking" && (
        <main className="tareas-main">
          <Ranking token={token} usuarioActual={usuario} onVerPerfil={irAlPerfil} />
        </main>
      )}

      {/* ══ VISTA: PERFIL PÚBLICO ══ */}
      {vista === "perfil" && (
        <main className="tareas-main perfil-main">
          <PerfilPublico token={token} username={perfilVisto} onVolver={irAlRanking} />
        </main>
      )}

      {/* ══ VISTA: CHAT ══ */}
      {vista === "chat" && (
        <Chat token={token} usuario={usuario} onVerPerfil={irAlPerfil} />
      )}

      {/* ══ TIENDA MODAL ══ */}
      {tiendaAbierta && (
        <Tienda
          puntos={puntos}
          accesoriosComprados={accesoriosComprados}
          accesoriosEquipados={accesoriosEquipados}
          nombrePato={nombrePato}
          onComprar={handleComprar}
          onEquipar={handleEquipar}
          onCerrar={() => setTiendaAbierta(false)}
          onNombreChange={handleNombreChange}
        />
      )}
    </div>
  );
}

export default Tareas;