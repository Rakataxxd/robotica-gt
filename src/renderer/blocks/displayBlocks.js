import Blockly from 'blockly';
import arduinoGenerator from './arduinoGenerator';

const DISPLAY_COLOR = '#6a1b9a';
const OLED_COLOR    = '#283593';
const SEG_COLOR     = '#37474f';

// ── LCD 1602 (I2C) ────────────────────────────────────────────────────────────
Blockly.Blocks['lcd_init'] = {
  init() {
    this.appendDummyInput()
      .appendField('🖥 Inicializar LCD 1602 dirección')
      .appendField(new Blockly.FieldDropdown([
        ['0x27 (más común)', '0x27'],
        ['0x3F', '0x3F'],
      ]), 'ADDR');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(DISPLAY_COLOR);
    this.setTooltip('Inicializa la pantalla LCD 1602 I2C. Usar en setup o al inicio del programa.');
  }
};

Blockly.Blocks['lcd_print'] = {
  init() {
    this.appendValueInput('TEXTO')
      .setCheck(null)
      .appendField('🖥 LCD escribir en fila')
      .appendField(new Blockly.FieldDropdown([['1', '0'], ['2', '1']]), 'FILA')
      .appendField('col')
      .appendField(new Blockly.FieldNumber(0, 0, 15, 1), 'COL');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(DISPLAY_COLOR);
    this.setTooltip('Escribe texto en la posición indicada de la pantalla LCD.');
  }
};

Blockly.Blocks['lcd_clear'] = {
  init() {
    this.appendDummyInput().appendField('🖥 LCD limpiar pantalla');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(DISPLAY_COLOR);
    this.setTooltip('Borra todo el texto de la pantalla LCD.');
  }
};

Blockly.Blocks['lcd_backlight'] = {
  init() {
    this.appendDummyInput()
      .appendField('🖥 LCD backlight')
      .appendField(new Blockly.FieldDropdown([['encender', '1'], ['apagar', '0']]), 'STATE');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(DISPLAY_COLOR);
    this.setTooltip('Enciende o apaga la luz de fondo de la pantalla LCD.');
  }
};

// ── Display 7 segmentos ───────────────────────────────────────────────────────
Blockly.Blocks['seg7_digit'] = {
  init() {
    this.appendDummyInput()
      .appendField('🔢 7 segmentos mostrar')
      .appendField(new Blockly.FieldDropdown([
        ['0','0'],['1','1'],['2','2'],['3','3'],['4','4'],
        ['5','5'],['6','6'],['7','7'],['8','8'],['9','9'],
      ]), 'DIGITO')
      .appendField('pines A')
      .appendField(new Blockly.FieldNumber(2, 0, 39, 1), 'A')
      .appendField('B')
      .appendField(new Blockly.FieldNumber(3, 0, 39, 1), 'B')
      .appendField('C')
      .appendField(new Blockly.FieldNumber(4, 0, 39, 1), 'C')
      .appendField('D')
      .appendField(new Blockly.FieldNumber(5, 0, 39, 1), 'D')
      .appendField('E')
      .appendField(new Blockly.FieldNumber(6, 0, 39, 1), 'E')
      .appendField('F')
      .appendField(new Blockly.FieldNumber(7, 0, 39, 1), 'F')
      .appendField('G')
      .appendField(new Blockly.FieldNumber(8, 0, 39, 1), 'G');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(SEG_COLOR);
    this.setTooltip('Muestra un dígito (0-9) en el display de 7 segmentos.');
  }
};

// ── OLED 0.96" (I2C) ─────────────────────────────────────────────────────────
Blockly.Blocks['oled_init'] = {
  init() {
    this.appendDummyInput().appendField('📺 Inicializar OLED 128x64');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(OLED_COLOR);
    this.setTooltip('Inicializa la pantalla OLED 0.96" por I2C (SDA/SCL). Usar al inicio.');
  }
};

Blockly.Blocks['oled_print'] = {
  init() {
    this.appendValueInput('TEXTO')
      .setCheck(null)
      .appendField('📺 OLED escribir en X')
      .appendField(new Blockly.FieldNumber(0, 0, 127, 1), 'X')
      .appendField('Y')
      .appendField(new Blockly.FieldNumber(0, 0, 63, 1), 'Y')
      .appendField('tamaño')
      .appendField(new Blockly.FieldDropdown([['1','1'],['2','2'],['3','3']]), 'SIZE');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(OLED_COLOR);
    this.setTooltip('Escribe texto en la pantalla OLED en las coordenadas indicadas.');
  }
};

Blockly.Blocks['oled_clear'] = {
  init() {
    this.appendDummyInput().appendField('📺 OLED limpiar pantalla');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(OLED_COLOR);
    this.setTooltip('Borra todo el contenido de la pantalla OLED.');
  }
};

Blockly.Blocks['oled_rect'] = {
  init() {
    this.appendDummyInput()
      .appendField('📺 OLED rectángulo X')
      .appendField(new Blockly.FieldNumber(10, 0, 127, 1), 'X')
      .appendField('Y')
      .appendField(new Blockly.FieldNumber(10, 0, 63, 1), 'Y')
      .appendField('W')
      .appendField(new Blockly.FieldNumber(40, 1, 128, 1), 'W')
      .appendField('H')
      .appendField(new Blockly.FieldNumber(20, 1, 64, 1), 'H')
      .appendField(new Blockly.FieldDropdown([['borde', 'drawRect'], ['relleno', 'fillRect']]), 'FILL');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(OLED_COLOR);
    this.setTooltip('Dibuja un rectángulo en la pantalla OLED.');
  }
};

// ── Generadores LCD ───────────────────────────────────────────────────────────

arduinoGenerator['lcd_init'] = function(block) {
  const addr = block.getFieldValue('ADDR');
  arduinoGenerator.addInclude('wire', '#include <Wire.h>');
  arduinoGenerator.addInclude('lcd',  '#include <LiquidCrystal_I2C.h>');
  arduinoGenerator.addGlobal('lcd',   `LiquidCrystal_I2C lcd(${addr}, 16, 2);`);
  arduinoGenerator.addSetup('lcd_init', '  lcd.init();\n  lcd.backlight();');
  return '';
};

arduinoGenerator['lcd_print'] = function(block) {
  const fila = block.getFieldValue('FILA');
  const col  = block.getFieldValue('COL');
  const txt  = arduinoGenerator.valueToCode(block, 'TEXTO', arduinoGenerator.ORDER_NONE) || '""';
  return `  lcd.setCursor(${col}, ${fila}); lcd.print(${txt});\n`;
};

arduinoGenerator['lcd_clear'] = function() {
  return '  lcd.clear();\n';
};

arduinoGenerator['lcd_backlight'] = function(block) {
  const state = block.getFieldValue('STATE');
  return state === '1' ? '  lcd.backlight();\n' : '  lcd.noBacklight();\n';
};

// ── Generador 7 segmentos ─────────────────────────────────────────────────────
arduinoGenerator['seg7_digit'] = function(block) {
  const d    = block.getFieldValue('DIGITO');
  const pins = ['A','B','C','D','E','F','G'].map(p => block.getFieldValue(p));
  const SEGMENTS = {
    '0': [1,1,1,1,1,1,0], '1': [0,1,1,0,0,0,0],
    '2': [1,1,0,1,1,0,1], '3': [1,1,1,1,0,0,1],
    '4': [0,1,1,0,0,1,1], '5': [1,0,1,1,0,1,1],
    '6': [1,0,1,1,1,1,1], '7': [1,1,1,0,0,0,0],
    '8': [1,1,1,1,1,1,1], '9': [1,1,1,1,0,1,1],
  };
  const segs    = SEGMENTS[d] || SEGMENTS['0'];
  const pinsKey = 'seg7_' + pins.join('_');
  arduinoGenerator.addSetup(pinsKey, pins.map(p => `  pinMode(${p}, OUTPUT);`).join('\n'));
  return segs.map((v, i) => `  digitalWrite(${pins[i]}, ${v});\n`).join('');
};

// ── Generadores OLED ──────────────────────────────────────────────────────────
arduinoGenerator['oled_init'] = function() {
  arduinoGenerator.addInclude('wire',    '#include <Wire.h>');
  arduinoGenerator.addInclude('ssd1306', '#include <Adafruit_SSD1306.h>');
  arduinoGenerator.addGlobal('oled',     'Adafruit_SSD1306 oled(128, 64, &Wire, -1);');
  arduinoGenerator.addSetup('oled_init',
    '  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);\n' +
    '  oled.clearDisplay();\n' +
    '  oled.display();'
  );
  return '';
};

arduinoGenerator['oled_print'] = function(block) {
  const x    = block.getFieldValue('X');
  const y    = block.getFieldValue('Y');
  const size = block.getFieldValue('SIZE');
  const txt  = arduinoGenerator.valueToCode(block, 'TEXTO', arduinoGenerator.ORDER_NONE) || '""';
  return (
    `  oled.setTextSize(${size}); oled.setTextColor(SSD1306_WHITE);\n` +
    `  oled.setCursor(${x}, ${y}); oled.print(${txt});\n` +
    `  oled.display();\n`
  );
};

arduinoGenerator['oled_clear'] = function() {
  return '  oled.clearDisplay(); oled.display();\n';
};

arduinoGenerator['oled_rect'] = function(block) {
  const x    = block.getFieldValue('X');
  const y    = block.getFieldValue('Y');
  const w    = block.getFieldValue('W');
  const h    = block.getFieldValue('H');
  const fill = block.getFieldValue('FILL');
  return `  oled.${fill}(${x}, ${y}, ${w}, ${h}, SSD1306_WHITE); oled.display();\n`;
};

// ── Exportar categoría ────────────────────────────────────────────────────────
export const DISPLAY_CATEGORY = {
  kind: 'category', name: '🖥 Displays', colour: DISPLAY_COLOR,
  contents: [
    { kind: 'label', text: '— LCD 1602 —' },
    { kind: 'block', type: 'lcd_init' },
    { kind: 'block', type: 'lcd_print' },
    { kind: 'block', type: 'lcd_clear' },
    { kind: 'block', type: 'lcd_backlight' },
    { kind: 'label', text: '— OLED 0.96" —' },
    { kind: 'block', type: 'oled_init' },
    { kind: 'block', type: 'oled_print' },
    { kind: 'block', type: 'oled_clear' },
    { kind: 'block', type: 'oled_rect' },
    { kind: 'label', text: '— Display 7 segmentos —' },
    { kind: 'block', type: 'seg7_digit' },
  ]
};
