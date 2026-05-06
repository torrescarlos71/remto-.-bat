const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

if (require('electron-squirrel-startup')) app.quit();

let mainWindow;
let db;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1100,
        height: 850,
        backgroundColor: '#f1f5f9',
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: false,
            webSecurity: false 
        }
    });

    const htmlPath = path.resolve(__dirname, 'index.html');
    
    mainWindow.loadFile(htmlPath).catch(err => {
        console.error('Error al cargar index.html:', err);
    });

    // ACTIVALA AHORA: Para que cuando abras el .exe veas la consola a la derecha
    // mainWindow.webContents.openDevTools(); 
}

app.whenReady().then(() => {
    try {
        const dbPath = path.join(app.getPath('userData'), 'trabajos.db');
        db = new sqlite3.Database(dbPath);

        db.serialize(() => {
            db.run(`CREATE TABLE IF NOT EXISTS remitos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                numero_remito TEXT,
                fecha TEXT,
                cliente TEXT,
                metodo_pago TEXT,
                observaciones TEXT,
                total REAL
            )`);
        });

        createWindow();
    } catch (error) {
        console.error("Error al iniciar DB:", error);
    }

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
});

// --- COMUNICACIÓN IPC ---
ipcMain.handle('guardar-remito', async (event, datos) => {
    const { numero, fecha, cliente, pago, obs, total } = datos;
    const sql = `INSERT INTO remitos (numero_remito, fecha, cliente, metodo_pago, observaciones, total) VALUES (?, ?, ?, ?, ?, ?)`;
    return new Promise((resolve, reject) => {
        db.run(sql, [numero, fecha, cliente, pago, obs, total], function(err) {
            if (err) reject(err);
            else resolve({ id: this.lastID, success: true });
        });
    });
});

ipcMain.handle('get-historial', async () => {
    return new Promise((resolve, reject) => {
        db.all("SELECT * FROM remitos ORDER BY id DESC", [], (err, rows) => {
            if (err) reject(err);
            else resolve(rows);
        });
    });
});

app.on('window-all-closed', () => {
    if (db) db.close();
    if (process.platform !== 'darwin') app.quit();
});