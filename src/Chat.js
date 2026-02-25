import { useState, useEffect, useRef, useCallback } from "react";
import Duck from "./Duck";
import { useChat } from "./UseChat";
import "./Chat.css";

const API_BASE    = "http://localhost:8000/api/";
const SALA_GLOBAL = "global";

// Formatea timestamp a hora legible
function formatHora(iso) {
  try {
    return new Date(iso).toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit" });
  } catch { return ""; }
}

// Agrupa mensajes consecutivos del mismo usuario
function agrupar(mensajes) {
  const grupos = [];
  for (const m of mensajes) {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.usuario === m.usuario) {
      ultimo.items.push(m);
    } else {
      grupos.push({ usuario: m.usuario, nombre_pato: m.nombre_pato, accesorios: m.accesorios, items: [m] });
    }
  }
  return grupos;
}

// Mini-avatar con iniciales del usuario
function Avatar({ username, size = 32 }) {
  const initials = username.slice(0, 2).toUpperCase();
  // Colores deterministas por username
  const hue = [...username].reduce((a, c) => a + c.charCodeAt(0), 0) % 360;
  return (
    <div
      className="chat-avatar"
      style={{
        width: size, height: size,
        background: `hsl(${hue}, 55%, 28%)`,
        borderColor: `hsl(${hue}, 55%, 40%)`,
      }}
      title={username}
    >
      {initials}
    </div>
  );
}

// Burbuja de mensaje
function GrupoMensajes({ grupo, esPropio }) {
  return (
    <div className={`msg-grupo ${esPropio ? "propio" : "ajeno"}`}>
      {!esPropio && (
        <Avatar username={grupo.usuario} />
      )}
      <div className="msg-grupo-contenido">
        {!esPropio && (
          <div className="msg-meta">
            <span className="msg-usuario">@{grupo.usuario}</span>
            {grupo.nombre_pato && (
              <span className="msg-pato-name">🦆 {grupo.nombre_pato}</span>
            )}
          </div>
        )}
        {grupo.items.map((m, i) => (
          <div key={m.id || i} className="msg-burbuja">
            <span className="msg-texto">{m.texto}</span>
            {i === grupo.items.length - 1 && (
              <span className="msg-hora">{formatHora(m.timestamp)}</span>
            )}
          </div>
        ))}
      </div>
      {esPropio && <Avatar username={grupo.usuario} />}
    </div>
  );
}

function Chat({ token, usuario, onVerPerfil }) {
  const [salaActual,    setSalaActual]    = useState(SALA_GLOBAL);
  const [dms,           setDms]           = useState([]); // lista de usuarios con DM abierto
  const [usuariosDm,    setUsuariosDm]    = useState([]); // lista de todos los usuarios
  const [inputTexto,    setInputTexto]    = useState("");
  const [buscarDm,      setBuscarDm]      = useState("");
  const [sidebarOpen,   setSidebarOpen]   = useState(true);
  const [notifSalas,    setNotifSalas]    = useState({}); // { sala: count }

  const bottomRef = useRef(null);
  const inputRef  = useRef(null);

  const { mensajes, conectado, escribiendo, error, enviar, notificarEscribiendo } =
    useChat(token, salaActual);

  // Scroll al fondo al llegar mensajes nuevos
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensajes]);

  // Cargar lista de usuarios para DMs
  useEffect(() => {
    fetch(`${API_BASE}ranking/?limit=100`, {
      headers: { "Authorization": `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(data => setUsuariosDm(data.map(u => u.usuario).filter(u => u !== usuario)))
      .catch(() => {});
  }, [token, usuario]);

  const abrirDm = useCallback((otroUsuario) => {
    const sala = "dm_" + [usuario, otroUsuario].sort().join("_");
    if (!dms.includes(otroUsuario)) {
      setDms(prev => [...prev, otroUsuario]);
    }
    setSalaActual(sala);
    setSidebarOpen(false);
    setBuscarDm("");
  }, [usuario, dms]);

  const handleEnviar = () => {
    const texto = inputTexto.trim();
    if (!texto) return;
    const ok = enviar(texto);
    if (ok) {
      setInputTexto("");
      notificarEscribiendo(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleEnviar();
    }
  };

  const handleInputChange = (e) => {
    setInputTexto(e.target.value);
    notificarEscribiendo(e.target.value.length > 0);
  };

  const esSalaGlobal = salaActual === SALA_GLOBAL;
  const salaLabel    = esSalaGlobal
    ? "# general"
    : "@ " + dms.find(u => salaActual.includes(u) && u !== usuario) || salaActual;

  const grupos = agrupar(mensajes);
  const dmsFiltrados = usuariosDm.filter(u =>
    u.toLowerCase().includes(buscarDm.toLowerCase())
  );

  return (
    <div className="chat-wrapper">

      {/* ── SIDEBAR ─────────────────────────────────────────────────── */}
      <aside className={`chat-sidebar ${sidebarOpen ? "open" : "closed"}`}>
        <div className="sidebar-header">
          <span className="sidebar-title">💬 Chat</span>
          <button className="btn-toggle-sidebar" onClick={() => setSidebarOpen(s => !s)}>
            {sidebarOpen ? "←" : "→"}
          </button>
        </div>

        {/* Canal global */}
        <div className="sidebar-section">
          <p className="sidebar-label">CANALES</p>
          <button
            className={`sidebar-item ${esSalaGlobal ? "active" : ""}`}
            onClick={() => { setSalaActual(SALA_GLOBAL); setSidebarOpen(false); }}
          >
            <span className="sidebar-item-icon">#</span>
            <span className="sidebar-item-name">general</span>
            {!esSalaGlobal && notifSalas[SALA_GLOBAL] > 0 && (
              <span className="notif-dot" />
            )}
          </button>
        </div>

        {/* Mensajes directos */}
        <div className="sidebar-section">
          <p className="sidebar-label">MENSAJES DIRECTOS</p>

          {/* DMs abiertos */}
          {dms.map(u => {
            const sala = "dm_" + [usuario, u].sort().join("_");
            return (
              <button
                key={u}
                className={`sidebar-item ${salaActual === sala ? "active" : ""}`}
                onClick={() => { setSalaActual(sala); setSidebarOpen(false); }}
              >
                <Avatar username={u} size={22} />
                <span className="sidebar-item-name">@{u}</span>
              </button>
            );
          })}

          {/* Buscador de usuarios */}
          <div className="dm-search-wrap">
            <input
              className="dm-search"
              placeholder="Buscar usuario..."
              value={buscarDm}
              onChange={e => setBuscarDm(e.target.value)}
            />
          </div>

          {buscarDm && dmsFiltrados.map(u => (
            <button
              key={u}
              className="sidebar-item dm-result"
              onClick={() => abrirDm(u)}
            >
              <Avatar username={u} size={22} />
              <span className="sidebar-item-name">@{u}</span>
              <span className="dm-result-plus">+</span>
            </button>
          ))}

          {buscarDm && dmsFiltrados.length === 0 && (
            <p className="dm-no-result">Sin resultados</p>
          )}
        </div>
      </aside>

      {/* ── ÁREA DE CHAT ─────────────────────────────────────────────── */}
      <div className="chat-main">

        {/* Header del chat */}
        <div className="chat-header">
          <div className="chat-header-left">
            <button className="btn-toggle-sidebar-mobile" onClick={() => setSidebarOpen(s => !s)}>
              ☰
            </button>
            <div className="chat-sala-info">
              <span className="chat-sala-nombre">{salaLabel}</span>
              {!esSalaGlobal && (
                <button
                  className="btn-ver-perfil-chat"
                  onClick={() => {
                    const otro = dms.find(u => salaActual.includes(u));
                    if (otro) onVerPerfil(otro);
                  }}
                >
                  Ver perfil
                </button>
              )}
            </div>
          </div>
          <div className="chat-estado">
            <span className={`estado-dot ${conectado ? "online" : "offline"}`} />
            <span className="estado-label">{conectado ? "Conectado" : "Reconectando..."}</span>
          </div>
        </div>

        {/* Error */}
        {error && <div className="chat-error">{error}</div>}

        {/* Mensajes */}
        <div className="chat-mensajes">
          {mensajes.length === 0 && (
            <div className="chat-vacio">
              <span className="chat-vacio-duck">🦆</span>
              <p>{esSalaGlobal ? "¡El canal está vacío! Di algo 👋" : "Inicio de tu conversación privada"}</p>
            </div>
          )}

          {grupos.map((grupo, i) => (
            <GrupoMensajes
              key={i}
              grupo={grupo}
              esPropio={grupo.usuario === usuario}
            />
          ))}

          {/* Indicador "escribiendo..." */}
          {escribiendo.length > 0 && (
            <div className="escribiendo-indicator">
              <div className="escribiendo-dots">
                <span /><span /><span />
              </div>
              <span className="escribiendo-texto">
                {escribiendo.join(", ")} {escribiendo.length === 1 ? "está" : "están"} escribiendo
              </span>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="chat-input-area">
          <textarea
            ref={inputRef}
            className="chat-input"
            value={inputTexto}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder={`Mensaje en ${salaLabel}... (Enter para enviar)`}
            rows={1}
            maxLength={1000}
          />
          <button
            className="btn-enviar"
            onClick={handleEnviar}
            disabled={!inputTexto.trim() || !conectado}
            title="Enviar mensaje"
          >
            ➤
          </button>
        </div>
      </div>
    </div>
  );
}

export default Chat;