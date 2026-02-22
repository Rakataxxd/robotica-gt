#!/usr/bin/env node
/**
 * setup-arduino.js
 * Descarga arduino-cli y el core de ESP32 automáticamente.
 * Ejecutar con: npm run setup
 */

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const os = require('os');

const ARDUINO_CLI_VERSION = '0.35.3';
const BIN_DIR = path.join(__dirname, '..', 'arduino-cli-bin');

const PLATFORM_MAP = {
  win32: {
    name: 'Windows_64bit',
    ext: '.zip',
    bin: 'arduino-cli.exe',
    url: `https://github.com/arduino/arduino-cli/releases/download/v${ARDUINO_CLI_VERSION}/arduino-cli_${ARDUINO_CLI_VERSION}_Windows_64bit.zip`
  },
  linux: {
    name: 'Linux_64bit',
    ext: '.tar.gz',
    bin: 'arduino-cli',
    url: `https://github.com/arduino/arduino-cli/releases/download/v${ARDUINO_CLI_VERSION}/arduino-cli_${ARDUINO_CLI_VERSION}_Linux_64bit.tar.gz`
  },
  darwin: {
    name: 'macOS_64bit',
    ext: '.tar.gz',
    bin: 'arduino-cli',
    url: `https://github.com/arduino/arduino-cli/releases/download/v${ARDUINO_CLI_VERSION}/arduino-cli_${ARDUINO_CLI_VERSION}_macOS_64bit.tar.gz`
  }
};

const platform = PLATFORM_MAP[os.platform()];
if (!platform) {
  console.error('❌ Plataforma no soportada:', os.platform());
  process.exit(1);
}

const CLI_PATH = path.join(BIN_DIR, platform.bin);

// ── Helpers ────────────────────────────────────────────────────────────────────

function log(msg) { console.log(`  ${msg}`); }
function ok(msg) { console.log(`  ✅ ${msg}`); }
function err(msg) { console.error(`  ❌ ${msg}`); }
function info(msg) { console.log(`  ℹ️  ${msg}`); }

function download(url, dest) {
  return new Promise((resolve, reject) => {
    log(`Descargando: ${url}`);
    const file = fs.createWriteStream(dest);
    let downloaded = 0;
    let total = 0;

    const makeRequest = (targetUrl) => {
      const protocol = targetUrl.startsWith('https') ? https : http;
      protocol.get(targetUrl, (res) => {
        // Manejar redirecciones
        if (res.statusCode === 301 || res.statusCode === 302 || res.statusCode === 307 || res.statusCode === 308) {
          makeRequest(res.headers.location);
          return;
        }
        if (res.statusCode !== 200) {
          reject(new Error(`Error HTTP ${res.statusCode}`));
          return;
        }
        total = parseInt(res.headers['content-length'] || 0);
        res.on('data', (chunk) => {
          downloaded += chunk.length;
          if (total > 0) {
            const pct = Math.round((downloaded / total) * 100);
            process.stdout.write(`\r  📥 ${pct}% (${Math.round(downloaded / 1024)}KB / ${Math.round(total / 1024)}KB)   `);
          }
        });
        res.pipe(file);
        file.on('finish', () => {
          file.close();
          console.log('');
          resolve();
        });
      }).on('error', reject);
    };

    makeRequest(url);
  });
}

function extractZip(zipPath, destDir) {
  return new Promise((resolve, reject) => {
    if (os.platform() === 'win32') {
      const cmd = `powershell -command "Expand-Archive -Path '${zipPath}' -DestinationPath '${destDir}' -Force"`;
      exec(cmd, (error, stdout, stderr) => {
        if (error) reject(new Error(stderr || error.message));
        else resolve();
      });
    } else {
      exec(`tar -xzf "${zipPath}" -C "${destDir}"`, (error, stdout, stderr) => {
        if (error) reject(new Error(stderr || error.message));
        else resolve();
      });
    }
  });
}

function runCli(args) {
  return new Promise((resolve, reject) => {
    const cmd = `"${CLI_PATH}" ${args}`;
    log(`Ejecutando: arduino-cli ${args}`);
    exec(cmd, { timeout: 300000 }, (error, stdout, stderr) => {
      if (error) {
        reject(new Error(stderr || error.message));
      } else {
        resolve(stdout);
      }
    });
  });
}

// ── Main ───────────────────────────────────────────────────────────────────────

async function main() {
  console.log('\n🚀 Configuración de Robótica GT\n');
  console.log('═══════════════════════════════════════\n');

  // 1. Crear directorio bin
  if (!fs.existsSync(BIN_DIR)) {
    fs.mkdirSync(BIN_DIR, { recursive: true });
  }

  // 2. Verificar si arduino-cli ya existe
  if (fs.existsSync(CLI_PATH)) {
    ok(`arduino-cli ya está instalado en: ${CLI_PATH}`);
  } else {
    // 3. Descargar arduino-cli
    console.log(`📦 Descargando arduino-cli v${ARDUINO_CLI_VERSION} para ${os.platform()}...\n`);
    const archivePath = path.join(BIN_DIR, `arduino-cli${platform.ext}`);

    try {
      await download(platform.url, archivePath);
      ok('Descarga completada');
    } catch (e) {
      err(`Error al descargar: ${e.message}`);
      info('Intentando con URL alternativa...');
      try {
        // URL alternativa sin la 'v' en el tag
        const altUrl = platform.url.replace(`/v${ARDUINO_CLI_VERSION}/`, `/${ARDUINO_CLI_VERSION}/`);
        await download(altUrl, archivePath);
        ok('Descarga completada (URL alternativa)');
      } catch (e2) {
        err(`No se pudo descargar arduino-cli: ${e2.message}`);
        info('Descárgalo manualmente desde: https://arduino.github.io/arduino-cli/latest/installation/');
        info(`Coloca el ejecutable en: ${BIN_DIR}`);
        process.exit(1);
      }
    }

    // 4. Extraer
    log('Extrayendo archivo...');
    await extractZip(archivePath, BIN_DIR);
    ok('Extracción completada');

    // Hacer ejecutable en Unix
    if (os.platform() !== 'win32') {
      fs.chmodSync(CLI_PATH, '755');
    }

    // Limpiar archivo descargado
    fs.unlinkSync(archivePath);
    ok('Archivos temporales eliminados');
  }

  // 5. Inicializar configuración
  console.log('\n⚙️  Inicializando arduino-cli...\n');
  try {
    await runCli('config init --overwrite');
    ok('Configuración inicializada');
  } catch (e) {
    info('La configuración ya existe o se omitió');
  }

  // 6. Agregar URL del gestor de tarjetas ESP32
  console.log('\n🔗 Configurando URL del gestor de tarjetas ESP32...\n');
  try {
    await runCli('config add board_manager.additional_urls https://raw.githubusercontent.com/espressif/arduino-esp32/gh-pages/package_esp32_index.json');
    ok('URL de ESP32 configurada');
  } catch (e) {
    info('La URL ya estaba configurada o se omitió');
  }

  // 7. Actualizar índice de tarjetas
  console.log('\n📋 Actualizando índice de tarjetas (puede tardar)...\n');
  try {
    await runCli('core update-index');
    ok('Índice actualizado');
  } catch (e) {
    err(`Error actualizando índice: ${e.message}`);
    info('Continuando de todas formas...');
  }

  // 8. Instalar core de ESP32
  console.log('\n🔧 Instalando core ESP32 (esto puede tardar varios minutos)...\n');
  try {
    const result = await runCli('core install esp32:esp32');
    ok('Core ESP32 instalado exitosamente');
    console.log(result);
  } catch (e) {
    err(`Error instalando core ESP32: ${e.message}`);
    info('Podés instalarlo manualmente con:');
    info(`"${CLI_PATH}" core install esp32:esp32`);
    process.exit(1);
  }

  // 9. Verificar instalación
  console.log('\n✔️  Verificando instalación...\n');
  try {
    const coreList = await runCli('core list');
    if (coreList.includes('esp32:esp32')) {
      ok('Core ESP32 verificado correctamente');
    } else {
      info('El core podría no haberse instalado correctamente. Verificá manualmente.');
    }
  } catch (e) {
    info('No se pudo verificar automáticamente');
  }

  console.log('\n═══════════════════════════════════════\n');
  console.log('🎉 ¡Configuración completada!\n');
  console.log('   Ahora podés ejecutar la aplicación con:');
  console.log('   npm start\n');
}

main().catch((e) => {
  err('Error fatal: ' + e.message);
  process.exit(1);
});
