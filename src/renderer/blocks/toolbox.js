import './sensorBlocks';
import './displayBlocks';
import './inputBlocks';
import './commsBlocks';

import {
  LED_CATEGORY,
  BUZZER_CATEGORY,
  RELAY_CATEGORY,
  SERVO_MOTOR_CATEGORY,
  TIME_CATEGORY,
} from './ledBlocks';
import { SENSOR_CATEGORY }  from './sensorBlocks';
import { DISPLAY_CATEGORY } from './displayBlocks';
import { INPUT_CATEGORY }   from './inputBlocks';
import { COMMS_CATEGORY }   from './commsBlocks';

const CONTROL_COLOR = '#7b1fa2';
const LOGIC_COLOR   = '#5b80a5';
const MATH_COLOR    = '#5b67a5';
const VAR_COLOR     = '#a55b80';
const TEXT_COLOR    = '#5ba58c';

const CONTROL_CATEGORY = {
  kind: 'category', name: '🔁 Control', colour: CONTROL_COLOR,
  contents: [
    { kind: 'block', type: 'loop_forever' },
    {
      kind: 'block', type: 'controls_repeat_ext',
      inputs: { TIMES: { block: { type: 'math_number', fields: { NUM: 10 } } } }
    },
    { kind: 'block', type: 'controls_whileUntil' },
    {
      kind: 'block', type: 'controls_for',
      inputs: {
        FROM: { block: { type: 'math_number', fields: { NUM: 1 } } },
        TO:   { block: { type: 'math_number', fields: { NUM: 10 } } },
        BY:   { block: { type: 'math_number', fields: { NUM: 1 } } },
      }
    },
    { kind: 'block', type: 'controls_if' },
    { kind: 'block', type: 'controls_ifelse' },
  ]
};

const LOGIC_CATEGORY = {
  kind: 'category', name: '🔗 Lógica', colour: LOGIC_COLOR,
  contents: [
    { kind: 'block', type: 'logic_compare' },
    { kind: 'block', type: 'logic_operation' },
    { kind: 'block', type: 'logic_negate' },
    { kind: 'block', type: 'logic_boolean' },
  ]
};

const MATH_CATEGORY = {
  kind: 'category', name: '🔢 Matemáticas', colour: MATH_COLOR,
  contents: [
    { kind: 'block', type: 'math_number' },
    { kind: 'block', type: 'math_arithmetic' },
    { kind: 'block', type: 'math_single' },
    {
      kind: 'block', type: 'math_constrain',
      inputs: {
        LOW:  { block: { type: 'math_number', fields: { NUM: 0 } } },
        HIGH: { block: { type: 'math_number', fields: { NUM: 100 } } },
      }
    },
    {
      kind: 'block', type: 'math_random_int',
      inputs: {
        FROM: { block: { type: 'math_number', fields: { NUM: 1 } } },
        TO:   { block: { type: 'math_number', fields: { NUM: 100 } } },
      }
    },
  ]
};

const VAR_CATEGORY = {
  kind: 'category', name: '📦 Variables', colour: VAR_COLOR,
  custom: 'VARIABLE',
};

const TEXT_CATEGORY = {
  kind: 'category', name: '💬 Texto', colour: TEXT_COLOR,
  contents: [
    { kind: 'block', type: 'text' },
    { kind: 'block', type: 'text_join' },
    { kind: 'block', type: 'text_length' },
    { kind: 'block', type: 'text_print' },
  ]
};

export const FULL_TOOLBOX = {
  kind: 'categoryToolbox',
  contents: [
    {
      kind: 'category', name: '⚡ Salidas', colour: '#e53935',
      contents: [LED_CATEGORY, BUZZER_CATEGORY, RELAY_CATEGORY, SERVO_MOTOR_CATEGORY]
    },
    SENSOR_CATEGORY,
    DISPLAY_CATEGORY,
    INPUT_CATEGORY,
    COMMS_CATEGORY,
    { kind: 'sep' },
    CONTROL_CATEGORY,
    LOGIC_CATEGORY,
    MATH_CATEGORY,
    VAR_CATEGORY,
    TEXT_CATEGORY,
    TIME_CATEGORY,
  ]
};
