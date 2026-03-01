import Blockly from 'blockly';

const arduinoGenerator = new Blockly.Generator('Arduino');

// Precedencia de operadores (igual que C)
arduinoGenerator.ORDER_ATOMIC        = 0;
arduinoGenerator.ORDER_UNARY_POSTFIX = 1;
arduinoGenerator.ORDER_UNARY_PREFIX  = 2;
arduinoGenerator.ORDER_MULTIPLICATIVE = 3;
arduinoGenerator.ORDER_ADDITIVE      = 4;
arduinoGenerator.ORDER_RELATIONAL    = 6;
arduinoGenerator.ORDER_EQUALITY      = 7;
arduinoGenerator.ORDER_LOGICAL_AND   = 11;
arduinoGenerator.ORDER_LOGICAL_OR    = 12;
arduinoGenerator.ORDER_NONE          = 99;

// ── Estado global del generador (se resetea en cada workspaceToCode) ──────────
arduinoGenerator.includes_  = new Set();
arduinoGenerator.globals_   = new Map();
arduinoGenerator.setupCode_ = new Map();

arduinoGenerator.addInclude = function(key, line) {
  this.includes_.add(line);
};
arduinoGenerator.addGlobal = function(key, line) {
  if (!this.globals_.has(key)) this.globals_.set(key, line);
};
arduinoGenerator.addSetup = function(key, line) {
  if (!this.setupCode_.has(key)) this.setupCode_.set(key, line);
};

// ── Función principal ─────────────────────────────────────────────────────────
arduinoGenerator.workspaceToCode = function(workspace) {
  if (!workspace) return '';

  // Resetear estado
  this.includes_  = new Set();
  this.globals_   = new Map();
  this.setupCode_ = new Map();

  // Serial siempre presente
  this.addSetup('serial', '  Serial.begin(115200);');

  // Generar código del loop (bloques dentro de loop_forever)
  let loopCode = '';
  const topBlocks = workspace.getTopBlocks(true);
  for (const block of topBlocks) {
    if (block.type === 'loop_forever') {
      loopCode += this.statementToCode(block, 'DO');
    }
  }

  // Generar código suelto (va en setup)
  let extraSetup = '';
  for (const block of topBlocks) {
    if (block.type !== 'loop_forever') {
      const code = this.blockToCode(block);
      if (typeof code === 'string') extraSetup += code;
    }
  }

  // Ensamblar includes
  const includesStr = [...this.includes_].join('\n');

  // Ensamblar globals
  const globalsStr = [...this.globals_.values()].join('\n');

  // Ensamblar setup
  const setupLines = [...this.setupCode_.values()];
  if (extraSetup.trim()) setupLines.push('\n  // Inicialización', extraSetup.trimEnd());
  const setupBody = setupLines.length ? setupLines.join('\n') : '  // Sin inicialización';

  // Código final
  const parts = ['// Código generado por Robótica GT'];
  if (includesStr) parts.push(includesStr);
  parts.push('');
  if (globalsStr) { parts.push(globalsStr); parts.push(''); }
  parts.push('void setup() {', setupBody, '}', '', 'void loop() {');
  parts.push(loopCode || '  // Arrastrá bloques al bloque "Repetir por siempre"');
  parts.push('}', '');
  return parts.join('\n');
};

// ── Helpers de recorrido de bloques ──────────────────────────────────────────
arduinoGenerator.statementToCode = function(block, name) {
  const target = block.getInputTargetBlock(name);
  return this.blockToCodeChain(target);
};

arduinoGenerator.blockToCodeChain = function(block) {
  if (!block || block.disabled) return '';
  let code = '';
  let cur = block;
  while (cur) {
    if (!cur.disabled) {
      const fn = this[cur.type];
      if (fn) {
        const r = fn.call(this, cur);
        if (typeof r === 'string') code += r;
        else if (Array.isArray(r)) code += r[0];
      } else {
        console.warn(`[RobóticaGT] Sin generador para bloque: ${cur.type}`);
      }
    }
    cur = cur.getNextBlock ? cur.getNextBlock() : null;
  }
  return code;
};

arduinoGenerator.blockToCode = function(block) {
  if (!block || block.disabled) return '';
  const fn = this[block.type];
  if (!fn) return '';
  return fn.call(this, block) || '';
};

arduinoGenerator.valueToCode = function(block, name, order) {
  const target = block.getInputTargetBlock(name);
  if (!target) return '0';
  const fn = this[target.type];
  if (!fn) {
    console.warn(`[RobóticaGT] Sin generador para value block: ${target.type}`);
    return '0';
  }
  const result = fn.call(this, target);
  if (Array.isArray(result)) return result[0];
  if (typeof result === 'string') return result.trim().replace(/;$/, '');
  return '0';
};

// ── Generadores de los bloques existentes (led_on, led_off, wait_ms, loop_forever) ──

arduinoGenerator['led_on'] = function(block) {
  const pin = block.getFieldValue('PIN');
  this.addSetup('pin_' + pin, `  pinMode(${pin}, OUTPUT);`);
  return `  digitalWrite(${pin}, HIGH);\n`;
};

arduinoGenerator['led_off'] = function(block) {
  const pin = block.getFieldValue('PIN');
  this.addSetup('pin_' + pin, `  pinMode(${pin}, OUTPUT);`);
  return `  digitalWrite(${pin}, LOW);\n`;
};

arduinoGenerator['wait_ms'] = function(block) {
  const ms = block.getFieldValue('MS');
  return `  delay(${ms});\n`;
};

arduinoGenerator['loop_forever'] = function(block) {
  return '';
};

export default arduinoGenerator;
