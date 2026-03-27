import { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [productos, setProductos] = useState([]);
  const [nombre, setNombre] = useState('');
  const [precio, setPrecio] = useState('');
  const [editandoId, setEditandoId] = useState<number | null>(null);

  const URL = 'http://localhost:3000/productos';

  const cargarProductos = async () => {
    const res = await axios.get(URL);
    setProductos(res.data);
  };

  const guardarProducto = async (e: React.FormEvent) => {
    e.preventDefault();
    const datos = { nombre, precio: parseFloat(precio), descripcion: "Producto de Inventario", cantidad: 1 };
    
    if (editandoId) {
      // SI ESTAMOS EDITANDO
      await axios.put(`${URL}/${editandoId}`, datos);
      setEditandoId(null);
    } else {
      // SI ES NUEVO
      await axios.post(URL, datos);
    }
    
    setNombre('');
    setPrecio('');
    cargarProductos();
  };

  const eliminarProducto = async (id: number) => {
    if (confirm("¿Seguro querés eliminarlo?")) {
      await axios.delete(`${URL}/${id}`);
      cargarProductos();
    }
  };

  const prepararEdicion = (p: any) => {
    setEditandoId(p.id);
    setNombre(p.nombre);
    setPrecio(p.precio.toString());
  };

  useEffect(() => { cargarProductos(); }, []);

  return (
    <div className="app-container">
      
      {/* Encabezado Moderno */}
      <div className="header">
        <h1> 📦 Inventario</h1>
      </div>

      {/* Tarjeta del Formulario de Carga/Edición */}
      <div className="form-card">
        <h3>{editandoId ? '📝 Editando Producto' : '➕ Nuevo Producto'}</h3>
        <form onSubmit={guardarProducto}>
          <div className="input-group">
            <input 
              placeholder="Nombre del producto (ej: Teclado Mecánico)" 
              value={nombre} 
              onChange={e => setNombre(e.target.value)} 
              required 
            />
            <input 
              placeholder="Precio ($)" 
              type="number" 
              value={precio} 
              onChange={e => setPrecio(e.target.value)} 
              required 
            />
          </div>
          
          <div className="form-actions">
            <button type="submit" className={editandoId ? 'btn-update' : 'btn-save'}>
              {editandoId ? '💾 Actualizar Cambios' : '➕ Guardar en Stock'}
            </button>
            
            {editandoId && (
              <button className="btn-cancel" type="button" onClick={() => {setEditandoId(null); setNombre(''); setPrecio('');}}>
                ❌ Cancelar
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Sección de la Lista de Productos */}
      <div className="list-section">
        <h2>Lista de Stock Actual</h2>
        
        <div className="product-grid">
          {productos.map((p: any) => (
            <div key={p.id} className="product-card">
              <div className="product-details">
                <b>{p.nombre}</b>
                <span className="product-price">${p.precio.toLocaleString('es-AR')}</span>
              </div>
              
              <div className="card-actions">
                <button className="btn-icon btn-edit-icon" onClick={() => prepararEdicion(p)} title="Editar">✏️</button>
                <button className="btn-icon btn-delete-icon" onClick={() => eliminarProducto(p.id)} title="Eliminar">🗑️</button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

export default App;