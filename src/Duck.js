import "./Duck.css";

export const ACCESORIOS = [
  {
    id: "sombrero",
    nombre: "Sombrero de Copa",
    emoji: "🎩",
    costo: 10,
    descripcion: "Elegancia pura",
  },
  {
    id: "barba",
    nombre: "Barba Hipster",
    emoji: "🧔",
    costo: 15,
    descripcion: "Estilo muy sofisticado",
  },
  {
    id: "sombrero_vaquero",
    nombre: "Sombrero Vaquero",
    emoji: "🤠",
    costo: 20,
    descripcion: "¡Yeehaw, partner!",
  },
  {
    id: "corona",
    nombre: "Corona Real",
    emoji: "👑",
    costo: 30,
    descripcion: "Para el pato más real",
  },
];

function Duck({ accesoriosEquipados = [], nombre = "" }) {
  const tieneBarba           = accesoriosEquipados.includes("barba");
  const tieneSombrero        = accesoriosEquipados.includes("sombrero");
  const tieneSombreroVaquero = accesoriosEquipados.includes("sombrero_vaquero");
  const tieneCorona          = accesoriosEquipados.includes("corona");

  return (
    <div className="duck-container">
      <div className="duck-scene">
        <svg
          viewBox="0 0 140 155"
          width="140"
          height="155"
          className="duck-svg"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <radialGradient id="bodyGrad" cx="38%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#ffe878" />
              <stop offset="60%" stopColor="#f5c200" />
              <stop offset="100%" stopColor="#d4a000" />
            </radialGradient>
            <radialGradient id="headGrad" cx="38%" cy="32%" r="65%">
              <stop offset="0%" stopColor="#ffe878" />
              <stop offset="60%" stopColor="#f5c200" />
              <stop offset="100%" stopColor="#d4a000" />
            </radialGradient>
            <radialGradient id="billGrad" cx="25%" cy="25%" r="75%">
              <stop offset="0%" stopColor="#ffbc44" />
              <stop offset="100%" stopColor="#d47000" />
            </radialGradient>
            <radialGradient id="wingGrad" cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#f0b800" />
              <stop offset="100%" stopColor="#c08800" />
            </radialGradient>
            <filter id="shadow" x="-20%" y="-20%" width="150%" height="150%">
              <feDropShadow dx="0" dy="3" stdDeviation="3.5" floodColor="#050510" floodOpacity="0.45" />
            </filter>
            <filter id="hatShadow" x="-15%" y="-15%" width="135%" height="135%">
              <feDropShadow dx="1" dy="3" stdDeviation="2.5" floodColor="#050510" floodOpacity="0.6" />
            </filter>
            <filter id="gemGlow">
              <feGaussianBlur stdDeviation="1.5" result="blur" />
              <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
            </filter>
          </defs>

          {/* ══ CUERPO ══ */}
          <ellipse cx="70" cy="106" rx="43" ry="33" fill="url(#bodyGrad)" filter="url(#shadow)" />
          {/* Sombra vientre */}
          <ellipse cx="68" cy="114" rx="26" ry="16" fill="#c08800" opacity="0.22" />
          {/* Pelusa pecho */}
          <ellipse cx="56" cy="96" rx="14" ry="10" fill="#ffe878" opacity="0.4" />

          {/* ══ ALA ══ */}
          <ellipse cx="103" cy="107" rx="20" ry="12"
            fill="url(#wingGrad)" filter="url(#shadow)"
            transform="rotate(-18 103 107)" />
          <ellipse cx="103" cy="105" rx="15" ry="8"
            fill="#f0c030"
            transform="rotate(-18 103 105)" />
          {/* Plumas del ala */}
          <path d="M 89 100 Q 102 95 116 101" stroke="#c08800" strokeWidth="1"
            fill="none" opacity="0.5" strokeLinecap="round" />
          <path d="M 88 104 Q 102 100 115 106" stroke="#c08800" strokeWidth="1"
            fill="none" opacity="0.4" strokeLinecap="round" />

          {/* ══ CABEZA ══ */}
          <circle cx="68" cy="68" r="27" fill="url(#headGrad)" filter="url(#shadow)" />
          {/* Mejilla suave */}
          <ellipse cx="75" cy="76" rx="11" ry="8" fill="#ffe090" opacity="0.45" />

          {/* ══ OJO ══ */}
          <circle cx="79" cy="62" r="8" fill="#12122a" />
          <circle cx="79" cy="62" r="6" fill="#1e1060" />
          <circle cx="79" cy="62" r="3.5" fill="#080818" />
          <circle cx="81.2" cy="59.8" r="1.8" fill="white" />
          <circle cx="77.2" cy="64.2" r="0.9" fill="white" opacity="0.55" />

          {/* ══ PICO ══ */}
          {/* Mandíbula superior */}
          <path d="M 88 65 Q 112 67 110 73 Q 108 76 88 72 Z"
            fill="url(#billGrad)" />
          {/* Mandíbula inferior */}
          <path d="M 88 72 Q 110 73 108 80 Q 106 83 88 78 Z"
            fill="#e08800" />
          {/* Línea separadora */}
          <path d="M 88 72 Q 109 73 108 76"
            stroke="#b06000" strokeWidth="0.9" fill="none" opacity="0.6" />
          {/* Fosas nasales */}
          <ellipse cx="100" cy="68" rx="2.2" ry="1.2" fill="#b06000" opacity="0.45" />

          {/* ══ BARBA ══ */}
          {tieneBarba && (
            <g>
              {/* Sombra/masa base */}
              <ellipse cx="90" cy="84" rx="17" ry="11" fill="#3d200a" opacity="0.7" />
              {/* Mechones traseros */}
              <ellipse cx="80" cy="88" rx="7"  ry="10" fill="#5c2e10" />
              <ellipse cx="90" cy="92" rx="8"  ry="11" fill="#6a3314" />
              <ellipse cx="100" cy="88" rx="7" ry="10" fill="#5c2e10" />
              {/* Mechones delanteros más claros */}
              <ellipse cx="80" cy="85" rx="5.5" ry="8" fill="#7a3d1a" />
              <ellipse cx="90" cy="88" rx="7"   ry="9" fill="#8a4420" />
              <ellipse cx="100" cy="85" rx="5.5" ry="8" fill="#7a3d1a" />
              {/* Highlights de textura */}
              <ellipse cx="80" cy="83" rx="3" ry="4" fill="#9a5228" opacity="0.6" />
              <ellipse cx="90" cy="85" rx="4" ry="5" fill="#a85a2e" opacity="0.6" />
              <ellipse cx="100" cy="83" rx="3" ry="4" fill="#9a5228" opacity="0.6" />
              {/* Bigote */}
              <path d="M 78 79 Q 84 76 90 77 Q 96 76 102 79"
                stroke="#3d200a" strokeWidth="4" fill="none" strokeLinecap="round" />
              <path d="M 78 79 Q 84 77 90 77 Q 96 77 102 79"
                stroke="#7a3d1a" strokeWidth="2.2" fill="none" strokeLinecap="round" />
              {/* Pelitos individuales sutiles */}
              <path d="M 82 78 Q 81 73 83 70" stroke="#6a3314" strokeWidth="0.8"
                fill="none" opacity="0.4" />
              <path d="M 90 76 Q 89 71 91 68" stroke="#6a3314" strokeWidth="0.8"
                fill="none" opacity="0.4" />
              <path d="M 98 78 Q 99 73 97 70" stroke="#6a3314" strokeWidth="0.8"
                fill="none" opacity="0.4" />
            </g>
          )}

          {/* ══ PATAS ══ */}
          <g filter="url(#shadow)">
            <rect x="52" y="132" width="10" height="11" rx="2.5" fill="#e07800" />
            <path d="M 46 143 Q 52 139 62 143 Q 62 148 46 148 Z" fill="#e07800" />
            <line x1="48" y1="148" x2="50" y2="143" stroke="#c06000" strokeWidth="0.9" />
            <line x1="52" y1="148" x2="53" y2="140" stroke="#c06000" strokeWidth="0.9" />
            <line x1="57" y1="148" x2="57" y2="143" stroke="#c06000" strokeWidth="0.9" />

            <rect x="77" y="132" width="10" height="11" rx="2.5" fill="#e07800" />
            <path d="M 71 143 Q 77 139 87 143 Q 87 148 71 148 Z" fill="#e07800" />
            <line x1="73" y1="148" x2="75" y2="143" stroke="#c06000" strokeWidth="0.9" />
            <line x1="77" y1="148" x2="78" y2="140" stroke="#c06000" strokeWidth="0.9" />
            <line x1="82" y1="148" x2="82" y2="143" stroke="#c06000" strokeWidth="0.9" />
          </g>

          {/* ══ SOMBRERO DE COPA ══ */}
          {tieneSombrero && (
            <g filter="url(#hatShadow)">
              {/* Ala del sombrero */}
              <ellipse cx="68" cy="43" rx="33" ry="5.5" fill="#0d0d18" />
              <ellipse cx="68" cy="43" rx="31" ry="4"   fill="#1a1a2a" />
              <ellipse cx="68" cy="42" rx="29" ry="3"   fill="#222235" />
              {/* Cuerpo del sombrero */}
              <rect x="51" y="10" width="34" height="34" rx="3" fill="#1a1a2a" />
              {/* Reflejo lateral izquierdo */}
              <rect x="51" y="10" width="5"  height="34" rx="2" fill="#26263a" />
              {/* Reflejo sutíl derecho */}
              <rect x="77" y="12" width="3"  height="30" rx="1.5" fill="#131323" />
              {/* Tapa superior */}
              <ellipse cx="68" cy="10" rx="17" ry="3.5" fill="#222235" />
              {/* Banda amarilla */}
              <rect x="51" y="38" width="34" height="6" rx="1.5" fill="#e8ff57" />
              {/* Hebilla en la banda */}
              <rect x="63" y="39" width="10" height="4" rx="1" fill="#b8cc30" />
              <rect x="64.5" y="40" width="7" height="2" rx="0.5" fill="#d4e840" />
              {/* Brillo en la copa */}
              <rect x="54" y="13" width="3" height="22" rx="1.5" fill="#2e2e44" opacity="0.7" />
            </g>
          )}

          {/* ══ SOMBRERO VAQUERO ══ */}
          {tieneSombreroVaquero && (
            <g filter="url(#hatShadow)">
              {/* Ala curva amplia - capa trasera */}
              <path d="M 24 52 Q 40 46 68 44 Q 96 46 112 52 Q 106 62 68 60 Q 30 62 24 52 Z"
                fill="#7a3c0f" />
              {/* Ala - capa media */}
              <path d="M 30 52 Q 46 47 68 46 Q 90 47 106 52 Q 100 59 68 57 Q 36 59 30 52 Z"
                fill="#8B4513" />
              {/* Copa - forma de cowboy */}
              <path d="M 51 46 Q 49 26 55 18 Q 62 12 68 12 Q 74 12 81 18 Q 87 26 85 46 Z"
                fill="#8B4513" />
              {/* Hendidura central de la copa */}
              <path d="M 63 46 Q 61 28 64 18 Q 66 13 68 13 Q 70 13 72 18 Q 75 28 73 46 Z"
                fill="#6b3010" opacity="0.5" />
              {/* Borde de la copa con el ala */}
              <ellipse cx="68" cy="47" rx="18" ry="4" fill="#6b3010" opacity="0.4" />
              {/* Banda dorada */}
              <path d="M 51 43 Q 68 39 85 43"
                stroke="#d4a017" strokeWidth="4" fill="none" strokeLinecap="round" />
              <path d="M 51 43 Q 68 40 85 43"
                stroke="#f0c040" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.7" />
              {/* Hebilla */}
              <rect x="63" y="40" width="10" height="6" rx="1.5" fill="#c8901a" />
              <rect x="64" y="41" width="8"  height="4" rx="1" fill="#f0c040" />
              <rect x="65.5" y="42" width="5" height="2" rx="0.5" fill="#c8901a" />
              {/* Textura de la copa */}
              <path d="M 53 30 Q 52 20 55 18" stroke="#6b3010" strokeWidth="0.8"
                fill="none" opacity="0.5" />
              <path d="M 83 30 Q 84 20 81 18" stroke="#6b3010" strokeWidth="0.8"
                fill="none" opacity="0.5" />
              {/* Brillo en el ala */}
              <path d="M 32 52 Q 50 49 68 48 Q 86 49 104 52"
                stroke="#a05520" strokeWidth="1" fill="none" opacity="0.5" />
            </g>
          )}

          {/* ══ CORONA ══ */}
          {tieneCorona && (
            <g filter="url(#hatShadow)">
              {/* Sombra base */}
              <ellipse cx="68" cy="54" rx="22" ry="3" fill="#050510" opacity="0.3" />
              {/* Base de la corona */}
              <path d="M 48 44 L 48 54 Q 48 56 50 56 L 86 56 Q 88 56 88 54 L 88 44 Z"
                fill="#c8a020" />
              {/* Gradiente interno base */}
              <path d="M 48 50 L 88 50 L 88 54 Q 88 56 86 56 L 50 56 Q 48 56 48 54 Z"
                fill="#a07810" />
              {/* Puntas de la corona */}
              <path d="M 48 44 L 55 28 L 62 42 L 68 22 L 74 42 L 81 28 L 88 44 Z"
                fill="#d4af37" />
              {/* Contorno puntas */}
              <path d="M 48 44 L 55 28 L 62 42 L 68 22 L 74 42 L 81 28 L 88 44"
                stroke="#a07818" strokeWidth="1.2" fill="none" />
              {/* Brillo en las puntas */}
              <path d="M 50 44 L 56 30 L 61 42"
                stroke="#f0d060" strokeWidth="0.8" fill="none" opacity="0.5" />
              <path d="M 75 42 L 80 30 L 87 44"
                stroke="#f0d060" strokeWidth="0.8" fill="none" opacity="0.5" />
              {/* Banda interna decorativa */}
              <rect x="48" y="48" width="40" height="5" rx="1" fill="#b89010" />
              <rect x="48" y="48" width="40" height="2" rx="1" fill="#e8c840" opacity="0.4" />
              {/* ── Gemas ── */}
              {/* Gema roja (izquierda) */}
              <circle cx="58" cy="38" r="4"   fill="#cc1133" filter="url(#gemGlow)" />
              <circle cx="58" cy="38" r="4"   fill="#ff2244" />
              <circle cx="58" cy="38" r="2.5" fill="#ff6677" opacity="0.6" />
              <circle cx="56.8" cy="36.8" r="1.2" fill="white" opacity="0.7" />
              {/* Gema azul (centro) */}
              <circle cx="68" cy="30" r="5"   fill="#0033bb" filter="url(#gemGlow)" />
              <circle cx="68" cy="30" r="5"   fill="#1155ee" />
              <circle cx="68" cy="30" r="3"   fill="#4488ff" opacity="0.6" />
              <circle cx="66.5" cy="28.5" r="1.5" fill="white" opacity="0.75" />
              {/* Gema verde (derecha) */}
              <circle cx="78" cy="38" r="4"   fill="#006622" filter="url(#gemGlow)" />
              <circle cx="78" cy="38" r="4"   fill="#00aa44" />
              <circle cx="78" cy="38" r="2.5" fill="#44ee88" opacity="0.6" />
              <circle cx="76.8" cy="36.8" r="1.2" fill="white" opacity="0.7" />
              {/* Perlas */}
              <circle cx="50" cy="51" r="2.5" fill="#fffde8" />
              <circle cx="50" cy="51" r="1.2" fill="white" opacity="0.7" />
              <circle cx="68" cy="52" r="2.5" fill="#fffde8" />
              <circle cx="68" cy="52" r="1.2" fill="white" opacity="0.7" />
              <circle cx="86" cy="51" r="2.5" fill="#fffde8" />
              <circle cx="86" cy="51" r="1.2" fill="white" opacity="0.7" />
            </g>
          )}

          {/* ══ NOMBRE DEL PATO ══ */}
          {nombre && (
            <g>
              <rect
                x={70 - Math.min(nombre.length * 4.5 + 16, 80) / 2}
                y="126"
                width={Math.min(nombre.length * 4.5 + 16, 80)}
                height="16"
                rx="8"
                fill="#0e0e1a"
                stroke="#e8ff57"
                strokeWidth="1"
                opacity="0.95"
              />
              <text
                x="70" y="138"
                textAnchor="middle"
                fontSize="9.5"
                fontFamily="Sora, sans-serif"
                fontWeight="700"
                fill="#e8ff57"
                letterSpacing="0.8"
              >
                {nombre.length > 10 ? nombre.slice(0, 9) + "…" : nombre}
              </text>
            </g>
          )}
        </svg>

        <div className="duck-water" />
      </div>
    </div>
  );
}

export default Duck;