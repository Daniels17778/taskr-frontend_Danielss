import { useState } from "react";
import Login    from "./Login";
import Register from "./Register";
import Tareas   from "./Tareas";
import "./App.css";

function App() {
  // Si ya hay token guardado, arranca logueado
  const [token,    setToken]    = useState(localStorage.getItem("token") || null);
  const [usuario,  setUsuario]  = useState(localStorage.getItem("usuario") || null);
  const [pantalla, setPantalla] = useState("login"); // "login" | "register"

  const handleLogin = (accessToken, username) => {
    localStorage.setItem("token",   accessToken);
    localStorage.setItem("usuario", username);
    setToken(accessToken);
    setUsuario(username);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    setToken(null);
    setUsuario(null);
    setPantalla("login");
  };

  // Si hay token mostramos la app de tareas
  if (token) {
    return <Tareas token={token} usuario={usuario} onLogout={handleLogout} />;
  }

  // Sin token mostramos login o registro
  return (
    <div className="auth-wrapper">
      {pantalla === "login" ? (
        <Login
          onLogin={handleLogin}
          onGoRegister={() => setPantalla("register")}
        />
      ) : (
        <Register
          onRegistered={() => setPantalla("login")}
          onGoLogin={() => setPantalla("login")}
        />
      )}
    </div>
  );
}

export default App;