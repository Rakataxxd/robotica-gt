# 🤖 Robótica GT — Editor de Bloques ESP32

Editor visual de bloques para programar el ESP32 usando Google Blockly, React y Electron.

## Requisitos previos

- [Node.js 18+](https://nodejs.org)
- Arduino-CLI (se instala automáticamente con el script de setup)
- Driver USB-Serial para ESP32:
  - **CP2102**: [Descargar driver](https://www.silabs.com/developers/usb-to-uart-bridge-vcp-drivers)
  - **CH340**: [Descargar driver](https://www.wch-ic.com/downloads/CH341SER_EXE.html)

## Instalación

### 1. Instalar dependencias de Node

```bash
npm install
```

### 2. Configurar arduino-cli y el core ESP32

```bash
npm run setup
```

Este script:
- Descarga `arduino-cli` automáticamente para tu sistema operativo
- Lo guarda en `arduino-cli-bin/`
- Agrega la URL del gestor de tarjetas ESP32
- Descarga e instala el core `esp32:esp32`

> ⚠️ **El paso 2 puede tardar varios minutos** dependiendo de tu conexión a internet.

### 3. Ejecutar la aplicación

```bash
npm start
```

## Uso

1. **Arrastrá bloques** desde el panel izquierdo (categorías: LED, Tiempo, Control)
2. **Observá el código** Arduino que se genera en tiempo real en el panel derecho
3. **Conectá tu ESP32** por USB
4. Hacé clic en **"Verificar código"** para compilar sin subir
5. Hacé clic en **"Subir a ESP32"** para compilar y subir el programa

## Ejemplo: LED Blink

Para hacer parpadear un LED conectado al pin 2:

1. Arrastrá un bloque **"Repetir por siempre"** al workspace
2. Dentro del bloque, agregá:
   - **"Encender LED en pin 2"**
   - **"Esperar 1000 milisegundos"**
   - **"Apagar LED en pin 2"**
   - **"Esperar 1000 milisegundos"**
3. Hacé clic en **"Subir a ESP32"**

## Estructura del proyecto

```
robotica-gt/
├── src/
│   ├── main/
│   │   ├── main.js          # Proceso principal de Electron
│   │   └── preload.js       # Bridge seguro entre main y renderer
│   └── renderer/
│       ├── index.js         # Punto de entrada React
│       ├── App.jsx          # Componente principal
│       ├── styles.css       # Estilos globales
│       ├── blocks/
│       │   ├── ledBlocks.js        # Definición de bloques personalizados
│       │   └── arduinoGenerator.js # Generador de código Arduino
│       └── components/
│           ├── BlocklyEditor.jsx   # Editor de bloques
│           ├── CodePanel.jsx       # Panel de código con sintaxis
│           └── ActionsPanel.jsx    # Botones y estado de compilación
├── public/
│   └── index.html
├── scripts/
│   └── setup-arduino.js    # Script de instalación automática
├── arduino-cli-bin/        # arduino-cli (generado por setup)
├── dist/                   # Bundle de webpack (generado)
├── package.json
└── webpack.config.js
```

## Solución de problemas

### "No se encontró ningún puerto COM"
- Verificá que el ESP32 esté conectado por USB
- Instalá el driver correspondiente (CP2102 o CH340)
- En Windows, buscá el dispositivo en el Administrador de dispositivos

### "Error al ejecutar arduino-cli"
- Ejecutá `npm run setup` nuevamente
- Verificá que `arduino-cli-bin/arduino-cli.exe` exista

### "Error al compilar"
- Verificá que el core ESP32 esté instalado: corre `npm run setup` de nuevo
- Revisá el mensaje de error en el panel rojo

## Licencia

MIT
