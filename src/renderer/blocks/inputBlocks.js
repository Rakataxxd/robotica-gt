import Blockly from 'blockly';
import arduinoGenerator from './arduinoGenerator';

const INPUT_COLOR = '#00695c';
const RFID_COLOR  = '#ad1457';
const IR_COLOR    = '#4527a0';

// ── Botón ─────────────────────────────────────────────────────────────────────
Blockly.Blocks['button_pressed'] = {
  init() {
    this.appendDummyInput()
      .appendField('🔘 ¿Botón presionado? pin')
      .appendField(new Blockly.FieldNumber(2, 0, 39, 1), 'PIN');
    this.setOutput(true, 'Boolean');
    this.setColour(INPUT_COLOR);
    this.setTooltip('Devuelve verdadero si el botón está presionado. Usa resistencia pull-up interna.');
  }
};

Blockly.Blocks['button_wait'] = {
  init() {
    this.appendDummyInput()
      .appendField('⏳ Esperar botón pin')
      .appendField(new Blockly.FieldNumber(2, 0, 39, 1), 'PIN');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(INPUT_COLOR);
    this.setTooltip('Pausa el programa hasta que se presione el botón.');
  }
};

// ── Teclado 4x4 ───────────────────────────────────────────────────────────────
Blockly.Blocks['keypad_read'] = {
  init() {
    this.appendDummyInput()
      .appendField('⌨ Leer teclado 4x4')
      .appendField('R1')
      .appendField(new Blockly.FieldNumber(9, 0, 39, 1), 'R1')
      .appendField('R2')
      .appendField(new Blockly.FieldNumber(8, 0, 39, 1), 'R2')
      .appendField('R3')
      .appendField(new Blockly.FieldNumber(7, 0, 39, 1), 'R3')
      .appendField('R4')
      .appendField(new Blockly.FieldNumber(6, 0, 39, 1), 'R4')
      .appendField('C1')
      .appendField(new Blockly.FieldNumber(5, 0, 39, 1), 'C1')
      .appendField('C2')
      .appendField(new Blockly.FieldNumber(4, 0, 39, 1), 'C2')
      .appendField('C3')
      .appendField(new Blockly.FieldNumber(3, 0, 39, 1), 'C3')
      .appendField('C4')
      .appendField(new Blockly.FieldNumber(2, 0, 39, 1), 'C4');
    this.setOutput(true, 'String');
    this.setColour(INPUT_COLOR);
    this.setTooltip('Lee la tecla presionada en el teclado 4x4. Devuelve carácter o vacío.');
  }
};

Blockly.Blocks['keypad_wait'] = {
  init() {
    this.appendDummyInput()
      .appendField('⌨ Esperar tecla teclado 4x4')
      .appendField('R1')
      .appendField(new Blockly.FieldNumber(9, 0, 39, 1), 'R1')
      .appendField('R2')
      .appendField(new Blockly.FieldNumber(8, 0, 39, 1), 'R2')
      .appendField('R3')
      .appendField(new Blockly.FieldNumber(7, 0, 39, 1), 'R3')
      .appendField('R4')
      .appendField(new Blockly.FieldNumber(6, 0, 39, 1), 'R4')
      .appendField('C1')
      .appendField(new Blockly.FieldNumber(5, 0, 39, 1), 'C1')
      .appendField('C2')
      .appendField(new Blockly.FieldNumber(4, 0, 39, 1), 'C2')
      .appendField('C3')
      .appendField(new Blockly.FieldNumber(3, 0, 39, 1), 'C3')
      .appendField('C4')
      .appendField(new Blockly.FieldNumber(2, 0, 39, 1), 'C4');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(INPUT_COLOR);
    this.setTooltip('Bloquea el programa hasta que se presione una tecla en el teclado 4x4.');
  }
};

// ── RFID RC522 ────────────────────────────────────────────────────────────────
Blockly.Blocks['rfid_init'] = {
  init() {
    this.appendDummyInput()
      .appendField('📛 Inicializar RFID RC522  SS pin')
      .appendField(new Blockly.FieldNumber(10, 0, 39, 1), 'SS')
      .appendField('RST pin')
      .appendField(new Blockly.FieldNumber(9, 0, 39, 1), 'RST');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(RFID_COLOR);
    this.setTooltip('Inicializa el lector RFID RC522. SPI: MOSI(11), MISO(12), SCK(13).');
  }
};

Blockly.Blocks['rfid_card_present'] = {
  init() {
    this.appendDummyInput().appendField('📛 ¿Tarjeta RFID presente?');
    this.setOutput(true, 'Boolean');
    this.setColour(RFID_COLOR);
    this.setTooltip('Devuelve verdadero si hay una tarjeta o llavero RFID cerca del lector.');
  }
};

Blockly.Blocks['rfid_read_uid'] = {
  init() {
    this.appendDummyInput().appendField('📛 Leer UID de tarjeta RFID');
    this.setOutput(true, 'String');
    this.setColour(RFID_COLOR);
    this.setTooltip('Lee y devuelve el UID de la tarjeta como texto hexadecimal.');
  }
};

// ── Control remoto IR ─────────────────────────────────────────────────────────
Blockly.Blocks['ir_init'] = {
  init() {
    this.appendDummyInput()
      .appendField('📱 Inicializar receptor IR pin')
      .appendField(new Blockly.FieldNumber(11, 0, 39, 1), 'PIN');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(IR_COLOR);
    this.setTooltip('Inicializa el receptor de control remoto infrarrojo.');
  }
};

Blockly.Blocks['ir_received'] = {
  init() {
    this.appendDummyInput().appendField('📱 ¿Señal IR recibida?');
    this.setOutput(true, 'Boolean');
    this.setColour(IR_COLOR);
    this.setTooltip('Devuelve verdadero si el receptor IR recibió una señal.');
  }
};

Blockly.Blocks['ir_read_code'] = {
  init() {
    this.appendDummyInput().appendField('📱 Leer código IR');
    this.setOutput(true, 'Number');
    this.setColour(IR_COLOR);
    this.setTooltip('Lee el código numérico recibido del control remoto IR.');
  }
};

// ── Generadores ───────────────────────────────────────────────────────────────

arduinoGenerator['button_pressed'] = function(block) {
  const pin = block.getFieldValue('PIN');
  arduinoGenerator.addSetup('btn_' + pin, `  pinMode(${pin}, INPUT_PULLUP);`);
  return [`(!digitalRead(${pin}))`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['button_wait'] = function(block) {
  const pin = block.getFieldValue('PIN');
  arduinoGenerator.addSetup('btn_' + pin, `  pinMode(${pin}, INPUT_PULLUP);`);
  return `  while (digitalRead(${pin})) { delay(10); }\n  delay(50);\n`;
};

arduinoGenerator['keypad_read'] = function(block) {
  const rs  = ['R1','R2','R3','R4'].map(r => block.getFieldValue(r));
  const cs  = ['C1','C2','C3','C4'].map(c => block.getFieldValue(c));
  const key = `kpad_${rs.join('')}_${cs.join('')}`;
  arduinoGenerator.addInclude('keypad', '#include <Keypad.h>');
  arduinoGenerator.addGlobal(key,
    `char _keys_${key}[4][4] = {{'1','2','3','A'},{'4','5','6','B'},{'7','8','9','C'},{'*','0','#','D'}};\n` +
    `byte _rowPins_${key}[4] = {${rs.join(',')}};\n` +
    `byte _colPins_${key}[4] = {${cs.join(',')}};\n` +
    `Keypad ${key} = Keypad(makeKeymap(_keys_${key}), _rowPins_${key}, _colPins_${key}, 4, 4);`
  );
  return [`String(${key}.getKey())`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['keypad_wait'] = function(block) {
  const rs  = ['R1','R2','R3','R4'].map(r => block.getFieldValue(r));
  const cs  = ['C1','C2','C3','C4'].map(c => block.getFieldValue(c));
  const key = `kpad_${rs.join('')}_${cs.join('')}`;
  arduinoGenerator.addInclude('keypad', '#include <Keypad.h>');
  arduinoGenerator.addGlobal(key,
    `char _keys_${key}[4][4] = {{'1','2','3','A'},{'4','5','6','B'},{'7','8','9','C'},{'*','0','#','D'}};\n` +
    `byte _rowPins_${key}[4] = {${rs.join(',')}};\n` +
    `byte _colPins_${key}[4] = {${cs.join(',')}};\n` +
    `Keypad ${key} = Keypad(makeKeymap(_keys_${key}), _rowPins_${key}, _colPins_${key}, 4, 4);`
  );
  const fn = `_waitKey_${key}`;
  arduinoGenerator.addGlobal('fn_' + fn,
    `char ${fn}() { char k = 0; while (!k) { k = ${key}.getKey(); delay(10); } return k; }`
  );
  return `  ${fn}();\n`;
};

arduinoGenerator['rfid_init'] = function(block) {
  const ss  = block.getFieldValue('SS');
  const rst = block.getFieldValue('RST');
  arduinoGenerator.addInclude('spi',  '#include <SPI.h>');
  arduinoGenerator.addInclude('mfrc', '#include <MFRC522.h>');
  arduinoGenerator.addGlobal('rfid', `MFRC522 rfid(${ss}, ${rst});`);
  arduinoGenerator.addSetup('spi',   '  SPI.begin();');
  arduinoGenerator.addSetup('rfid',  '  rfid.PCD_Init();');
  return '';
};

arduinoGenerator['rfid_card_present'] = function() {
  return [`rfid.PICC_IsNewCardPresent()`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['rfid_read_uid'] = function() {
  arduinoGenerator.addGlobal('fn_rfidUID',
    `String _rfidReadUID() {\n` +
    `  if (!rfid.PICC_ReadCardSerial()) return "";\n` +
    `  String uid = "";\n` +
    `  for (byte i = 0; i < rfid.uid.size; i++) {\n` +
    `    if (rfid.uid.uidByte[i] < 0x10) uid += "0";\n` +
    `    uid += String(rfid.uid.uidByte[i], HEX);\n` +
    `  }\n` +
    `  uid.toUpperCase();\n` +
    `  rfid.PICC_HaltA();\n` +
    `  return uid;\n` +
    `}`
  );
  return [`_rfidReadUID()`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['ir_init'] = function(block) {
  const pin = block.getFieldValue('PIN');
  arduinoGenerator.addInclude('ir', '#include <IRremote.hpp>');
  arduinoGenerator.addGlobal('ir_recv', `IRrecv irRecv(${pin});`);
  arduinoGenerator.addSetup('ir', '  irRecv.enableIRIn();');
  return '';
};

arduinoGenerator['ir_received'] = function() {
  return [`irRecv.decode()`, arduinoGenerator.ORDER_NONE];
};

arduinoGenerator['ir_read_code'] = function() {
  arduinoGenerator.addGlobal('fn_irRead',
    `long _irReadCode() {\n` +
    `  if (irRecv.decode()) {\n` +
    `    long code = irRecv.decodedIRData.decodedRawData;\n` +
    `    irRecv.resume();\n` +
    `    return code;\n` +
    `  }\n` +
    `  return -1;\n` +
    `}`
  );
  return [`_irReadCode()`, arduinoGenerator.ORDER_NONE];
};

// ── Exportar categoría ────────────────────────────────────────────────────────
export const INPUT_CATEGORY = {
  kind: 'category', name: '⌨ Entradas', colour: INPUT_COLOR,
  contents: [
    { kind: 'label', text: '— Botón —' },
    { kind: 'block', type: 'button_pressed' },
    { kind: 'block', type: 'button_wait' },
    { kind: 'label', text: '— Teclado 4x4 —' },
    { kind: 'block', type: 'keypad_read' },
    { kind: 'block', type: 'keypad_wait' },
    { kind: 'label', text: '— RFID RC522 —' },
    { kind: 'block', type: 'rfid_init' },
    { kind: 'block', type: 'rfid_card_present' },
    { kind: 'block', type: 'rfid_read_uid' },
    { kind: 'label', text: '— Control Remoto IR —' },
    { kind: 'block', type: 'ir_init' },
    { kind: 'block', type: 'ir_received' },
    { kind: 'block', type: 'ir_read_code' },
  ]
};
