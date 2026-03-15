import { useState, useEffect, useRef } from "react";

// Simple SHA-256 hash function
async function sha256(message) {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest("SHA-256", msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Mining function - finds nonce that produces hash with leading zeros
async function mineBlock(index, previousHash, timestamp, data, difficulty) {
  let nonce = 0;
  const target = "0".repeat(difficulty);
  while (true) {
    const input = `${index}${previousHash}${timestamp}${JSON.stringify(data)}${nonce}`;
    const hash = await sha256(input);
    if (hash.startsWith(target)) {
      return { nonce, hash };
    }
    nonce++;
    if (nonce > 500000) return { nonce: -1, hash: "FAILED" };
  }
}

function GenesisIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2" />
      <line x1="12" y1="22" x2="12" y2="15.5" />
      <line x1="22" y1="8.5" x2="12" y2="15.5" />
      <line x1="2" y1="8.5" x2="12" y2="15.5" />
    </svg>
  );
}

function CubeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  );
}

function PickaxeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M14.5 2.5l5 5M2 22l10-10M15 9l-3 3" />
      <path d="M19.5 2.5c-1.5 0-4 .5-6 2.5" />
      <path d="M19.5 2.5c0 1.5-.5 4-2.5 6" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}

function ShieldIcon({ valid }) {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={valid ? "#00ff88" : "#ff4444"} strokeWidth="2">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      {valid ? (
        <polyline points="9 12 11 14 15 10" stroke="#00ff88" />
      ) : (
        <>
          <line x1="9" y1="9" x2="15" y2="15" stroke="#ff4444" />
          <line x1="15" y1="9" x2="9" y2="15" stroke="#ff4444" />
        </>
      )}
    </svg>
  );
}

const TABS = ["Blockchain", "Minar", "Validar", "Aprender"];

export default function BlockchainEducativa() {
  const [chain, setChain] = useState([]);
  const [activeTab, setActiveTab] = useState(0);
  const [mining, setMining] = useState(false);
  const [miningProgress, setMiningProgress] = useState("");
  const [txFrom, setTxFrom] = useState("");
  const [txTo, setTxTo] = useState("");
  const [txAmount, setTxAmount] = useState("");
  const [difficulty, setDifficulty] = useState(2);
  const [validation, setValidation] = useState(null);
  const [selectedBlock, setSelectedBlock] = useState(null);
  const [learnSection, setLearnSection] = useState(0);
  const [tamperBlock, setTamperBlock] = useState(null);
  const [tamperData, setTamperData] = useState("");
  const chainEndRef = useRef(null);

  // Create genesis block on mount
  useEffect(() => {
    async function createGenesis() {
      const timestamp = Date.now();
      const data = { tipo: "Genesis", mensaje: "Bloque inicial de la cadena" };
      const input = `0${"0".repeat(64)}${timestamp}${JSON.stringify(data)}0`;
      const hash = await sha256(input);
      setChain([
        {
          index: 0,
          timestamp,
          data,
          previousHash: "0".repeat(64),
          hash,
          nonce: 0,
        },
      ]);
    }
    createGenesis();
  }, []);

  // Mine a new block
  async function handleMine() {
    if (!txFrom || !txTo || !txAmount) return;
    setMining(true);
    setMiningProgress("Calculando hash...");

    const prevBlock = chain[chain.length - 1];
    const timestamp = Date.now();
    const data = {
      de: txFrom,
      para: txTo,
      cantidad: parseFloat(txAmount),
      tipo: "transferencia",
    };

    setMiningProgress(`Buscando nonce con dificultad ${difficulty} (${"0".repeat(difficulty)}...)...`);

    const startTime = performance.now();
    const { nonce, hash } = await mineBlock(
      prevBlock.index + 1,
      prevBlock.hash,
      timestamp,
      data,
      difficulty
    );
    const elapsed = ((performance.now() - startTime) / 1000).toFixed(2);

    const newBlock = {
      index: prevBlock.index + 1,
      timestamp,
      data,
      previousHash: prevBlock.hash,
      hash,
      nonce,
    };

    setChain((prev) => [...prev, newBlock]);
    setMiningProgress(`Bloque #${newBlock.index} minado en ${elapsed}s con nonce ${nonce}`);
    setMining(false);
    setTxFrom("");
    setTxTo("");
    setTxAmount("");

    setTimeout(() => {
      chainEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  }

  // Validate entire chain
  async function validateChain() {
    const results = [];
    for (let i = 0; i < chain.length; i++) {
      const block = chain[i];
      const input = `${block.index}${block.previousHash}${block.timestamp}${JSON.stringify(block.data)}${block.nonce}`;
      const recalcHash = await sha256(input);
      const hashValid = recalcHash === block.hash;
      const linkValid = i === 0 || block.previousHash === chain[i - 1].hash;
      results.push({ index: i, hashValid, linkValid, recalcHash });
    }
    setValidation(results);
  }

  // Tamper with a block
  async function handleTamper() {
    if (tamperBlock === null || !tamperData) return;
    const newChain = [...chain];
    try {
      newChain[tamperBlock] = {
        ...newChain[tamperBlock],
        data: JSON.parse(tamperData),
      };
    } catch {
      newChain[tamperBlock] = {
        ...newChain[tamperBlock],
        data: { modificado: tamperData },
      };
    }
    setChain(newChain);
    setTamperBlock(null);
    setTamperData("");
    setValidation(null);
  }

  function formatTime(ts) {
    return new Date(ts).toLocaleTimeString("es-MX", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  }

  function truncHash(h) {
    if (!h) return "";
    return h.slice(0, 8) + "..." + h.slice(-8);
  }

  const learnContent = [
    {
      title: "Que es un Bloque?",
      icon: "1",
      body: `Un bloque es un contenedor de datos. Cada bloque tiene:\n\n- Index: su posicion en la cadena\n- Timestamp: cuando fue creado\n- Data: la informacion (transacciones)\n- Previous Hash: el hash del bloque anterior\n- Hash: su propia huella digital unica\n- Nonce: un numero que el minero ajusta para encontrar un hash valido`,
    },
    {
      title: "Que es un Hash?",
      icon: "2",
      body: `Un hash es como una huella digital de datos. La funcion SHA-256 toma cualquier entrada y produce un string de 64 caracteres hexadecimales.\n\nPropiedades clave:\n- Determinista: la misma entrada siempre produce el mismo hash\n- Unico: un cambio minimo genera un hash completamente diferente\n- Irreversible: no puedes obtener los datos originales desde el hash\n- Longitud fija: siempre 64 caracteres sin importar el tamano de la entrada`,
    },
    {
      title: "Que es la Mineria?",
      icon: "3",
      body: `Minar es el proceso de encontrar un nonce (numero) que, combinado con los datos del bloque, produce un hash que comienza con cierta cantidad de ceros.\n\nLa "dificultad" determina cuantos ceros se requieren al inicio. Mas ceros = mas intentos necesarios = mas tiempo.\n\nEsto es la Prueba de Trabajo (Proof of Work): demostrar que gastaste recursos computacionales para crear el bloque.`,
    },
    {
      title: "Que es la Cadena?",
      icon: "4",
      body: `La "cadena" en blockchain viene de que cada bloque contiene el hash del bloque anterior. Esto crea un enlace criptografico inquebrantable.\n\nSi alguien modifica un bloque intermedio, su hash cambia. Pero el siguiente bloque tiene guardado el hash ORIGINAL del bloque modificado. Entonces toda la cadena se rompe desde ese punto.\n\nEsto hace que la blockchain sea inmutable: modificar un bloque requeriria re-minar todos los bloques siguientes.`,
    },
    {
      title: "Consenso y Descentralizacion",
      icon: "5",
      body: `En una blockchain real, la cadena no existe en una sola computadora sino en miles de nodos alrededor del mundo.\n\nCada nodo tiene una copia completa. El mecanismo de consenso (como Proof of Work o Proof of Stake) asegura que todos los nodos se pongan de acuerdo sobre cual es la cadena valida.\n\nPara hackear la blockchain, necesitarias controlar mas del 50% de todos los nodos simultaneamente - practicamente imposible en redes grandes.`,
    },
  ];

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0a0a0f",
        color: "#e0e0e0",
        fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Background grid */}
      <div
        style={{
          position: "fixed",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(0,255,136,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,136,0.03) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          pointerEvents: "none",
          zIndex: 0,
        }}
      />

      {/* Header */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          padding: "24px 24px 0",
          borderBottom: "1px solid rgba(0,255,136,0.15)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
          <div
            style={{
              width: 42,
              height: 42,
              background: "linear-gradient(135deg, #00ff88, #00aa55)",
              borderRadius: 8,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 0 20px rgba(0,255,136,0.3)",
            }}
          >
            <GenesisIcon />
          </div>
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: 22,
                fontWeight: 700,
                background: "linear-gradient(90deg, #00ff88, #00ccff)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
                letterSpacing: "-0.5px",
              }}
            >
              Blockchain Lab
            </h1>
            <p style={{ margin: 0, fontSize: 11, color: "#666", letterSpacing: "2px" }}>
              SIMULADOR EDUCATIVO
            </p>
          </div>
          <div
            style={{
              marginLeft: "auto",
              padding: "4px 12px",
              background: "rgba(0,255,136,0.1)",
              border: "1px solid rgba(0,255,136,0.2)",
              borderRadius: 20,
              fontSize: 11,
              color: "#00ff88",
            }}
          >
            {chain.length} bloque{chain.length !== 1 ? "s" : ""}
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: 0 }}>
          {TABS.map((tab, i) => (
            <button
              key={tab}
              onClick={() => setActiveTab(i)}
              style={{
                flex: 1,
                padding: "10px 0",
                background: activeTab === i ? "rgba(0,255,136,0.08)" : "transparent",
                border: "none",
                borderBottom: activeTab === i ? "2px solid #00ff88" : "2px solid transparent",
                color: activeTab === i ? "#00ff88" : "#555",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
                fontFamily: "inherit",
                letterSpacing: "1px",
                transition: "all 0.2s",
              }}
            >
              {tab.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div style={{ position: "relative", zIndex: 1, padding: 20, maxHeight: "calc(100vh - 140px)", overflowY: "auto" }}>
        {/* TAB 0: Blockchain View */}
        {activeTab === 0 && (
          <div>
            {chain.map((block, i) => (
              <div key={i} style={{ marginBottom: 16 }}>
                {i > 0 && (
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 6,
                      padding: "6px 0",
                      color: "#00ff8855",
                      fontSize: 11,
                    }}
                  >
                    <LinkIcon />
                    <span style={{ letterSpacing: 2 }}>ENLACE CRIPTOGRAFICO</span>
                    <LinkIcon />
                  </div>
                )}
                <div
                  onClick={() => setSelectedBlock(selectedBlock === i ? null : i)}
                  style={{
                    background: block.index === 0
                      ? "linear-gradient(135deg, rgba(0,255,136,0.08), rgba(0,204,255,0.05))"
                      : "rgba(255,255,255,0.02)",
                    border: `1px solid ${block.index === 0 ? "rgba(0,255,136,0.25)" : "rgba(255,255,255,0.06)"}`,
                    borderRadius: 10,
                    padding: 16,
                    cursor: "pointer",
                    transition: "all 0.2s",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      {block.index === 0 ? <GenesisIcon /> : <CubeIcon />}
                      <span style={{ fontWeight: 700, color: block.index === 0 ? "#00ff88" : "#ccc", fontSize: 14 }}>
                        Bloque #{block.index}
                      </span>
                    </div>
                    <span style={{ fontSize: 11, color: "#555" }}>{formatTime(block.timestamp)}</span>
                  </div>

                  <div style={{ fontSize: 11, color: "#888", marginBottom: 4 }}>
                    <span style={{ color: "#555" }}>Hash: </span>
                    <span style={{ color: "#00ccff" }}>{truncHash(block.hash)}</span>
                  </div>
                  <div style={{ fontSize: 11, color: "#888", marginBottom: 8 }}>
                    <span style={{ color: "#555" }}>Prev: </span>
                    <span>{truncHash(block.previousHash)}</span>
                  </div>

                  {block.data.tipo === "transferencia" && (
                    <div
                      style={{
                        background: "rgba(0,0,0,0.3)",
                        borderRadius: 6,
                        padding: "8px 10px",
                        fontSize: 12,
                        display: "flex",
                        justifyContent: "space-between",
                      }}
                    >
                      <span>
                        {block.data.de} → {block.data.para}
                      </span>
                      <span style={{ color: "#00ff88", fontWeight: 700 }}>{block.data.cantidad} BTC</span>
                    </div>
                  )}
                  {block.data.tipo === "Genesis" && (
                    <div style={{ fontSize: 11, color: "#666", fontStyle: "italic" }}>{block.data.mensaje}</div>
                  )}
                  {block.data.modificado && (
                    <div
                      style={{
                        background: "rgba(255,68,68,0.1)",
                        border: "1px solid rgba(255,68,68,0.2)",
                        borderRadius: 6,
                        padding: "8px 10px",
                        fontSize: 12,
                        color: "#ff6666",
                      }}
                    >
                      DATOS ALTERADOS: {block.data.modificado}
                    </div>
                  )}

                  {/* Expanded view */}
                  {selectedBlock === i && (
                    <div
                      style={{
                        marginTop: 12,
                        paddingTop: 12,
                        borderTop: "1px solid rgba(255,255,255,0.06)",
                        fontSize: 11,
                      }}
                    >
                      <div style={{ marginBottom: 6 }}>
                        <span style={{ color: "#555" }}>Hash completo:</span>
                        <div style={{ color: "#00ccff", wordBreak: "break-all", marginTop: 2 }}>{block.hash}</div>
                      </div>
                      <div style={{ marginBottom: 6 }}>
                        <span style={{ color: "#555" }}>Previous Hash:</span>
                        <div style={{ color: "#888", wordBreak: "break-all", marginTop: 2 }}>{block.previousHash}</div>
                      </div>
                      <div style={{ display: "flex", gap: 16 }}>
                        <div>
                          <span style={{ color: "#555" }}>Nonce: </span>
                          <span style={{ color: "#ffaa00" }}>{block.nonce}</span>
                        </div>
                        <div>
                          <span style={{ color: "#555" }}>Index: </span>
                          <span>{block.index}</span>
                        </div>
                      </div>
                      <div style={{ marginTop: 6 }}>
                        <span style={{ color: "#555" }}>Data:</span>
                        <pre
                          style={{
                            background: "rgba(0,0,0,0.4)",
                            padding: 8,
                            borderRadius: 4,
                            margin: "4px 0 0",
                            fontSize: 10,
                            overflowX: "auto",
                            color: "#aaa",
                          }}
                        >
                          {JSON.stringify(block.data, null, 2)}
                        </pre>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div ref={chainEndRef} />
            {chain.length === 1 && (
              <div
                style={{
                  textAlign: "center",
                  padding: 30,
                  color: "#444",
                  fontSize: 13,
                  border: "1px dashed rgba(255,255,255,0.08)",
                  borderRadius: 10,
                  marginTop: 8,
                }}
              >
                Ve a la pestana "MINAR" para agregar bloques
              </div>
            )}
          </div>
        )}

        {/* TAB 1: Mining */}
        {activeTab === 1 && (
          <div>
            <div
              style={{
                background: "rgba(255,255,255,0.02)",
                border: "1px solid rgba(255,255,255,0.06)",
                borderRadius: 10,
                padding: 20,
                marginBottom: 16,
              }}
            >
              <h3 style={{ margin: "0 0 16px", fontSize: 14, color: "#00ff88", display: "flex", alignItems: "center", gap: 8 }}>
                <PickaxeIcon /> Nueva Transaccion
              </h3>

              <div style={{ marginBottom: 12 }}>
                <label style={{ display: "block", fontSize: 11, color: "#555", marginBottom: 4, letterSpacing: 1 }}>DE</label>
                <input
                  value={txFrom}
                  onChange={(e) => setTxFrom(e.target.value)}
                  placeholder="Alice"
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    background: "rgba(0,0,0,0.4)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 6,
                    color: "#e0e0e0",
                    fontSize: 13,
                    fontFamily: "inherit",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div style={{ marginBottom: 12 }}>
                <label style={{ display: "block", fontSize: 11, color: "#555", marginBottom: 4, letterSpacing: 1 }}>PARA</label>
                <input
                  value={txTo}
                  onChange={(e) => setTxTo(e.target.value)}
                  placeholder="Bob"
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    background: "rgba(0,0,0,0.4)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 6,
                    color: "#e0e0e0",
                    fontSize: 13,
                    fontFamily: "inherit",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", fontSize: 11, color: "#555", marginBottom: 4, letterSpacing: 1 }}>CANTIDAD (BTC)</label>
                <input
                  value={txAmount}
                  onChange={(e) => setTxAmount(e.target.value)}
                  placeholder="0.5"
                  type="number"
                  step="0.01"
                  style={{
                    width: "100%",
                    padding: "10px 12px",
                    background: "rgba(0,0,0,0.4)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 6,
                    color: "#e0e0e0",
                    fontSize: 13,
                    fontFamily: "inherit",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div style={{ marginBottom: 16 }}>
                <label style={{ display: "block", fontSize: 11, color: "#555", marginBottom: 6, letterSpacing: 1 }}>
                  DIFICULTAD: {difficulty} ({">"}{"0".repeat(difficulty)}...)
                </label>
                <input
                  type="range"
                  min={1}
                  max={5}
                  value={difficulty}
                  onChange={(e) => setDifficulty(Number(e.target.value))}
                  style={{ width: "100%", accentColor: "#00ff88" }}
                />
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 10, color: "#444" }}>
                  <span>Rapido</span>
                  <span>Lento</span>
                </div>
              </div>

              <button
                onClick={handleMine}
                disabled={mining || !txFrom || !txTo || !txAmount}
                style={{
                  width: "100%",
                  padding: "12px 0",
                  background: mining
                    ? "rgba(255,170,0,0.15)"
                    : !txFrom || !txTo || !txAmount
                    ? "rgba(255,255,255,0.03)"
                    : "linear-gradient(135deg, #00ff88, #00cc66)",
                  border: "none",
                  borderRadius: 8,
                  color: mining ? "#ffaa00" : !txFrom || !txTo || !txAmount ? "#444" : "#000",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: mining || !txFrom || !txTo || !txAmount ? "default" : "pointer",
                  fontFamily: "inherit",
                  letterSpacing: 1,
                  transition: "all 0.2s",
                }}
              >
                {mining ? "MINANDO..." : "MINAR BLOQUE"}
              </button>
            </div>

            {miningProgress && (
              <div
                style={{
                  background: "rgba(0,0,0,0.4)",
                  border: "1px solid rgba(0,255,136,0.15)",
                  borderRadius: 8,
                  padding: 14,
                  fontSize: 12,
                  color: mining ? "#ffaa00" : "#00ff88",
                  fontFamily: "inherit",
                }}
              >
                {mining && (
                  <span
                    style={{
                      display: "inline-block",
                      animation: "spin 1s linear infinite",
                      marginRight: 8,
                    }}
                  >
                    ⛏
                  </span>
                )}
                {miningProgress}
              </div>
            )}

            <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
          </div>
        )}

        {/* TAB 2: Validate */}
        {activeTab === 2 && (
          <div>
            <button
              onClick={validateChain}
              style={{
                width: "100%",
                padding: "14px 0",
                background: "linear-gradient(135deg, #00ccff, #0088cc)",
                border: "none",
                borderRadius: 8,
                color: "#000",
                fontSize: 13,
                fontWeight: 700,
                cursor: "pointer",
                fontFamily: "inherit",
                letterSpacing: 1,
                marginBottom: 16,
              }}
            >
              VALIDAR CADENA COMPLETA
            </button>

            {validation && (
              <div style={{ marginBottom: 20 }}>
                {validation.map((v) => (
                  <div
                    key={v.index}
                    style={{
                      background: v.hashValid && v.linkValid ? "rgba(0,255,136,0.05)" : "rgba(255,68,68,0.08)",
                      border: `1px solid ${v.hashValid && v.linkValid ? "rgba(0,255,136,0.2)" : "rgba(255,68,68,0.3)"}`,
                      borderRadius: 8,
                      padding: 12,
                      marginBottom: 8,
                      fontSize: 12,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                      <ShieldIcon valid={v.hashValid && v.linkValid} />
                      <span style={{ fontWeight: 700 }}>Bloque #{v.index}</span>
                    </div>
                    <div style={{ display: "flex", gap: 16, fontSize: 11 }}>
                      <span style={{ color: v.hashValid ? "#00ff88" : "#ff4444" }}>
                        Hash: {v.hashValid ? "VALIDO" : "INVALIDO"}
                      </span>
                      <span style={{ color: v.linkValid ? "#00ff88" : "#ff4444" }}>
                        Enlace: {v.linkValid ? "VALIDO" : "ROTO"}
                      </span>
                    </div>
                  </div>
                ))}
                <div
                  style={{
                    textAlign: "center",
                    padding: 12,
                    fontSize: 14,
                    fontWeight: 700,
                    color: validation.every((v) => v.hashValid && v.linkValid) ? "#00ff88" : "#ff4444",
                  }}
                >
                  {validation.every((v) => v.hashValid && v.linkValid)
                    ? "CADENA INTEGRA - Todos los bloques son validos"
                    : "CADENA COMPROMETIDA - Se detectaron alteraciones"}
                </div>
              </div>
            )}

            {/* Tamper section */}
            <div
              style={{
                background: "rgba(255,68,68,0.04)",
                border: "1px solid rgba(255,68,68,0.15)",
                borderRadius: 10,
                padding: 16,
              }}
            >
              <h3 style={{ margin: "0 0 12px", fontSize: 13, color: "#ff6666" }}>
                Alterar un Bloque (prueba de inmutabilidad)
              </h3>
              <p style={{ fontSize: 11, color: "#666", margin: "0 0 12px" }}>
                Modifica los datos de un bloque y luego valida la cadena para ver como se detecta la alteracion.
              </p>

              <div style={{ marginBottom: 10 }}>
                <label style={{ display: "block", fontSize: 11, color: "#555", marginBottom: 4 }}>BLOQUE A ALTERAR</label>
                <select
                  value={tamperBlock ?? ""}
                  onChange={(e) => setTamperBlock(e.target.value === "" ? null : Number(e.target.value))}
                  style={{
                    width: "100%",
                    padding: "8px 10px",
                    background: "rgba(0,0,0,0.4)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 6,
                    color: "#e0e0e0",
                    fontSize: 12,
                    fontFamily: "inherit",
                  }}
                >
                  <option value="">Seleccionar...</option>
                  {chain.map((b, i) => (
                    <option key={i} value={i}>
                      Bloque #{i}
                    </option>
                  ))}
                </select>
              </div>

              <div style={{ marginBottom: 12 }}>
                <label style={{ display: "block", fontSize: 11, color: "#555", marginBottom: 4 }}>NUEVOS DATOS</label>
                <input
                  value={tamperData}
                  onChange={(e) => setTamperData(e.target.value)}
                  placeholder="datos falsos..."
                  style={{
                    width: "100%",
                    padding: "8px 10px",
                    background: "rgba(0,0,0,0.4)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    borderRadius: 6,
                    color: "#e0e0e0",
                    fontSize: 12,
                    fontFamily: "inherit",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <button
                onClick={handleTamper}
                disabled={tamperBlock === null || !tamperData}
                style={{
                  width: "100%",
                  padding: "10px 0",
                  background: tamperBlock === null || !tamperData ? "rgba(255,255,255,0.03)" : "rgba(255,68,68,0.2)",
                  border: tamperBlock === null || !tamperData ? "none" : "1px solid rgba(255,68,68,0.3)",
                  borderRadius: 6,
                  color: tamperBlock === null || !tamperData ? "#444" : "#ff6666",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: tamperBlock === null || !tamperData ? "default" : "pointer",
                  fontFamily: "inherit",
                }}
              >
                ALTERAR BLOQUE
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: Learn */}
        {activeTab === 3 && (
          <div>
            {learnContent.map((section, i) => (
              <div
                key={i}
                onClick={() => setLearnSection(learnSection === i ? -1 : i)}
                style={{
                  background: learnSection === i ? "rgba(0,255,136,0.05)" : "rgba(255,255,255,0.02)",
                  border: `1px solid ${learnSection === i ? "rgba(0,255,136,0.2)" : "rgba(255,255,255,0.05)"}`,
                  borderRadius: 10,
                  marginBottom: 8,
                  overflow: "hidden",
                  cursor: "pointer",
                  transition: "all 0.2s",
                }}
              >
                <div
                  style={{
                    padding: "14px 16px",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 6,
                      background: learnSection === i ? "rgba(0,255,136,0.15)" : "rgba(255,255,255,0.04)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 13,
                      fontWeight: 700,
                      color: learnSection === i ? "#00ff88" : "#555",
                      flexShrink: 0,
                    }}
                  >
                    {section.icon}
                  </div>
                  <span style={{ fontSize: 13, fontWeight: 600, color: learnSection === i ? "#00ff88" : "#aaa" }}>
                    {section.title}
                  </span>
                  <span style={{ marginLeft: "auto", color: "#444", fontSize: 16 }}>
                    {learnSection === i ? "−" : "+"}
                  </span>
                </div>

                {learnSection === i && (
                  <div
                    style={{
                      padding: "0 16px 16px",
                      fontSize: 12,
                      lineHeight: 1.7,
                      color: "#999",
                      whiteSpace: "pre-line",
                    }}
                  >
                    {section.body}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
