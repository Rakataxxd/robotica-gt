const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { exec, spawn } = require('child_process');
const fs = require('fs');
const os = require('os');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 700,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    title: 'Robótica GT - Editor de Bloques ESP32',
    backgroundColor: '#ffffff'
  });

  mainWindow.loadFile(path.join(__dirname, '../../public/index.html'));

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

// ─── Helpers ──────────────────────────────────────────────────────────────────

function getArduinoCliPath() {
  const appDir = path.join(__dirname, '../../');
  const binDir = path.join(appDir, 'arduino-cli-bin');
  const cliName = process.platform === 'win32' ? 'arduino-cli.exe' : 'arduino-cli';
  const localPath = path.join(binDir, cliName);
  if (fs.existsSync(localPath)) return localPath;
  return 'arduino-cli'; // en PATH global
}

function getTempDir() {
  const dir = path.join(os.tmpdir(), 'robotica-gt-sketch');
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  return dir;
}

function writeSketch(code) {
  const dir = getTempDir();
  const sketchFile = path.join(dir, 'robotica-gt-sketch.ino');
  fs.writeFileSync(sketchFile, code, 'utf8');
  return dir;
}

// ─── Detectar puerto ESP32 ────────────────────────────────────────────────────

ipcMain.handle('detect-port', async () => {
  return new Promise((resolve) => {
    const cli = getArduinoCliPath();
    exec(`"${cli}" board list --format json`, (err, stdout) => {
      if (err) {
        // Fallback: listar puertos del sistema
        tryFallbackPorts(resolve);
        return;
      }
      try {
        const data = JSON.parse(stdout);
        const detected = data.detected_ports || data;
        const ports = Array.isArray(detected) ? detected : [];

        // Buscar ESP32 o puertos serie comunes
        const esp32Port = ports.find(p => {
          const name = (p.matching_boards && p.matching_boards[0] && p.matching_boards[0].name) || '';
          const addr = p.port && p.port.address ? p.port.address : (p.address || '');
          return name.toLowerCase().includes('esp32') ||
                 name.toLowerCase().includes('cp210') ||
                 name.toLowerCase().includes('ch340');
        });

        if (esp32Port) {
          const addr = esp32Port.port ? esp32Port.port.address : esp32Port.address;
          resolve({ success: true, port: addr });
        } else if (ports.length > 0) {
          // Devolver primer puerto disponible
          const first = ports[0];
          const addr = first.port ? first.port.address : first.address;
          resolve({ success: true, port: addr, warning: 'Puerto seleccionado automáticamente (no se identificó ESP32 específico)' });
        } else {
          resolve({ success: false, error: 'No se encontraron puertos USB. ¿Está conectado el ESP32?' });
        }
      } catch (e) {
        tryFallbackPorts(resolve);
      }
    });
  });
});

function tryFallbackPorts(resolve) {
  if (process.platform === 'win32') {
    // Consultar el registro de Windows para obtener puertos COM con su descripción
    const regCmd = 'reg query HKLM\\HARDWARE\\DEVICEMAP\\SERIALCOMM';
    exec(regCmd, (err, stdout) => {
      if (!err && stdout) {
        // Extraer todos los pares (nombre → COMx)
        const lines = stdout.split('\n').filter(l => l.includes('COM'));
        const ports = lines.map(l => {
          const m = l.match(/(COM\d+)/);
          return m ? m[1] : null;
        }).filter(Boolean);

        if (ports.length === 0) {
          resolve({ success: false, error: 'No se encontró ningún puerto COM. Verifique la conexión USB del ESP32.' });
          return;
        }

        // Ahora buscar cuál es CP210x o CH340 usando WMI
        const wmiCmd = `powershell -Command "Get-WmiObject Win32_PnPEntity | Where-Object { $_.Name -match 'COM\\d+' } | Select-Object Name | Format-List"`;
        exec(wmiCmd, (wErr, wOut) => {
          if (!wErr && wOut) {
            // Buscar línea que contenga CP210 o CH340 o CH341
            const lines2 = wOut.split('\n').filter(l => l.includes('Name'));
            const esp32Line = lines2.find(l =>
              /CP210|CH340|CH341|Silicon Labs|UART|USB Serial/i.test(l)
            );
            if (esp32Line) {
              const comMatch = esp32Line.match(/(COM\d+)/);
              if (comMatch) {
                resolve({ success: true, port: comMatch[1] });
                return;
              }
            }
          }
          // Si no identificamos cuál es, devolver el de número más alto (menos probable que sea COM1 virtual)
          const sorted = ports.sort((a, b) => {
            const na = parseInt(a.replace('COM', ''));
            const nb = parseInt(b.replace('COM', ''));
            return nb - na; // descendente: COM3 antes que COM1
          });
          const best = sorted[0];
          const warning = sorted.length > 1
            ? `Se detectaron ${sorted.join(', ')}. Usando ${best}. Si es incorrecto, el correcto probablemente es COM3.`
            : undefined;
          resolve({ success: true, port: best, warning });
        });
      } else {
        resolve({ success: false, error: 'No se encontró ningún puerto COM. Verifique la conexión USB del ESP32.' });
      }
    });
  } else {
    exec('ls /dev/ttyUSB* /dev/ttyACM* 2>/dev/null', (err, stdout) => {
      const ports = stdout ? stdout.trim().split('\n').filter(Boolean) : [];
      if (ports.length > 0) {
        resolve({ success: true, port: ports[0] });
      } else {
        resolve({ success: false, error: 'No se encontró ningún puerto USB. Verifique la conexión del ESP32.' });
      }
    });
  }
}

// ─── Verificar (compilar sin subir) ──────────────────────────────────────────

ipcMain.handle('verify-code', async (event, code) => {
  return new Promise((resolve) => {
    const cli = getArduinoCliPath();
    const sketchDir = writeSketch(code);

    const cmd = `"${cli}" compile --fqbn esp32:esp32:esp32 "${sketchDir}"`;
    const proc = exec(cmd, { timeout: 120000 });

    let output = '';
    let errorOutput = '';

    proc.stdout.on('data', (data) => {
      output += data;
      mainWindow && mainWindow.webContents.send('compile-progress', { message: data.toString() });
    });

    proc.stderr.on('data', (data) => {
      errorOutput += data;
      mainWindow && mainWindow.webContents.send('compile-progress', { message: data.toString() });
    });

    proc.on('close', (code) => {
      if (code === 0) {
        resolve({ success: true, message: '¡Verificación exitosa! El código es válido.' });
      } else {
        resolve({ success: false, error: translateError(errorOutput || output) });
      }
    });

    proc.on('error', (err) => {
      resolve({ success: false, error: `No se pudo ejecutar arduino-cli: ${err.message}\nEjecutá el script de configuración primero.` });
    });
  });
});

// ─── Subir a ESP32 ────────────────────────────────────────────────────────────

ipcMain.handle('upload-code', async (event, { code, port }) => {
  return new Promise((resolve) => {
    const cli = getArduinoCliPath();
    const sketchDir = writeSketch(code);

    const cmd = `"${cli}" compile --fqbn esp32:esp32:esp32 --upload -p "${port}" "${sketchDir}"`;
    const proc = exec(cmd, { timeout: 180000 });

    let output = '';
    let errorOutput = '';

    proc.stdout.on('data', (data) => {
      output += data;
      mainWindow && mainWindow.webContents.send('compile-progress', { message: data.toString() });
    });

    proc.stderr.on('data', (data) => {
      errorOutput += data;
      mainWindow && mainWindow.webContents.send('compile-progress', { message: data.toString() });
    });

    proc.on('close', (code) => {
      if (code === 0) {
        resolve({ success: true, message: '¡Código subido exitosamente!' });
      } else {
        resolve({ success: false, error: translateError(errorOutput || output) });
      }
    });

    proc.on('error', (err) => {
      resolve({ success: false, error: `No se pudo ejecutar arduino-cli: ${err.message}\nEjecutá el script de configuración primero.` });
    });
  });
});

// ─── Traducción de errores comunes ───────────────────────────────────────────

function translateError(text) {
  if (!text) return 'Error desconocido';

  let translated = text;

  const replacements = [
    [/was not declared in this scope/g, 'no fue declarado en este ámbito'],
    [/expected ';' before/g, "se esperaba ';' antes de"],
    [/expected '\)' before/g, "se esperaba ')' antes de"],
    [/undeclared identifier/g, 'identificador no declarado'],
    [/no matching function/g, 'no se encontró función compatible'],
    [/cannot convert/g, 'no se puede convertir'],
    [/error: /g, 'Error: '],
    [/warning: /g, 'Advertencia: '],
    [/undefined reference/g, 'referencia indefinida'],
    [/multiple definition/g, 'definición múltiple'],
    [/permission denied/g, 'permiso denegado - intente como administrador'],
    [/port.*not found/gi, 'puerto no encontrado'],
    [/Failed uploading/g, 'Error al subir el código'],
    [/Sketch uses/g, 'El programa usa'],
    [/Global variables use/g, 'Las variables globales usan'],
  ];

  for (const [pattern, replacement] of replacements) {
    translated = translated.replace(pattern, replacement);
  }

  return translated;
}
