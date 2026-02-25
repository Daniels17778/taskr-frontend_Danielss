import { useState } from "react";
import "./Auth.css";

const API = "http://localhost:8000/api/";

function Login({ onLogin, onGoRegister }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error,    setError]    = useState("");
  const [loading,  setLoading]  = useState(false);

  const handleSubmit = async () => {
    if (!username.trim() || !password.trim()) {
      setError("Completa todos los campos.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res  = await fetch(`${API}auth/login/`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError("Usuario o contraseña incorrectos.");
      } else {
        onLogin(data.access, username);
      }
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
      <p className="auth-sub">Inicia sesión para continuar</p>

      <div className="auth-fields">
        <div className="field-group">
          <label>Usuario</label>
          <input
            type="text"
            value={username}
            onChange={e => setUsername(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSubmit()}
            placeholder="tu_usuario"
            autoFocus
          />
        </div>
        <div className="field-group">
          <label>Contraseña</label>
          <input
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSubmit()}
            placeholder="••••••••"
          />
        </div>
      </div>

      {error && <p className="auth-error">{error}</p>}

      <button className="btn-primary" onClick={handleSubmit} disabled={loading}>
        {loading ? "Entrando..." : "Iniciar sesión"}
      </button>

      <p className="auth-switch">
        ¿No tienes cuenta?{" "}
        <button className="link-btn" onClick={onGoRegister}>
          Regístrate
        </button>
      </p>
    </div>
  );
}

export default Login;