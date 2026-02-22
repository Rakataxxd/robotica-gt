import React, { useState, useEffect, useCallback, useRef } from "react";

const STATUS = { IDLE: "idle", COMPILING: "compiling", SUCCESS: "success", ERROR: "error" };

function buildKillCode() {
  return [
    "void setup() {",
    "  for (int i = 0; i <= 39; i++) {",
    "    pinMode(i, OUTPUT);",
    "    digitalWrite(i, LOW);",
    "  }",
    "}",
    "void loop() {}",
    ""
  ].join("\n");
}

export default function ActionsPanel({ code }) {
  const [port, setPort] = useState(null);
  const [portWarning, setPortWarning] = useState("");
  const [portLoading, setPortLoading] = useState(false);
  const [status, setStatus] = useState(STATUS.IDLE);
  const [statusMessage, setStatusMessage] = useState("");
  const [progressLog, setProgressLog] = useState("");
  const [killLoading, setKillLoading] = useState(false);
  const logRef = useRef(null);

  useEffect(() => {
    if (logRef.current) logRef.current.scrollTop = logRef.current.scrollHeight;
  }, [progressLog]);

  useEffect(() => {
    if (!window.electronAPI) return;
    const unsub = window.electronAPI.onCompileProgress((data) => {
      setProgressLog((prev) => prev + data.message);
    });
    return () => { if (typeof unsub === "function") unsub(); };
  }, []);

  const detectPort = useCallback(async () => {
    setPortLoading(true); setPortWarning("");
    try {
      const result = await window.electronAPI.detectPort();
      if (result.success) { setPort(result.port); if (result.warning) setPortWarning(result.warning); }
      else { setPort(null); setPortWarning(result.error); }
    } catch (e) { setPort(null); setPortWarning("Error: " + e.message); }
    finally { setPortLoading(false); }
  }, []);

  useEffect(() => { detectPort(); }, []);

  const go = (msg) => { setStatus(STATUS.COMPILING); setProgressLog(""); setStatusMessage(msg); };

  const handleVerify = async () => {
    go("Verificando codigo...");
    try {
      const r = await window.electronAPI.verifyCode(code);
      if (r.success) { setStatus(STATUS.SUCCESS); setStatusMessage(r.message); }
      else { setStatus(STATUS.ERROR); setStatusMessage(r.error); }
    } catch (e) { setStatus(STATUS.ERROR); setStatusMessage("Error: " + e.message); }
  };

  const handleUpload = async () => {
    if (!port) { setStatus(STATUS.ERROR); setStatusMessage("No hay puerto detectado."); return; }
    go("Compilando y subiendo a " + port + "...");
    try {
      const r = await window.electronAPI.uploadCode(code, port);
      if (r.success) { setStatus(STATUS.SUCCESS); setStatusMessage(r.message); }
      else { setStatus(STATUS.ERROR); setStatusMessage(r.error); }
    } catch (e) { setStatus(STATUS.ERROR); setStatusMessage("Error: " + e.message); }
  };

  const handleKill = async () => {
    if (!port) { setStatus(STATUS.ERROR); setStatusMessage("No hay puerto para apagado forzoso."); return; }
    setKillLoading(true);
    go("Enviando apagado forzoso al ESP32...");
    try {
      const r = await window.electronAPI.uploadCode(buildKillCode(), port);
      if (r.success) { setStatus(STATUS.SUCCESS); setStatusMessage("Apagado forzoso exitoso — todos los pines en LOW."); }
      else { setStatus(STATUS.ERROR); setStatusMessage(r.error); }
    } catch (e) { setStatus(STATUS.ERROR); setStatusMessage("Error: " + e.message); }
    finally { setKillLoading(false); }
  };

  const isRunning = status === STATUS.COMPILING;
  const sc = { [STATUS.IDLE]:"hidden",[STATUS.COMPILING]:"compiling",[STATUS.SUCCESS]:"success",[STATUS.ERROR]:"error" }[status];
  const si = { [STATUS.COMPILING]:"⚙️",[STATUS.SUCCESS]:"✅",[STATUS.ERROR]:"❌" }[status] || "";
  const st = { [STATUS.COMPILING]:"Compilando...",[STATUS.SUCCESS]:"Exito",[STATUS.ERROR]:"Error" }[status] || "";

  return (
    <div className="actions-panel">
      <div className="actions-title">Acciones</div>
      <div className="port-detector">
        <span className="port-label">Puerto:</span>
        {portLoading ? <span className="port-unknown">Detectando...</span>
          : port ? <span className="port-value">{port}</span>
          : <span className="port-unknown">No detectado</span>}
        <button className="btn-refresh-port" onClick={detectPort} disabled={portLoading} title="Redetectar">🔄</button>
      </div>
      {portWarning && (
        <div style={{fontSize:"11px",color:"#e65100",background:"#fff3e0",border:"1px solid #ffcc80",borderRadius:"6px",padding:"6px 10px",marginBottom:"10px",lineHeight:1.4}}>
          ⚠️ {portWarning}
        </div>
      )}
      <div className="buttons-row">
        <button className="btn btn-verify" onClick={handleVerify} disabled={isRunning}>
          {isRunning ? <span className="spinner" /> : "✔"} Verificar codigo
        </button>
        <button className="btn btn-upload" onClick={handleUpload} disabled={isRunning}>
          {isRunning ? <span className="spinner" /> : "⬆"} Subir a ESP32
        </button>
      </div>
      <div style={{marginTop:"8px"}}>
        <button className="btn btn-kill" onClick={handleKill} disabled={isRunning || killLoading}
          title="Apaga todos los pines del ESP32">
          {killLoading ? <span className="spinner" /> : "⛔"} Apagado forzoso
        </button>
      </div>
      <div className={"status-panel " + sc}>
        {status === STATUS.COMPILING && <div className="progress-bar-container"><div className="progress-bar-fill" /></div>}
        <div className="status-header">
          {si} {st}
          {status === STATUS.COMPILING && <span style={{marginLeft:"8px",fontWeight:"normal",opacity:0.8}}>{statusMessage}</span>}
        </div>
        <div className="status-body" ref={logRef}>
          {status === STATUS.SUCCESS && <span style={{fontWeight:600,fontSize:"13px"}}>{statusMessage}</span>}
          {status === STATUS.ERROR && (<><strong style={{display:"block",marginBottom:"6px"}}>{statusMessage}</strong>{progressLog && <span style={{opacity:0.8}}>{progressLog}</span>}</>)}
          {status === STATUS.COMPILING && progressLog && <span>{progressLog}</span>}
        </div>
      </div>
    </div>
  );
}
