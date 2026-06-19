import { app, BrowserWindow } from 'electron';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow;
let javaProcess;

function startBackend() {
  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
  // In dev mode, load from the target directory. When packaged, load from resources.
  const jarPath = isDev 
    ? path.resolve(__dirname, '../backend/target/backend-0.0.1-SNAPSHOT.jar')
    : path.join(process.resourcesPath, 'backend.jar');

  console.log('Spawning Spring Boot Backend: ' + jarPath);
  
  javaProcess = spawn('java', ['-jar', jarPath]);

  javaProcess.stdout.on('data', (data) => {
    console.log(`[Backend]: ${data}`);
  });

  javaProcess.stderr.on('data', (data) => {
    console.error(`[Backend ERROR]: ${data}`);
  });

  javaProcess.on('close', (code) => {
    console.log(`Backend process exited with code ${code}`);
  });
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 830,
    title: 'chatXsecure Terminal',
    icon: path.join(__dirname, 'src/assets/logo.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
    }
  });

  mainWindow.removeMenu(); // Remove the default menu bar for a cleaner UI

  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, 'dist/index.html'));
  }

  mainWindow.on('closed', function () {
    mainWindow = null;
  });
}

app.on('ready', () => {
  startBackend();
  createWindow();
});

app.on('window-all-closed', function () {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('will-quit', () => {
  if (javaProcess) {
    console.log('Terminating backend process...');
    // Kill the spawned java backend process on quit
    javaProcess.kill();
  }
});
