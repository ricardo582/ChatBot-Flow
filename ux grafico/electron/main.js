import { app, BrowserWindow } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function createWindow() {
    const win = new BrowserWindow({
        width: 1200,
        height: 800,
        webPreferences: {
            nodeIntegration: true,
            contextIsolation: false, // For simplicity in this demo, usually true for security
            preload: path.join(__dirname, 'preload.js')
        },
        // Make it look like a native app (hide default menu bar)
        autoHideMenuBar: true,
        // Add custom icon if available (path.join(__dirname, '../public/icon.png'))
        title: 'ChatBot 2.0'
    });

    // app.isPackaged is true in production builds, false when running from source (electron .)
    const isDev = !app.isPackaged;

    if (isDev) {
        // In development mode, load the Vite dev server
        win.loadURL('http://localhost:5173');
        // Open DevTools for debugging
        // win.webContents.openDevTools();
    } else {
        // In production, load the built index.html
        win.loadFile(path.join(__dirname, '../dist/index.html'));
    }
}

app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
