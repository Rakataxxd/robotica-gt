import Blockly from 'blockly';

// ── Colores del tema LED ──────────────────────────────────────────────────────
const LED_COLOR = '#f57c00';   // naranja (LED)
const TIME_COLOR = '#0288d1';  // azul (tiempo)
const LOOP_COLOR = '#7b1fa2';  // morado (bucle)

// ── Bloque: Encender LED ──────────────────────────────────────────────────────
Blockly.Blocks['led_on'] = {
  init() {
    this.appendDummyInput()
      .appendField('💡 Encender LED en pin')
      .appendField(new Blockly.FieldNumber(2, 0, 39, 1), 'PIN');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(LED_COLOR);
    this.setTooltip('Enciende el LED conectado al pin especificado.');
    this.setHelpUrl('');
  }
};

// ── Bloque: Apagar LED ───────────────────────────────────────────────────────
Blockly.Blocks['led_off'] = {
  init() {
    this.appendDummyInput()
      .appendField('⬛ Apagar LED en pin')
      .appendField(new Blockly.FieldNumber(2, 0, 39, 1), 'PIN');
    this.setPreviousStatement(true, null);
    this.setNextStatement(true, null);
    this.setColour(LED_COLOR);
    this.setTooltip('Apaga el LED conectado al pin especificado.');
    this.setHelpUrl('');
  }
};

// ── Bloque: Esperar ───────────────────────────────────────────────────────────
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
    this.setHelpUrl('');
  }
};

// ── Bloque: Repetir por siempre ───────────────────────────────────────────────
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
    this.setTooltip('Repite los bloques internos indefinidamente (equivale al loop() de Arduino).');
    this.setHelpUrl('');
  }
};

export const LED_TOOLBOX = {
  kind: 'categoryToolbox',
  contents: [
    {
      kind: 'category',
      name: '💡 LED',
      colour: LED_COLOR,
      contents: [
        { kind: 'block', type: 'led_on' },
        { kind: 'block', type: 'led_off' },
      ]
    },
    {
      kind: 'category',
      name: '⏱ Tiempo',
      colour: TIME_COLOR,
      contents: [
        { kind: 'block', type: 'wait_ms' },
      ]
    },
    {
      kind: 'category',
      name: '🔁 Control',
      colour: LOOP_COLOR,
      contents: [
        { kind: 'block', type: 'loop_forever' },
      ]
    }
  ]
};
