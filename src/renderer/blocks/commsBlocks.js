import Blockly from 'blockly';
import arduinoGenerator from './arduinoGenerator';

const SERIAL_COLOR = '#37474f';
const WIFI_COLOR   = '#0277bd';
const BT_COLOR     = '#1565c0';

// ── Serial ────────────────────────────────────────────────────────────────────
Blockly.Blocks['serial_print'] = {
  init() {
    this.appendValueInput('VALOR')
      .setCheck(null)
      .appendField('📟 Serial enviar');
    this.appendDummyInput()
      .appendField(new Blockly.FieldDropdown([
        ['con salto de línea', 'ln'],
        ['sin salto', ''],
      ]), 'NL');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(SERIAL_COLOR);
    this.setTooltip('Envía un valor o texto por el Monitor Serial.');
  }
};

Blockly.Blocks['serial_available'] = {
  init() {
    this.appendDummyInput().appendField('📟 ¿Hay datos en Serial?');
    this.setOutput(true, 'Boolean');
    this.setColour(SERIAL_COLOR);
    this.setTooltip('Devuelve verdadero si hay datos esperando en el puerto serial.');
  }
};

Blockly.Blocks['serial_read_string'] = {
  init() {
    this.appendDummyInput().appendField('📟 Leer texto de Serial');
    this.setOutput(true, 'String');
    this.setColour(SERIAL_COLOR);
    this.setTooltip('Lee el texto recibido por Serial hasta el salto de línea.');
  }
};

// ── WiFi ESP32 ────────────────────────────────────────────────────────────────
Blockly.Blocks['wifi_connect'] = {
  init() {
    this.appendDummyInput()
      .appendField('📶 Conectar WiFi SSID')
      .appendField(new Blockly.FieldTextInput('Mi-Red'), 'SSID')
      .appendField('Contraseña')
      .appendField(new Blockly.FieldTextInput('mi-clave'), 'PASS');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(WIFI_COLOR);
    this.setTooltip('Conecta el ESP32 a una red WiFi. Espera hasta obtener conexión.');
  }
};

Blockly.Blocks['wifi_connected'] = {
  init() {
    this.appendDummyInput().appendField('📶 ¿WiFi conectado?');
    this.setOutput(true, 'Boolean');
    this.setColour(WIFI_COLOR);
    this.setTooltip('Devuelve verdadero si el ESP32 está conectado a WiFi.');
  }
};

Blockly.Blocks['wifi_ip'] = {
  init() {
    this.appendDummyInput().appendField('📶 Dirección IP del ESP32');
    this.setOutput(true, 'String');
    this.setColour(WIFI_COLOR);
    this.setTooltip('Devuelve la dirección IP que el router asignó al ESP32.');
  }
};

Blockly.Blocks['http_get'] = {
  init() {
    this.appendValueInput('URL')
      .setCheck('String')
      .appendField('🌐 HTTP GET a URL');
    this.setOutput(true, 'String');
    this.setColour(WIFI_COLOR);
    this.setTooltip('Hace una petición HTTP GET y devuelve la respuesta.');
  }
};

// ── Bluetooth ESP32 ───────────────────────────────────────────────────────────
Blockly.Blocks['bt_begin'] = {
  init() {
    this.appendDummyInput()
      .appendField('📡 Iniciar Bluetooth nombre')
      .appendField(new Blockly.FieldTextInput('RoboticaGT'), 'NOMBRE');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(BT_COLOR);
    this.setTooltip('Inicia el Bluetooth del ESP32 con el nombre indicado.');
  }
};

Blockly.Blocks['bt_connected'] = {
  init() {
    this.appendDummyInput().appendField('📡 ¿Bluetooth conectado?');
    this.setOutput(true, 'Boolean');
    this.setColour(BT_COLOR);
    this.setTooltip('Devuelve verdadero si hay un dispositivo conectado por Bluetooth.');
  }
};

Blockly.Blocks['bt_print'] = {
  init() {
    this.appendValueInput('VALOR')
      .setCheck(null)
      .appendField('📡 Bluetooth enviar');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(BT_COLOR);
    this.setTooltip('Envía un valor o texto por Bluetooth.');
  }
};

Blockly.Blocks['bt_read'] = {
  init() {
    this.appendDummyInput().appendField('📡 Leer dato Bluetooth');
    this.setOutput(true, 'String');
    this.setColour(BT_COLOR);
    this.setTooltip('Lee el dato recibido por Bluetooth.');
  }
};

// ── Generadores ───────────────────────────────────────────────────────────────

arduinoGenerator['serial_print'] = function(block) {
  const val = arduinoGenerator.valueToCode(block, 'VALOR', arduinoGenerator.ORDER_NONE) || '""';
  const nl  = block.getFieldValue('NL');
  return `  Serial.print${nl}(${val});\n`;
};

arduinoGenerator['serial_available'] = function() {
  return [`Serial.available()`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['serial_read_string'] = function() {
  return [`Serial.readStringUntil('\\n')`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['wifi_connect'] = function(block) {
  const ssid = block.getFieldValue('SSID');
  const pass = block.getFieldValue('PASS');
  arduinoGenerator.addInclude('wifi', '#include <WiFi.h>');
  return (
    `  WiFi.begin("${ssid}", "${pass}");\n` +
    `  while (WiFi.status() != WL_CONNECTED) { delay(500); Serial.print("."); }\n` +
    `  Serial.println("\\nWiFi conectado: " + WiFi.localIP().toString());\n`
  );
};

arduinoGenerator['wifi_connected'] = function() {
  arduinoGenerator.addInclude('wifi', '#include <WiFi.h>');
  return [`(WiFi.status() == WL_CONNECTED)`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['wifi_ip'] = function() {
  arduinoGenerator.addInclude('wifi', '#include <WiFi.h>');
  return [`WiFi.localIP().toString()`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['http_get'] = function(block) {
  const url = arduinoGenerator.valueToCode(block, 'URL', arduinoGenerator.ORDER_NONE) || '""';
  arduinoGenerator.addInclude('wifi',      '#include <WiFi.h>');
  arduinoGenerator.addInclude('httpclient','#include <HTTPClient.h>');
  arduinoGenerator.addGlobal('fn_httpGet',
    `String _httpGet(String url) {\n` +
    `  HTTPClient http; http.begin(url);\n` +
    `  int code = http.GET();\n` +
    `  String resp = code > 0 ? http.getString() : "ERROR:" + String(code);\n` +
    `  http.end(); return resp;\n` +
    `}`
  );
  return [`_httpGet(${url})`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['bt_begin'] = function(block) {
  const nombre = block.getFieldValue('NOMBRE');
  arduinoGenerator.addInclude('bt',  '#include "BluetoothSerial.h"');
  arduinoGenerator.addGlobal('bt',   'BluetoothSerial SerialBT;');
  arduinoGenerator.addSetup('bt',    `  SerialBT.begin("${nombre}");`);
  return '';
};

arduinoGenerator['bt_connected'] = function() {
  return [`SerialBT.connected()`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['bt_print'] = function(block) {
  const val = arduinoGenerator.valueToCode(block, 'VALOR', arduinoGenerator.ORDER_NONE) || '""';
  return `  SerialBT.println(${val});\n`;
};

arduinoGenerator['bt_read'] = function() {
  return [`SerialBT.readString()`, arduinoGenerator.ORDER_NONE];
};

// ── Exportar categoría ────────────────────────────────────────────────────────
export const COMMS_CATEGORY = {
  kind: 'category', name: '📡 Comunicación', colour: SERIAL_COLOR,
  contents: [
    { kind: 'label', text: '— Serial —' },
    { kind: 'block', type: 'serial_print' },
    { kind: 'block', type: 'serial_available' },
    { kind: 'block', type: 'serial_read_string' },
    { kind: 'label', text: '— WiFi ESP32 —' },
    { kind: 'block', type: 'wifi_connect' },
    { kind: 'block', type: 'wifi_connected' },
    { kind: 'block', type: 'wifi_ip' },
    { kind: 'block', type: 'http_get' },
    { kind: 'label', text: '— Bluetooth ESP32 —' },
    { kind: 'block', type: 'bt_begin' },
    { kind: 'block', type: 'bt_connected' },
    { kind: 'block', type: 'bt_print' },
    { kind: 'block', type: 'bt_read' },
  ]
};
