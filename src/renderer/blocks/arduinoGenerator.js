import Blockly from 'blockly';

// ── Crear generador Arduino (basado en JavaScript como base) ──────────────────
const arduinoGenerator = new Blockly.Generator('Arduino');

// Precedencia de operadores (igual que en C)
arduinoGenerator.ORDER_ATOMIC = 0;
arduinoGenerator.ORDER_NONE = 99;

// ── Función principal de generación ──────────────────────────────────────────
arduinoGenerator.workspaceToCode = function(workspace) {
  if (!workspace) return '';

  // Recolectar todos los pines usados para el setup()
  const usedPins = new Set();
  const allBlocks = workspace.getAllBlocks(false);

  for (const block of allBlocks) {
    if (block.type === 'led_on' || block.type === 'led_off') {
      const pin = block.getFieldValue('PIN');
      usedPins.add(pin);
    }
  }

  // Generar código del loop
  let loopCode = '';
  const topBlocks = workspace.getTopBlocks(true);

  for (const block of topBlocks) {
    if (block.type === 'loop_forever') {
      const innerCode = arduinoGenerator.statementToCode(block, 'DO');
      loopCode += innerCode;
    }
  }

  // Generar código de bloques sueltos (fuera del loop_forever)
  let standaloneCode = '';
  for (const block of topBlocks) {
    if (block.type !== 'loop_forever') {
      const code = arduinoGenerator.blockToCode(block);
      if (typeof code === 'string') {
        standaloneCode += code;
      }
    }
  }

  // Construir setup()
  let setupBody = '';
  // Inicialización del monitor serie (siempre útil para debug)
  setupBody += '  Serial.begin(115200);\n';

  // pinMode para cada pin encontrado
  for (const pin of usedPins) {
    setupBody += `  pinMode(${pin}, OUTPUT);\n`;
  }

  // Código suelto va en setup
  if (standaloneCode.trim()) {
    setupBody += '\n  // Código de inicialización\n';
    setupBody += standaloneCode;
  }

  // Construir código final
  const code = [
    '// Código generado por Robótica GT',
    '// Compatible con ESP32',
    '',
    'void setup() {',
    setupBody || '  // Setup vacío',
    '}',
    '',
    'void loop() {',
    loopCode || '  // Arrastrá bloques al bloque "Repetir por siempre"',
    '}',
    ''
  ].join('\n');

  return code;
};

// ── Generadores de bloques individuales ──────────────────────────────────────

arduinoGenerator['led_on'] = function(block) {
  const pin = block.getFieldValue('PIN');
  return `  digitalWrite(${pin}, HIGH);\n`;
};

arduinoGenerator['led_off'] = function(block) {
  const pin = block.getFieldValue('PIN');
  return `  digitalWrite(${pin}, LOW);\n`;
};

arduinoGenerator['wait_ms'] = function(block) {
  const ms = block.getFieldValue('MS');
  return `  delay(${ms});\n`;
};

arduinoGenerator['loop_forever'] = function(block) {
  // Este bloque es manejado en workspaceToCode directamente
  return '';
};

// ── Sobreescribir statementToCode para nuestro generador ─────────────────────
arduinoGenerator.statementToCode = function(block, name) {
  const targetBlock = block.getInputTargetBlock(name);
  return this.blockToCodeChain(targetBlock);
};

arduinoGenerator.blockToCodeChain = function(block) {
  if (!block || block.disabled) return '';
  let code = '';
  let current = block;
  while (current) {
    if (!current.disabled) {
      const generatorFn = this[current.type];
      if (generatorFn) {
        const result = generatorFn.call(this, current);
        if (typeof result === 'string') {
          code += result;
        } else if (Array.isArray(result)) {
          code += result[0];
        }
      }
    }
    current = current.getNextBlock ? current.getNextBlock() : null;
  }
  return code;
};

arduinoGenerator.blockToCode = function(block) {
  if (!block || block.disabled) return '';
  const generatorFn = this[block.type];
  if (!generatorFn) return '';
  return generatorFn.call(this, block) || '';
};

export default arduinoGenerator;
