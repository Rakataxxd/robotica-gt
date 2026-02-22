import React, { useState, useCallback } from 'react';
import BlocklyEditor from './components/BlocklyEditor';
import CodePanel from './components/CodePanel';
import ActionsPanel from './components/ActionsPanel';

const INITIAL_CODE = `// Código generado por Robótica GT
// Compatible con ESP32

void setup() {
  Serial.begin(115200);
  // Arrastrá bloques al workspace para generar código
}

void loop() {
  // Arrastrá bloques al bloque "Repetir por siempre"
}
`;

export default function App() {
  const [code, setCode] = useState(INITIAL_CODE);

  const handleCodeChange = useCallback((newCode) => {
    setCode(newCode);
  }, []);

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <span className="logo">🤖</span>
        <h1>Robótica GT — Editor ESP32</h1>
        <span className="header-subtitle">Editor de bloques visual para Arduino / ESP32</span>
      </header>

      {/* Contenido principal */}
      <div className="main-content">
        {/* Panel Blockly (izquierda) */}
        <div className="blockly-panel">
          <div className="blockly-panel-header">
            🧩 Editor de bloques
          </div>
          <div className="blockly-wrapper">
            <BlocklyEditor onCodeChange={handleCodeChange} />
          </div>
        </div>

        {/* Panel derecho */}
        <div className="right-panel">
          {/* Código generado */}
          <CodePanel code={code} />

          {/* Botones de acción */}
          <ActionsPanel code={code} />
        </div>
      </div>
    </div>
  );
}
