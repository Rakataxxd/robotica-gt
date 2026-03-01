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

// ── Built-in Blockly blocks → Arduino ─────────────────────────────────────────

arduinoGenerator['math_number'] = function(block) {
  const num = parseFloat(block.getFieldValue('NUM'));
  return [String(num), arduinoGenerator.ORDER_ATOMIC];
};

arduinoGenerator['text'] = function(block) {
  const text = block.getFieldValue('TEXT').replace(/\\/g,'\\\\').replace(/"/g,'\\"');
  return [`"${text}"`, arduinoGenerator.ORDER_ATOMIC];
};

arduinoGenerator['text_join'] = function(block) {
  const n = block.itemCount_ || 0;
  if (n === 0) return ['""', arduinoGenerator.ORDER_ATOMIC];
  const parts = [];
  for (let i = 0; i < n; i++) {
    parts.push(`String(${arduinoGenerator.valueToCode(block, 'ADD' + i, arduinoGenerator.ORDER_NONE) || '""'})`);
  }
  return [parts.join(' + '), arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['text_length'] = function(block) {
  const val = arduinoGenerator.valueToCode(block, 'VALUE', arduinoGenerator.ORDER_NONE) || '""';
  return [`String(${val}).length()`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['text_print'] = function(block) {
  const val = arduinoGenerator.valueToCode(block, 'TEXT', arduinoGenerator.ORDER_NONE) || '""';
  return `  Serial.println(${val});\n`;
};

arduinoGenerator['logic_boolean'] = function(block) {
  return [block.getFieldValue('BOOL') === 'TRUE' ? 'true' : 'false', arduinoGenerator.ORDER_ATOMIC];
};

arduinoGenerator['logic_negate'] = function(block) {
  const val = arduinoGenerator.valueToCode(block, 'BOOL', arduinoGenerator.ORDER_NONE) || 'false';
  return [`(!${val})`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['logic_compare'] = function(block) {
  const OPS = { EQ:'==', NEQ:'!=', LT:'<', LTE:'<=', GT:'>', GTE:'>=' };
  const op = OPS[block.getFieldValue('OP')] || '==';
  const a  = arduinoGenerator.valueToCode(block, 'A', arduinoGenerator.ORDER_NONE) || '0';
  const b  = arduinoGenerator.valueToCode(block, 'B', arduinoGenerator.ORDER_NONE) || '0';
  return [`(${a} ${op} ${b})`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['logic_operation'] = function(block) {
  const op = block.getFieldValue('OP') === 'AND' ? '&&' : '||';
  const a  = arduinoGenerator.valueToCode(block, 'A', arduinoGenerator.ORDER_NONE) || 'false';
  const b  = arduinoGenerator.valueToCode(block, 'B', arduinoGenerator.ORDER_NONE) || 'false';
  return [`(${a} ${op} ${b})`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['math_arithmetic'] = function(block) {
  const OPS = { ADD:'+', MINUS:'-', MULTIPLY:'*', DIVIDE:'/', POWER:null };
  const op  = OPS[block.getFieldValue('OP')];
  const a   = arduinoGenerator.valueToCode(block, 'A', arduinoGenerator.ORDER_NONE) || '0';
  const b   = arduinoGenerator.valueToCode(block, 'B', arduinoGenerator.ORDER_NONE) || '0';
  if (op === null) return [`pow(${a}, ${b})`, arduinoGenerator.ORDER_NONE];
  return [`(${a} ${op} ${b})`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['math_single'] = function(block) {
  const op  = block.getFieldValue('OP');
  const num = arduinoGenerator.valueToCode(block, 'NUM', arduinoGenerator.ORDER_NONE) || '0';
  const MAP = { ROOT:'sqrt', ABS:'abs', NEG:null, LN:'log', LOG10:'log10', EXP:'exp', POW10:null };
  if (op === 'NEG')   return [`(-${num})`, arduinoGenerator.ORDER_NONE];
  if (op === 'POW10') return [`pow(10, ${num})`, arduinoGenerator.ORDER_NONE];
  return [`${MAP[op] || 'abs'}(${num})`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['math_constrain'] = function(block) {
  const val = arduinoGenerator.valueToCode(block, 'VALUE', arduinoGenerator.ORDER_NONE) || '0';
  const lo  = arduinoGenerator.valueToCode(block, 'LOW',   arduinoGenerator.ORDER_NONE) || '0';
  const hi  = arduinoGenerator.valueToCode(block, 'HIGH',  arduinoGenerator.ORDER_NONE) || '100';
  return [`constrain(${val}, ${lo}, ${hi})`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['math_random_int'] = function(block) {
  const from = arduinoGenerator.valueToCode(block, 'FROM', arduinoGenerator.ORDER_NONE) || '0';
  const to   = arduinoGenerator.valueToCode(block, 'TO',   arduinoGenerator.ORDER_NONE) || '100';
  return [`random(${from}, (${to}) + 1)`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['controls_if'] = function(block) {
  let code = '';
  let n = 0;
  while (block.getInput('IF' + n)) {
    const cond = arduinoGenerator.valueToCode(block, 'IF' + n, arduinoGenerator.ORDER_NONE) || 'false';
    const body = arduinoGenerator.statementToCode(block, 'DO' + n);
    code += (n === 0 ? `  if (${cond}) {\n` : `  } else if (${cond}) {\n`) + body;
    n++;
  }
  if (block.getInput('ELSE')) {
    code += '  } else {\n' + arduinoGenerator.statementToCode(block, 'ELSE');
  }
  code += '  }\n';
  return code;
};

arduinoGenerator['controls_ifelse'] = arduinoGenerator['controls_if'];

arduinoGenerator['controls_repeat_ext'] = function(block) {
  const times = arduinoGenerator.valueToCode(block, 'TIMES', arduinoGenerator.ORDER_NONE) || '10';
  const body  = arduinoGenerator.statementToCode(block, 'DO');
  return `  for (int _i = 0; _i < ${times}; _i++) {\n${body}  }\n`;
};

arduinoGenerator['controls_whileUntil'] = function(block) {
  const mode  = block.getFieldValue('MODE');
  const cond  = arduinoGenerator.valueToCode(block, 'BOOL', arduinoGenerator.ORDER_NONE) || 'false';
  const body  = arduinoGenerator.statementToCode(block, 'DO');
  const check = mode === 'UNTIL' ? `!(${cond})` : cond;
  return `  while (${check}) {\n${body}  }\n`;
};

arduinoGenerator['controls_for'] = function(block) {
  const varName = block.getFieldValue('VAR');
  const from    = arduinoGenerator.valueToCode(block, 'FROM', arduinoGenerator.ORDER_NONE) || '1';
  const to      = arduinoGenerator.valueToCode(block, 'TO',   arduinoGenerator.ORDER_NONE) || '10';
  const by      = arduinoGenerator.valueToCode(block, 'BY',   arduinoGenerator.ORDER_NONE) || '1';
  const body    = arduinoGenerator.statementToCode(block, 'DO');
  return `  for (int ${varName} = ${from}; ${varName} <= ${to}; ${varName} += ${by}) {\n${body}  }\n`;
};

arduinoGenerator['variables_get'] = function(block) {
  const varName = block.getFieldValue('VAR');
  return [varName, arduinoGenerator.ORDER_ATOMIC];
};

arduinoGenerator['variables_set'] = function(block) {
  const varName = block.getFieldValue('VAR');
  const val     = arduinoGenerator.valueToCode(block, 'VALUE', arduinoGenerator.ORDER_NONE) || '0';
  arduinoGenerator.addGlobal('var_' + varName, `int ${varName} = 0;`);
  return `  ${varName} = ${val};\n`;
};

export default arduinoGenerator;
