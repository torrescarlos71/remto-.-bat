const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const app = express();
const port = 3000;

// Configuración para leer JSON
app.use(express.json());
app.use(express.static(__dirname)); // Sirve tus archivos HTML, CSS, JS

// Conexión a la Base de Datos SQLite
const db = new sqlite3.Database('./trabajos.db', (err) => {
    if (err) console.error(err.message);
    console.log('Conectado a la base de datos local.');
});

// Crear tabla si no existe
db.run(`CREATE TABLE IF NOT EXISTS remitos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    numero_remito TEXT,
    fecha TEXT,
    cliente TEXT,
    metodo_pago TEXT,
    observaciones TEXT,
    total REAL
)`);

// Ruta para guardar un remito
app.post('/guardar-remito', (req, res) => {
    const { numero, fecha, cliente, pago, obs, total } = req.body;
    const sql = `INSERT INTO remitos (numero_remito, fecha, cliente, metodo_pago, observaciones, total) 
                 VALUES (?, ?, ?, ?, ?, ?)`;
    
    db.run(sql, [numero, fecha, cliente, pago, obs, total], function(err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ id: this.lastID, message: 'Remito guardado en base de datos' });
    });
});

// Ruta para ver historial (opcional por ahora)
app.get('/historial', (req, res) => {
    db.all("SELECT * FROM remitos ORDER BY id DESC", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.listen(port, () => {
    console.log(`Servidor corriendo en http://localhost:${port}`);
});