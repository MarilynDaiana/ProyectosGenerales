import express from 'express';
import Database from 'better-sqlite3';
import cors from 'cors';

const app = express();
const port = 3000;

const db = new Database('inventario.db');

// Tabla con una columna más para la fecha de actualización
db.exec(`
  CREATE TABLE IF NOT EXISTS productos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    cantidad INTEGER DEFAULT 0,
    precio REAL NOT NULL
  )
`);

app.use(cors());
app.use(express.json());

// 1. OBTENER TODOS LOS PRODUCTOS
app.get('/productos', (req, res) => {
  const productos = db.prepare('SELECT * FROM productos').all();
  res.json(productos);
});

// 2. OBTENER UN SOLO PRODUCTO POR ID
app.get('/productos/:id', (req, res) => {
  const { id } = req.params;
  const producto = db.prepare('SELECT * FROM productos WHERE id = ?').get(id);
  
  if (!producto) return res.status(404).json({ error: "Producto no encontrado" });
  res.json(producto);
});

// 3. CREAR UN PRODUCTO (Ahora con datos de POST)
app.post('/productos', (req, res) => {
  const { nombre, descripcion, cantidad, precio } = req.body;
  
  const insert = db.prepare('INSERT INTO productos (nombre, descripcion, cantidad, precio) VALUES (?, ?, ?, ?)');
  const info = insert.run(nombre, descripcion, cantidad, precio);
  
  res.status(201).json({ 
    mensaje: "Creado con éxito", 
    id: info.lastInsertRowid 
  });
});

// 4. ACTUALIZAR UN PRODUCTO
app.put('/productos/:id', (req, res) => {
  const { id } = req.params;
  const { nombre, descripcion, cantidad, precio } = req.body;

  const update = db.prepare(`
    UPDATE productos 
    SET nombre = ?, descripcion = ?, cantidad = ?, precio = ? 
    WHERE id = ?
  `);
  
  const info = update.run(nombre, descripcion, cantidad, precio, id);

  if (info.changes === 0) return res.status(404).json({ error: "No se encontró el producto" });
  res.json({ mensaje: "Producto actualizado" });
});

// 5. BORRAR UN PRODUCTO
app.delete('/productos/:id', (req, res) => {
  const { id } = req.params;
  const info = db.prepare('DELETE FROM productos WHERE id = ?').run(id);

  if (info.changes === 0) return res.status(404).json({ error: "No se encontró el producto" });
  res.json({ mensaje: "Producto eliminado correctamente" });
});

app.listen(port, () => {
  console.log(`🚀 Inventario Backend listo en http://localhost:${port}`);
});