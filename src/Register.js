import { useState, useEffect } from "react";
import "./Auth.css";

const API = "http://localhost:8000/api/";

// Debounce hook para no spamear unavatar.io mientras el usuario escribe
function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

function Register({ onRegistered, onGoLogin }) {
  const [username,      setUsername]      = useState("");
  const [password,      setPassword]      = useState("");
  const [password2,     setPassword2]     = useState("");
  const [twitterHandle, setTwitterHandle] = useState("");
  const [avatarOk,      setAvatarOk]      = useState(false);   // la img de Twitter cargó bien
  const [error,         setError]         = useState("");
  const [loading,       setLoading]       = useState(false);

  const debouncedHandle = useDebounce(twitterHandle.replace(/^@/, "").trim(), 600);

  // Cada vez que el handle cambia, resetea el estado del avatar
  useEffect(() => {
    setAvatarOk(false);
  }, [debouncedHandle]);

  const avatarUrl = debouncedHandle
    ? `https://unavatar.io/twitter/${debouncedHandle}`
    : null;

  const handleSubmit = async () => {
    if (!username.trim() || !password.trim()) {
      setError("Completa todos los campos obligatorios.");
      return;
    }
    if (password !== password2) {
      setError("Las contraseñas no coinciden.");
      return;
    }
    if (password.length < 6) {
      setError("La contraseña debe tener al menos 6 caracteres.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // 1 — Crear usuario
      const res  = await fetch(`${API}auth/register/`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ username, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.username?.[0] || "Error al registrar usuario.");
        setLoading(false);
        return;
      }

      // 2 — Si puso handle de Twitter, hacer login y guardar el avatar_seed
      if (debouncedHandle) {
        try {
          const loginRes = await fetch(`${API}auth/login/`, {
            method:  "POST",
            headers: { "Content-Type": "application/json" },
            body:    JSON.stringify({ username, password }),
          });
          if (loginRes.ok) {
            const { access } = await loginRes.json();
            await fetch(`${API}perfil/`, {
              method:  "PATCH",
              headers: {
                "Content-Type":  "application/json",
                "Authorization": `Bearer ${access}`,
              },
              body: JSON.stringify({ avatar_seed: debouncedHandle }),
            });
          }
        } catch {
          // Si falla el patch del avatar no bloqueamos el registro
        }
      }

      onRegistered();
    } catch {
      setError("No se pudo conectar con el servidor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <div className="auth-brand">
        <span className="auth-dot" />
        <h1>taskr</h1>
      </div>
      <p className="auth-sub">Crea tu cuenta</p>

      <div className="auth-fields">

        {/* ── AVATAR PREVIEW ── */}
        <div className="avatar-preview-wrap">
          <div className={`avatar-circle ${avatarOk ? "loaded" : ""}`}>
            {avatarUrl ? (
              <img
                key={avatarUrl}
                src={avatarUrl}
                alt="avatar"
                onLoad={() => setAvatarOk(true)}
                onError={() => setAvatarOk(false)}
                style={{ display: avatarOk ? "block" : "none" }}
              />
            ) : null}
            {!avatarOk && (
              <span className="avatar-placeholder">
                {username ? username.slice(0, 2).toUpperCase() : "?"}
              </span>
            )}
          </div>
          <div className="avatar-hint">
            <span className="avatar-hint-title">Foto de perfil</span>
            <span className="avatar-hint-sub">
              {avatarOk
                ? "✓ Foto de Twitter encontrada"
                : "Añade tu handle de Twitter para usar tu foto"}
            </span>
          </div>
        </div>

        <div className="field-group">
          <label>Usuario</label>
          <input
            type="text"
            value={username}
            onChange={e => setUsername(e.target.value)}
            placeholder="tu_usuario"
            autoFocus
          />
        </div>

        {/* Handle de Twitter — opcional */}
        <div className="field-group">
          <label>
            Handle de Twitter <span className="label-optional">(opcional)</span>
          </label>
          <div className="input-twitter-wrap">
            <span className="twitter-at">@</span>
            <input
              type="text"
              value={twitterHandle}
              onChange={e => setTwitterHandle(e.target.value.replace(/^@/, ""))}
              placeholder="tu_handle"
              className="input-twitter"
            />
            {avatarOk && <span className="twitter-check">✓</span>}
          </div>
        </div>

        <div className="field-group">
          <label>Contraseña</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="mínimo 6 caracteres"
          />
        </div>
        <div className="field-group">
          <label>Confirmar contraseña</label>
          <input
            type="password"
            value={password2}
            onChange={e => setPassword2(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSubmit()}
            placeholder="••••••••"
          />
        </div>
      </div>

      {error && <p className="auth-error">{error}</p>}

      <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
        {loading ? "Creando cuenta..." : "Registrarse"}
      </button>

      <p className="auth-switch">
        ¿Ya tienes cuenta?{" "}
        <button className="link-btn" onClick={onGoLogin}>
          Inicia sesión
        </button>
      </p>
    </div>
  );
}

export default Register;