import { useState, useEffect, useRef, useCallback } from "react";

const WS_BASE = "ws://localhost:8000/ws/chat";

export function useChat(token, sala) {
  const [mensajes,    setMensajes]    = useState([]);
  const [conectado,   setConectado]   = useState(false);
  const [escribiendo, setEscribiendo] = useState([]); // usuarios escribiendo
  const [error,       setError]       = useState(null);

  const wsRef          = useRef(null);
  const reconnectTimer = useRef(null);
  const typingTimer    = useRef(null);
  const mountedRef     = useRef(true);

  const connect = useCallback(() => {
    if (!token || !sala) return;
    if (wsRef.current?.readyState === WebSocket.OPEN) return;

    const url = `${WS_BASE}/${sala}/?token=${token}`;
    const ws  = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => {
      if (!mountedRef.current) return;
      setConectado(true);
      setError(null);
    };

    ws.onclose = (e) => {
      if (!mountedRef.current) return;
      setConectado(false);
      // Reconectar si no fue un cierre intencional (código 1000) ni auth error (4001)
      if (e.code !== 1000 && e.code !== 4001) {
        reconnectTimer.current = setTimeout(connect, 3000);
      }
    };

    ws.onerror = () => {
      if (!mountedRef.current) return;
      setError("Error de conexión con el chat.");
    };

    ws.onmessage = (e) => {
      if (!mountedRef.current) return;
      try {
        const data = JSON.parse(e.data);

        if (data.tipo === "historial") {
          setMensajes(data.mensajes);
        } else if (data.tipo === "mensaje") {
          setMensajes(prev => {
            // Evitar duplicados
            if (prev.some(m => m.id === data.id)) return prev;
            return [...prev, data];
          });
          // Limpiar "escribiendo" cuando llega mensaje del usuario
          setEscribiendo(prev => prev.filter(u => u !== data.usuario));
        } else if (data.tipo === "escribiendo") {
          setEscribiendo(prev => {
            const sin = prev.filter(u => u !== data.usuario);
            return data.activo ? [...sin, data.usuario] : sin;
          });
        }
      } catch { /* ignorar JSON malformado */ }
    };
  }, [token, sala]);

  useEffect(() => {
    mountedRef.current = true;
    connect();
    return () => {
      mountedRef.current = false;
      clearTimeout(reconnectTimer.current);
      clearTimeout(typingTimer.current);
      wsRef.current?.close(1000);
    };
  }, [connect]);

  // Cambio de sala → reconectar
  useEffect(() => {
    wsRef.current?.close(1000);
    setMensajes([]);
    setEscribiendo([]);
    connect();
  }, [sala]);

  const enviar = useCallback((texto) => {
    if (wsRef.current?.readyState !== WebSocket.OPEN) return false;
    wsRef.current.send(JSON.stringify({ tipo: "mensaje", texto }));
    return true;
  }, []);

  const notificarEscribiendo = useCallback((activo) => {
    if (wsRef.current?.readyState !== WebSocket.OPEN) return;
    wsRef.current.send(JSON.stringify({ tipo: "escribiendo", activo }));
    // Auto-apagar después de 3s
    if (activo) {
      clearTimeout(typingTimer.current);
      typingTimer.current = setTimeout(() => {
        wsRef.current?.send(JSON.stringify({ tipo: "escribiendo", activo: false }));
      }, 3000);
    }
  }, []);

  return { mensajes, conectado, escribiendo, error, enviar, notificarEscribiendo };
}