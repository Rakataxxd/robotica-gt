import React, { useEffect, useRef, useCallback } from 'react';
import Blockly from 'blockly';
import * as Es from 'blockly/msg/es';
import { FULL_TOOLBOX } from '../blocks/toolbox';
import arduinoGenerator from '../blocks/arduinoGenerator';

Blockly.setLocale(Es);

const BLOCKLY_THEME = Blockly.Theme.defineTheme('roboticaGT', {
  base: Blockly.Themes.Classic,
  componentStyles: {
    workspaceBackgroundColour: '#0d0a1e',
    toolboxBackgroundColour: '#13102b',
    toolboxForegroundColour: '#c4a8e8',
    flyoutBackgroundColour: '#1a1535',
    flyoutForegroundColour: '#e0c6ff',
    flyoutOpacity: 0.98,
    scrollbarColour: '#7c3aed',
    insertionMarkerColour: '#a855f7',
    insertionMarkerOpacity: 0.5,
    scrollbarOpacity: 0.7,
    cursorColour: '#c084fc',
  },
  fontStyle: {
    family: 'Segoe UI, system-ui, sans-serif',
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
      toolbox: FULL_TOOLBOX,
      theme: BLOCKLY_THEME,
      grid: {
        spacing: 24,
        length: 2,
        colour: 'rgba(168, 85, 247, 0.1)',
        snap: true,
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

    generateCode(workspace);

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
    <div ref={blocklyDiv} style={{ width: '100%', height: '100%' }} />
  );
}
