import React, { useEffect, useRef, useCallback } from 'react';
import Blockly from 'blockly';
import * as Es from 'blockly/msg/es';
import '../blocks/ledBlocks';
import { LED_TOOLBOX } from '../blocks/ledBlocks';
import arduinoGenerator from '../blocks/arduinoGenerator';

// Aplicar idioma español (el módulo exporta directamente el objeto de mensajes)
Blockly.setLocale(Es);

const BLOCKLY_THEME = Blockly.Theme.defineTheme('roboticaGT', {
  base: Blockly.Themes.Classic,
  componentStyles: {
    workspaceBackgroundColour: '#ffffff',
    toolboxBackgroundColour: '#f8f9fa',
    toolboxForegroundColour: '#333333',
    flyoutBackgroundColour: '#f0f4f8',
    flyoutForegroundColour: '#333333',
    flyoutOpacity: 0.95,
    scrollbarColour: '#cccccc',
    insertionMarkerColour: '#1565c0',
    insertionMarkerOpacity: 0.3,
    scrollbarOpacity: 0.6,
    cursorColour: '#1565c0',
  },
  fontStyle: {
    family: 'Segoe UI, sans-serif',
    weight: '500',
    size: 13,
  },
  startHats: false,
});

export default function BlocklyEditor({ onCodeChange }) {
  const blocklyDiv = useRef(null);
  const workspaceRef = useRef(null);

  const generateCode = useCallback((workspace) => {
    try {
      const code = arduinoGenerator.workspaceToCode(workspace);
      onCodeChange(code);
    } catch (e) {
      console.error('Error generando código:', e);
    }
  }, [onCodeChange]);

  useEffect(() => {
    if (!blocklyDiv.current) return;

    const workspace = Blockly.inject(blocklyDiv.current, {
      toolbox: LED_TOOLBOX,
      theme: BLOCKLY_THEME,
      grid: {
        spacing: 20,
        length: 3,
        colour: '#e8eef4',
        snap: true
      },
      zoom: {
        controls: true,
        wheel: true,
        startScale: 1.0,
        maxScale: 2,
        minScale: 0.4,
        scaleSpeed: 1.1,
      },
      trashcan: true,
      move: {
        scrollbars: { horizontal: true, vertical: true },
        drag: true,
        wheel: false,
      },
      renderer: 'zelos',
      sounds: false,
    });

    workspaceRef.current = workspace;

    // Escuchar cambios
    workspace.addChangeListener((event) => {
      if (
        event.type === Blockly.Events.BLOCK_CHANGE ||
        event.type === Blockly.Events.BLOCK_CREATE ||
        event.type === Blockly.Events.BLOCK_DELETE ||
        event.type === Blockly.Events.BLOCK_MOVE ||
        event.type === Blockly.Events.FINISHED_LOADING
      ) {
        generateCode(workspace);
      }
    });

    // Generar código inicial (workspace vacío)
    generateCode(workspace);

    // Resize observer
    const observer = new ResizeObserver(() => {
      Blockly.svgResize(workspace);
    });
    observer.observe(blocklyDiv.current);

    return () => {
      observer.disconnect();
      workspace.dispose();
    };
  }, []); // eslint-disable-line

  return (
    <div
      ref={blocklyDiv}
      style={{ width: '100%', height: '100%' }}
    />
  );
}
