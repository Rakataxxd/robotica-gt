import Blockly from 'blockly';
import arduinoGenerator from './arduinoGenerator';

const SENSOR_COLOR  = '#00838f';
const ANALOG_COLOR  = '#558b2f';
const DIGITAL_COLOR = '#1565c0';

// ── DHT11 ──────────────────────────────────────────────────────────────────────
Blockly.Blocks['dht_temp'] = {
  init() {
    this.appendDummyInput()
      .appendField('🌡 Temperatura (°C) DHT11 pin')
      .appendField(new Blockly.FieldNumber(2, 0, 39, 1), 'PIN');
    this.setOutput(true, 'Number');
    this.setColour(SENSOR_COLOR);
    this.setTooltip('Lee la temperatura en grados Celsius del sensor DHT11.');
  }
};

Blockly.Blocks['dht_humidity'] = {
  init() {
    this.appendDummyInput()
      .appendField('💧 Humedad (%) DHT11 pin')
      .appendField(new Blockly.FieldNumber(2, 0, 39, 1), 'PIN');
    this.setOutput(true, 'Number');
    this.setColour(SENSOR_COLOR);
    this.setTooltip('Lee el porcentaje de humedad del sensor DHT11.');
  }
};

// ── HC-SR04 ───────────────────────────────────────────────────────────────────
Blockly.Blocks['ultrasonic_cm'] = {
  init() {
    this.appendDummyInput()
      .appendField('📡 Distancia (cm) HC-SR04  TRIG')
      .appendField(new Blockly.FieldNumber(9, 0, 39, 1), 'TRIG')
      .appendField('ECHO')
      .appendField(new Blockly.FieldNumber(10, 0, 39, 1), 'ECHO');
    this.setOutput(true, 'Number');
    this.setColour(SENSOR_COLOR);
    this.setTooltip('Mide la distancia en cm con el sensor ultrasónico HC-SR04.');
  }
};

Blockly.Blocks['ultrasonic_near'] = {
  init() {
    this.appendDummyInput()
      .appendField('📡 ¿Objeto más cerca de')
      .appendField(new Blockly.FieldNumber(20, 1, 400, 1), 'CM')
      .appendField('cm? TRIG')
      .appendField(new Blockly.FieldNumber(9, 0, 39, 1), 'TRIG')
      .appendField('ECHO')
      .appendField(new Blockly.FieldNumber(10, 0, 39, 1), 'ECHO');
    this.setOutput(true, 'Boolean');
    this.setColour(SENSOR_COLOR);
    this.setTooltip('Devuelve verdadero si hay un objeto más cerca que la distancia indicada.');
  }
};

// ── LDR ───────────────────────────────────────────────────────────────────────
Blockly.Blocks['ldr_value'] = {
  init() {
    this.appendDummyInput()
      .appendField('☀ Nivel de luz (0-1023) pin')
      .appendField(new Blockly.FieldNumber(34, 0, 39, 1), 'PIN');
    this.setOutput(true, 'Number');
    this.setColour(ANALOG_COLOR);
    this.setTooltip('Lee el nivel de luz de la fotoresistencia. 0=oscuro, 1023=brillante.');
  }
};

Blockly.Blocks['ldr_dark'] = {
  init() {
    this.appendDummyInput()
      .appendField('🌙 ¿Está oscuro? pin')
      .appendField(new Blockly.FieldNumber(34, 0, 39, 1), 'PIN')
      .appendField('umbral')
      .appendField(new Blockly.FieldNumber(300, 0, 1023, 1), 'UMBRAL');
    this.setOutput(true, 'Boolean');
    this.setColour(ANALOG_COLOR);
    this.setTooltip('Devuelve verdadero si el nivel de luz está por debajo del umbral.');
  }
};

// ── PIR ───────────────────────────────────────────────────────────────────────
Blockly.Blocks['pir_motion'] = {
  init() {
    this.appendDummyInput()
      .appendField('🚶 ¿Hay movimiento? PIR pin')
      .appendField(new Blockly.FieldNumber(5, 0, 39, 1), 'PIN');
    this.setOutput(true, 'Boolean');
    this.setColour(DIGITAL_COLOR);
    this.setTooltip('Devuelve verdadero si el sensor PIR detecta movimiento.');
  }
};

Blockly.Blocks['pir_wait'] = {
  init() {
    this.appendDummyInput()
      .appendField('⏳ Esperar movimiento PIR pin')
      .appendField(new Blockly.FieldNumber(5, 0, 39, 1), 'PIN');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(DIGITAL_COLOR);
    this.setTooltip('Pausa el programa hasta que el sensor PIR detecte movimiento.');
  }
};

// ── Sensor de agua ────────────────────────────────────────────────────────────
Blockly.Blocks['water_value'] = {
  init() {
    this.appendDummyInput()
      .appendField('💦 Nivel de agua (0-1023) pin')
      .appendField(new Blockly.FieldNumber(35, 0, 39, 1), 'PIN');
    this.setOutput(true, 'Number');
    this.setColour(ANALOG_COLOR);
    this.setTooltip('Lee el nivel de agua del sensor. Valores altos indican más agua.');
  }
};

Blockly.Blocks['water_detect'] = {
  init() {
    this.appendDummyInput()
      .appendField('🌧 ¿Hay agua? pin')
      .appendField(new Blockly.FieldNumber(35, 0, 39, 1), 'PIN')
      .appendField('umbral')
      .appendField(new Blockly.FieldNumber(200, 0, 1023, 1), 'UMBRAL');
    this.setOutput(true, 'Boolean');
    this.setColour(ANALOG_COLOR);
    this.setTooltip('Devuelve verdadero si se detecta agua por encima del umbral.');
  }
};

// ── Joystick ──────────────────────────────────────────────────────────────────
Blockly.Blocks['joystick_x'] = {
  init() {
    this.appendDummyInput()
      .appendField('🕹 Joystick eje X pin')
      .appendField(new Blockly.FieldNumber(36, 0, 39, 1), 'PIN');
    this.setOutput(true, 'Number');
    this.setColour(ANALOG_COLOR);
    this.setTooltip('Lee el eje horizontal del joystick (0-1023). Centro ≈ 512.');
  }
};

Blockly.Blocks['joystick_y'] = {
  init() {
    this.appendDummyInput()
      .appendField('🕹 Joystick eje Y pin')
      .appendField(new Blockly.FieldNumber(39, 0, 39, 1), 'PIN');
    this.setOutput(true, 'Number');
    this.setColour(ANALOG_COLOR);
    this.setTooltip('Lee el eje vertical del joystick (0-1023). Centro ≈ 512.');
  }
};

Blockly.Blocks['joystick_btn'] = {
  init() {
    this.appendDummyInput()
      .appendField('🕹 ¿Botón joystick presionado? pin')
      .appendField(new Blockly.FieldNumber(4, 0, 39, 1), 'PIN');
    this.setOutput(true, 'Boolean');
    this.setColour(ANALOG_COLOR);
    this.setTooltip('Devuelve verdadero si el botón del joystick está presionado.');
  }
};

Blockly.Blocks['joystick_dir'] = {
  init() {
    this.appendDummyInput()
      .appendField('🕹 Dirección joystick X')
      .appendField(new Blockly.FieldNumber(36, 0, 39, 1), 'PINX')
      .appendField('Y')
      .appendField(new Blockly.FieldNumber(39, 0, 39, 1), 'PINY');
    this.setOutput(true, 'String');
    this.setColour(ANALOG_COLOR);
    this.setTooltip('Devuelve la dirección: "arriba", "abajo", "izquierda", "derecha" o "centro".');
  }
};

// ── Potenciómetro ─────────────────────────────────────────────────────────────
Blockly.Blocks['pot_value'] = {
  init() {
    this.appendDummyInput()
      .appendField('🎚 Potenciómetro (0-1023) pin')
      .appendField(new Blockly.FieldNumber(34, 0, 39, 1), 'PIN');
    this.setOutput(true, 'Number');
    this.setColour(ANALOG_COLOR);
    this.setTooltip('Lee el valor del potenciómetro de 0 a 1023.');
  }
};

Blockly.Blocks['pot_mapped'] = {
  init() {
    this.appendDummyInput()
      .appendField('🎚 Potenciómetro pin')
      .appendField(new Blockly.FieldNumber(34, 0, 39, 1), 'PIN')
      .appendField('mapeado de')
      .appendField(new Blockly.FieldNumber(0, -32768, 32767, 1), 'MIN')
      .appendField('a')
      .appendField(new Blockly.FieldNumber(180, -32768, 32767, 1), 'MAX');
    this.setOutput(true, 'Number');
    this.setColour(ANALOG_COLOR);
    this.setTooltip('Lee el potenciómetro y mapea el resultado a un rango personalizado.');
  }
};

// ── Generadores ───────────────────────────────────────────────────────────────

arduinoGenerator['dht_temp'] = function(block) {
  const pin = block.getFieldValue('PIN');
  arduinoGenerator.addInclude('dht', '#include <DHT.h>');
  arduinoGenerator.addGlobal('dht_' + pin, `DHT dht_${pin}(${pin}, DHT11);`);
  arduinoGenerator.addSetup('dht_' + pin, `  dht_${pin}.begin();`);
  return [`dht_${pin}.readTemperature()`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['dht_humidity'] = function(block) {
  const pin = block.getFieldValue('PIN');
  arduinoGenerator.addInclude('dht', '#include <DHT.h>');
  arduinoGenerator.addGlobal('dht_' + pin, `DHT dht_${pin}(${pin}, DHT11);`);
  arduinoGenerator.addSetup('dht_' + pin, `  dht_${pin}.begin();`);
  return [`dht_${pin}.readHumidity()`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['ultrasonic_cm'] = function(block) {
  const trig = block.getFieldValue('TRIG');
  const echo = block.getFieldValue('ECHO');
  const key  = `ultrasonic_${trig}_${echo}`;
  arduinoGenerator.addSetup('trig_' + trig, `  pinMode(${trig}, OUTPUT);`);
  arduinoGenerator.addSetup('echo_' + echo, `  pinMode(${echo}, INPUT);`);
  arduinoGenerator.addGlobal('fn_' + key,
    `long ${key}() {\n` +
    `  digitalWrite(${trig}, LOW); delayMicroseconds(2);\n` +
    `  digitalWrite(${trig}, HIGH); delayMicroseconds(10);\n` +
    `  digitalWrite(${trig}, LOW);\n` +
    `  return pulseIn(${echo}, HIGH) * 0.034 / 2;\n` +
    `}`
  );
  return [`${key}()`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['ultrasonic_near'] = function(block) {
  const trig = block.getFieldValue('TRIG');
  const echo = block.getFieldValue('ECHO');
  const cm   = block.getFieldValue('CM');
  const key  = `ultrasonic_${trig}_${echo}`;
  arduinoGenerator.addSetup('trig_' + trig, `  pinMode(${trig}, OUTPUT);`);
  arduinoGenerator.addSetup('echo_' + echo, `  pinMode(${echo}, INPUT);`);
  arduinoGenerator.addGlobal('fn_' + key,
    `long ${key}() {\n` +
    `  digitalWrite(${trig}, LOW); delayMicroseconds(2);\n` +
    `  digitalWrite(${trig}, HIGH); delayMicroseconds(10);\n` +
    `  digitalWrite(${trig}, LOW);\n` +
    `  return pulseIn(${echo}, HIGH) * 0.034 / 2;\n` +
    `}`
  );
  return [`(${key}() < ${cm})`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['ldr_value'] = function(block) {
  const pin = block.getFieldValue('PIN');
  return [`analogRead(${pin})`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['ldr_dark'] = function(block) {
  const pin    = block.getFieldValue('PIN');
  const umbral = block.getFieldValue('UMBRAL');
  return [`(analogRead(${pin}) < ${umbral})`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['pir_motion'] = function(block) {
  const pin = block.getFieldValue('PIN');
  arduinoGenerator.addSetup('pir_' + pin, `  pinMode(${pin}, INPUT);`);
  return [`digitalRead(${pin})`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['pir_wait'] = function(block) {
  const pin = block.getFieldValue('PIN');
  arduinoGenerator.addSetup('pir_' + pin, `  pinMode(${pin}, INPUT);`);
  return `  while (!digitalRead(${pin})) { delay(50); }\n`;
};

arduinoGenerator['water_value'] = function(block) {
  const pin = block.getFieldValue('PIN');
  return [`analogRead(${pin})`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['water_detect'] = function(block) {
  const pin    = block.getFieldValue('PIN');
  const umbral = block.getFieldValue('UMBRAL');
  return [`(analogRead(${pin}) > ${umbral})`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['joystick_x'] = function(block) {
  const pin = block.getFieldValue('PIN');
  return [`analogRead(${pin})`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['joystick_y'] = function(block) {
  const pin = block.getFieldValue('PIN');
  return [`analogRead(${pin})`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['joystick_btn'] = function(block) {
  const pin = block.getFieldValue('PIN');
  arduinoGenerator.addSetup('joy_btn_' + pin, `  pinMode(${pin}, INPUT_PULLUP);`);
  return [`(!digitalRead(${pin}))`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['joystick_dir'] = function(block) {
  const pinX = block.getFieldValue('PINX');
  const pinY = block.getFieldValue('PINY');
  const key  = `joystickDir_${pinX}_${pinY}`;
  arduinoGenerator.addGlobal('fn_' + key,
    `String ${key}() {\n` +
    `  int x = analogRead(${pinX}), y = analogRead(${pinY});\n` +
    `  if (y < 300) return "arriba";\n` +
    `  if (y > 700) return "abajo";\n` +
    `  if (x < 300) return "izquierda";\n` +
    `  if (x > 700) return "derecha";\n` +
    `  return "centro";\n` +
    `}`
  );
  return [`${key}()`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['pot_value'] = function(block) {
  const pin = block.getFieldValue('PIN');
  return [`analogRead(${pin})`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['pot_mapped'] = function(block) {
  const pin = block.getFieldValue('PIN');
  const min = block.getFieldValue('MIN');
  const max = block.getFieldValue('MAX');
  return [`map(analogRead(${pin}), 0, 1023, ${min}, ${max})`, arduinoGenerator.ORDER_NONE];
};

// ── Exportar categoría ────────────────────────────────────────────────────────
export const SENSOR_CATEGORY = {
  kind: 'category', name: '📡 Sensores', colour: SENSOR_COLOR,
  contents: [
    { kind: 'label', text: '— Temperatura y Humedad —' },
    { kind: 'block', type: 'dht_temp' },
    { kind: 'block', type: 'dht_humidity' },
    { kind: 'label', text: '— Ultrasónico —' },
    { kind: 'block', type: 'ultrasonic_cm' },
    { kind: 'block', type: 'ultrasonic_near' },
    { kind: 'label', text: '— Luz y Movimiento —' },
    { kind: 'block', type: 'ldr_value' },
    { kind: 'block', type: 'ldr_dark' },
    { kind: 'block', type: 'pir_motion' },
    { kind: 'block', type: 'pir_wait' },
    { kind: 'label', text: '— Agua y Analógicos —' },
    { kind: 'block', type: 'water_value' },
    { kind: 'block', type: 'water_detect' },
    { kind: 'block', type: 'pot_value' },
    { kind: 'block', type: 'pot_mapped' },
    { kind: 'label', text: '— Joystick —' },
    { kind: 'block', type: 'joystick_x' },
    { kind: 'block', type: 'joystick_y' },
    { kind: 'block', type: 'joystick_btn' },
    { kind: 'block', type: 'joystick_dir' },
  ]
};
