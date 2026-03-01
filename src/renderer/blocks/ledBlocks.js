import Blockly from 'blockly';
import arduinoGenerator from './arduinoGenerator';

// ── Colores ───────────────────────────────────────────────────────────────────
const LED_COLOR    = '#f57c00';
const TIME_COLOR   = '#0288d1';
const LOOP_COLOR   = '#7b1fa2';
const BUZZER_COLOR = '#f9a825';
const RELAY_COLOR  = '#6a1b9a';
const SERVO_COLOR  = '#00897b';
const MOTOR_COLOR  = '#2e7d32';

// ── LED ───────────────────────────────────────────────────────────────────────
Blockly.Blocks['led_on'] = {
  init() {
    this.appendDummyInput()
      .appendField('💡 Encender LED en pin')
      .appendField(new Blockly.FieldNumber(2, 0, 39, 1), 'PIN');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(LED_COLOR);
    this.setTooltip('Enciende el LED conectado al pin especificado.');
  }
};

Blockly.Blocks['led_off'] = {
  init() {
    this.appendDummyInput()
      .appendField('⬛ Apagar LED en pin')
      .appendField(new Blockly.FieldNumber(2, 0, 39, 1), 'PIN');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(LED_COLOR);
    this.setTooltip('Apaga el LED conectado al pin especificado.');
  }
};

Blockly.Blocks['led_pwm'] = {
  init() {
    this.appendValueInput('BRILLO')
      .setCheck('Number')
      .appendField('💡 LED pin')
      .appendField(new Blockly.FieldNumber(9, 0, 39, 1), 'PIN')
      .appendField('brillo (0-255)');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(LED_COLOR);
    this.setTooltip('Controla el brillo del LED (0=apagado, 255=máximo). Usar pines PWM: 3,5,6,9,10,11.');
  }
};

Blockly.Blocks['led_blink'] = {
  init() {
    this.appendDummyInput()
      .appendField('🔦 Parpadear LED pin')
      .appendField(new Blockly.FieldNumber(2, 0, 39, 1), 'PIN')
      .appendField('cada')
      .appendField(new Blockly.FieldNumber(500, 10, 60000, 1), 'MS')
      .appendField('ms');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(LED_COLOR);
    this.setTooltip('Enciende y apaga el LED con el intervalo dado.');
  }
};

// ── Tiempo ────────────────────────────────────────────────────────────────────
Blockly.Blocks['wait_ms'] = {
  init() {
    this.appendDummyInput()
      .appendField('⏱ Esperar')
      .appendField(new Blockly.FieldNumber(1000, 1, 60000, 1), 'MS')
      .appendField('milisegundos');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(TIME_COLOR);
    this.setTooltip('Espera la cantidad de milisegundos indicada (1000ms = 1 segundo).');
  }
};

// ── Control ───────────────────────────────────────────────────────────────────
Blockly.Blocks['loop_forever'] = {
  init() {
    this.appendDummyInput()
      .appendField('🔁 Repetir por siempre');
    this.appendStatementInput('DO')
      .setCheck(null)
      .appendField('hacer');
    this.setPreviousStatement(false, null);
    this.setNextStatement(false, null);
    this.setColour(LOOP_COLOR);
    this.setTooltip('Repite los bloques internos indefinidamente.');
  }
};

// ── Buzzer ────────────────────────────────────────────────────────────────────
Blockly.Blocks['buzzer_tone'] = {
  init() {
    this.appendDummyInput()
      .appendField('🔔 Buzzer pin')
      .appendField(new Blockly.FieldNumber(8, 0, 39, 1), 'PIN')
      .appendField('frecuencia')
      .appendField(new Blockly.FieldNumber(1000, 20, 20000, 1), 'FREQ')
      .appendField('Hz durante')
      .appendField(new Blockly.FieldNumber(500, 1, 60000, 1), 'MS')
      .appendField('ms');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(BUZZER_COLOR);
    this.setTooltip('Emite un tono. Do=262, Re=294, Mi=330, Fa=349, Sol=392, La=440, Si=494 Hz.');
  }
};

Blockly.Blocks['buzzer_note'] = {
  init() {
    this.appendDummyInput()
      .appendField('🎵 Nota musical')
      .appendField(new Blockly.FieldDropdown([
        ['Do (262 Hz)', '262'],  ['Re (294 Hz)', '294'],
        ['Mi (330 Hz)', '330'],  ['Fa (349 Hz)', '349'],
        ['Sol (392 Hz)', '392'], ['La (440 Hz)', '440'],
        ['Si (494 Hz)', '494'],  ['Do agudo (523 Hz)', '523'],
      ]), 'NOTA')
      .appendField('en pin')
      .appendField(new Blockly.FieldNumber(8, 0, 39, 1), 'PIN')
      .appendField('por')
      .appendField(new Blockly.FieldNumber(300, 1, 5000, 1), 'MS')
      .appendField('ms');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(BUZZER_COLOR);
    this.setTooltip('Toca una nota musical en el buzzer.');
  }
};

Blockly.Blocks['buzzer_off'] = {
  init() {
    this.appendDummyInput()
      .appendField('🔕 Silenciar buzzer pin')
      .appendField(new Blockly.FieldNumber(8, 0, 39, 1), 'PIN');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(BUZZER_COLOR);
    this.setTooltip('Detiene el sonido del buzzer.');
  }
};

// ── Relay ─────────────────────────────────────────────────────────────────────
Blockly.Blocks['relay_on'] = {
  init() {
    this.appendDummyInput()
      .appendField('⚡ Activar relay pin')
      .appendField(new Blockly.FieldNumber(7, 0, 39, 1), 'PIN');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(RELAY_COLOR);
    this.setTooltip('Cierra el relay (activa el dispositivo conectado).');
  }
};

Blockly.Blocks['relay_off'] = {
  init() {
    this.appendDummyInput()
      .appendField('🔌 Desactivar relay pin')
      .appendField(new Blockly.FieldNumber(7, 0, 39, 1), 'PIN');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(RELAY_COLOR);
    this.setTooltip('Abre el relay (desactiva el dispositivo conectado).');
  }
};

Blockly.Blocks['relay_timed'] = {
  init() {
    this.appendDummyInput()
      .appendField('⚡ Relay pin')
      .appendField(new Blockly.FieldNumber(7, 0, 39, 1), 'PIN')
      .appendField('ON por')
      .appendField(new Blockly.FieldNumber(1000, 100, 60000, 1), 'MS')
      .appendField('ms');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(RELAY_COLOR);
    this.setTooltip('Activa el relay por el tiempo indicado y luego lo desactiva.');
  }
};

// ── Servo ─────────────────────────────────────────────────────────────────────
Blockly.Blocks['servo_write'] = {
  init() {
    this.appendDummyInput()
      .appendField('🦾 Servo pin')
      .appendField(new Blockly.FieldNumber(9, 0, 39, 1), 'PIN')
      .appendField('mover a')
      .appendField(new Blockly.FieldNumber(90, 0, 180, 1), 'ANGULO')
      .appendField('°');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(SERVO_COLOR);
    this.setTooltip('Mueve el servomotor al ángulo indicado (0° a 180°).');
  }
};

Blockly.Blocks['servo_sweep'] = {
  init() {
    this.appendDummyInput()
      .appendField('🔄 Servo pin')
      .appendField(new Blockly.FieldNumber(9, 0, 39, 1), 'PIN')
      .appendField('barrido')
      .appendField(new Blockly.FieldNumber(0, 0, 180, 1), 'MIN')
      .appendField('° a')
      .appendField(new Blockly.FieldNumber(180, 0, 180, 1), 'MAX')
      .appendField('° paso')
      .appendField(new Blockly.FieldNumber(15, 1, 90, 1), 'PASO')
      .appendField('° pausa')
      .appendField(new Blockly.FieldNumber(15, 1, 1000, 1), 'DELAY')
      .appendField('ms');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(SERVO_COLOR);
    this.setTooltip('Hace un barrido de ida y vuelta con el servo.');
  }
};

// ── Motor DC ──────────────────────────────────────────────────────────────────
Blockly.Blocks['motor_dc_speed'] = {
  init() {
    this.appendDummyInput()
      .appendField('⚙ Motor DC pin')
      .appendField(new Blockly.FieldNumber(5, 0, 39, 1), 'PIN')
      .appendField('velocidad (0-255)')
      .appendField(new Blockly.FieldNumber(200, 0, 255, 1), 'VEL');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(MOTOR_COLOR);
    this.setTooltip('Controla la velocidad del motor DC por PWM (0=parado, 255=máxima). Usar pin PWM.');
  }
};

Blockly.Blocks['motor_dc_stop'] = {
  init() {
    this.appendDummyInput()
      .appendField('🛑 Detener motor DC pin')
      .appendField(new Blockly.FieldNumber(5, 0, 39, 1), 'PIN');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(MOTOR_COLOR);
    this.setTooltip('Detiene el motor DC poniendo la velocidad a 0.');
  }
};

// ── Generadores ───────────────────────────────────────────────────────────────

arduinoGenerator['led_on'] = function(block) {
  const pin = block.getFieldValue('PIN');
  arduinoGenerator.addSetup('pin_' + pin, `  pinMode(${pin}, OUTPUT);`);
  return `  digitalWrite(${pin}, HIGH);\n`;
};

arduinoGenerator['led_off'] = function(block) {
  const pin = block.getFieldValue('PIN');
  arduinoGenerator.addSetup('pin_' + pin, `  pinMode(${pin}, OUTPUT);`);
  return `  digitalWrite(${pin}, LOW);\n`;
};

arduinoGenerator['led_pwm'] = function(block) {
  const pin    = block.getFieldValue('PIN');
  const brillo = arduinoGenerator.valueToCode(block, 'BRILLO', arduinoGenerator.ORDER_NONE) || '255';
  arduinoGenerator.addSetup('pin_' + pin, `  pinMode(${pin}, OUTPUT);`);
  return `  analogWrite(${pin}, ${brillo});\n`;
};

arduinoGenerator['led_blink'] = function(block) {
  const pin = block.getFieldValue('PIN');
  const ms  = block.getFieldValue('MS');
  arduinoGenerator.addSetup('pin_' + pin, `  pinMode(${pin}, OUTPUT);`);
  return `  digitalWrite(${pin}, HIGH);\n  delay(${ms});\n  digitalWrite(${pin}, LOW);\n  delay(${ms});\n`;
};

arduinoGenerator['wait_ms'] = function(block) {
  const ms = block.getFieldValue('MS');
  return `  delay(${ms});\n`;
};

arduinoGenerator['loop_forever'] = function(block) {
  return '';
};

arduinoGenerator['buzzer_tone'] = function(block) {
  const pin  = block.getFieldValue('PIN');
  const freq = block.getFieldValue('FREQ');
  const ms   = block.getFieldValue('MS');
  arduinoGenerator.addSetup('pin_buz_' + pin, `  pinMode(${pin}, OUTPUT);`);
  return `  tone(${pin}, ${freq}, ${ms});\n  delay(${ms});\n`;
};

arduinoGenerator['buzzer_note'] = function(block) {
  const pin  = block.getFieldValue('PIN');
  const nota = block.getFieldValue('NOTA');
  const ms   = block.getFieldValue('MS');
  arduinoGenerator.addSetup('pin_buz_' + pin, `  pinMode(${pin}, OUTPUT);`);
  return `  tone(${pin}, ${nota}, ${ms});\n  delay(${ms});\n`;
};

arduinoGenerator['buzzer_off'] = function(block) {
  const pin = block.getFieldValue('PIN');
  return `  noTone(${pin});\n`;
};

arduinoGenerator['relay_on'] = function(block) {
  const pin = block.getFieldValue('PIN');
  arduinoGenerator.addSetup('pin_rel_' + pin, `  pinMode(${pin}, OUTPUT);`);
  return `  digitalWrite(${pin}, HIGH);\n`;
};

arduinoGenerator['relay_off'] = function(block) {
  const pin = block.getFieldValue('PIN');
  arduinoGenerator.addSetup('pin_rel_' + pin, `  pinMode(${pin}, OUTPUT);`);
  return `  digitalWrite(${pin}, LOW);\n`;
};

arduinoGenerator['relay_timed'] = function(block) {
  const pin = block.getFieldValue('PIN');
  const ms  = block.getFieldValue('MS');
  arduinoGenerator.addSetup('pin_rel_' + pin, `  pinMode(${pin}, OUTPUT);`);
  return `  digitalWrite(${pin}, HIGH);\n  delay(${ms});\n  digitalWrite(${pin}, LOW);\n`;
};

arduinoGenerator['servo_write'] = function(block) {
  const pin    = block.getFieldValue('PIN');
  const angulo = block.getFieldValue('ANGULO');
  arduinoGenerator.addInclude('servo', '#include <Servo.h>');
  arduinoGenerator.addGlobal('servo_' + pin, `Servo servo_${pin};`);
  arduinoGenerator.addSetup('servo_' + pin, `  servo_${pin}.attach(${pin});`);
  return `  servo_${pin}.write(${angulo});\n  delay(15);\n`;
};

arduinoGenerator['servo_sweep'] = function(block) {
  const pin   = block.getFieldValue('PIN');
  const min   = block.getFieldValue('MIN');
  const max   = block.getFieldValue('MAX');
  const paso  = block.getFieldValue('PASO');
  const delay = block.getFieldValue('DELAY');
  arduinoGenerator.addInclude('servo', '#include <Servo.h>');
  arduinoGenerator.addGlobal('servo_' + pin, `Servo servo_${pin};`);
  arduinoGenerator.addSetup('servo_' + pin, `  servo_${pin}.attach(${pin});`);
  return (
    `  for (int _a_${pin} = ${min}; _a_${pin} <= ${max}; _a_${pin} += ${paso}) { servo_${pin}.write(_a_${pin}); delay(${delay}); }\n` +
    `  for (int _a_${pin} = ${max}; _a_${pin} >= ${min}; _a_${pin} -= ${paso}) { servo_${pin}.write(_a_${pin}); delay(${delay}); }\n`
  );
};

arduinoGenerator['motor_dc_speed'] = function(block) {
  const pin = block.getFieldValue('PIN');
  const vel = block.getFieldValue('VEL');
  arduinoGenerator.addSetup('pin_mot_' + pin, `  pinMode(${pin}, OUTPUT);`);
  return `  analogWrite(${pin}, ${vel});\n`;
};

arduinoGenerator['motor_dc_stop'] = function(block) {
  const pin = block.getFieldValue('PIN');
  arduinoGenerator.addSetup('pin_mot_' + pin, `  pinMode(${pin}, OUTPUT);`);
  return `  analogWrite(${pin}, 0);\n`;
};

// ── Categorías para el toolbox ────────────────────────────────────────────────

export const LED_CATEGORY = {
  kind: 'category', name: '💡 LED', colour: LED_COLOR,
  contents: [
    { kind: 'block', type: 'led_on' },
    { kind: 'block', type: 'led_off' },
    { kind: 'block', type: 'led_blink' },
    { kind: 'block', type: 'led_pwm' },
  ]
};

export const BUZZER_CATEGORY = {
  kind: 'category', name: '🔔 Buzzer', colour: BUZZER_COLOR,
  contents: [
    { kind: 'block', type: 'buzzer_tone' },
    { kind: 'block', type: 'buzzer_note' },
    { kind: 'block', type: 'buzzer_off' },
  ]
};

export const RELAY_CATEGORY = {
  kind: 'category', name: '⚡ Relay', colour: RELAY_COLOR,
  contents: [
    { kind: 'block', type: 'relay_on' },
    { kind: 'block', type: 'relay_off' },
    { kind: 'block', type: 'relay_timed' },
  ]
};

export const SERVO_MOTOR_CATEGORY = {
  kind: 'category', name: '🦾 Servo / Motor', colour: SERVO_COLOR,
  contents: [
    { kind: 'block', type: 'servo_write' },
    { kind: 'block', type: 'servo_sweep' },
    { kind: 'block', type: 'motor_dc_speed' },
    { kind: 'block', type: 'motor_dc_stop' },
  ]
};

export const TIME_CATEGORY = {
  kind: 'category', name: '⏱ Tiempo', colour: TIME_COLOR,
  contents: [
    { kind: 'block', type: 'wait_ms' },
  ]
};

export const LOOP_CATEGORY = {
  kind: 'category', name: '🔁 Control', colour: LOOP_COLOR,
  contents: [
    { kind: 'block', type: 'loop_forever' },
  ]
};

// Mantener export legacy para que BlocklyEditor.jsx no falle todavía
export const LED_TOOLBOX = {
  kind: 'categoryToolbox',
  contents: [
    LED_CATEGORY,
    BUZZER_CATEGORY,
    RELAY_CATEGORY,
    SERVO_MOTOR_CATEGORY,
    TIME_CATEGORY,
    LOOP_CATEGORY,
  ]
};
