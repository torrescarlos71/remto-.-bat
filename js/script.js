/**
 * script.js - Versión optimizada para Electron
 */

// 1. SETEO DE FECHA AUTOMÁTICA
document.getElementById('fecha-actual').innerText = new Date().toLocaleDateString();

// 2. CONTROL DE NUMERACIÓN (Persistente)
// Mantenemos el localStorage para el correlativo rápido
let nroRemito = parseInt(localStorage.getItem('ultimoRemito')) || 1;

function actualizarNumeroVisual() {
    const numeroFormateado = "0001-" + String(nroRemito).padStart(6, '0');
    document.getElementById('num-remito').innerText = numeroFormateado;
}
actualizarNumeroVisual();

// 3. REFERENCIAS
const btnAdd = document.getElementById('add-item-btn');
const btnClear = document.getElementById('clear-btn');
const tableBody = document.getElementById('items-body');

// 4. AGREGAR FILA
function agregarFila() {
    const tr = document.createElement('tr');
    tr.innerHTML = `
        <td class="col-cant"><input type="number" class="row-input input-cant" value="1" min="1"></td>
        <td class="col-desc"><input type="text" class="row-input input-desc" placeholder="Descripción..."></td>
        <td class="col-precio">
            <div style="display: flex; align-items: center; gap: 5px;">
                <span>$</span>
                <input type="number" class="row-input input-precio" value="0" step="0.01" style="flex: 1;">
            </div>
        </td>
        <td class="col-total-fila" style="white-space: nowrap;">$ <span class="subtotal">0.00</span></td>
    `;
    tableBody.appendChild(tr);

    const inputCant = tr.querySelector('.input-cant');
    const inputPrecio = tr.querySelector('.input-precio');

    inputCant.addEventListener('input', calcularTotales);
    inputPrecio.addEventListener('input', calcularTotales);

    calcularTotales();
}

// 5. CÁLCULO DE TOTALES
function calcularTotales() {
    let granTotal = 0;
    const filas = tableBody.querySelectorAll('tr');

    filas.forEach(fila => {
        const cant = parseFloat(fila.querySelector('.input-cant').value) || 0;
        const precio = parseFloat(fila.querySelector('.input-precio').value) || 0;
        const subtotal = cant * precio;
        
        fila.querySelector('.subtotal').innerText = subtotal.toLocaleString('es-AR', { 
            minimumFractionDigits: 2, 
            maximumFractionDigits: 2 
        });
        
        granTotal += subtotal;
    });

    document.getElementById('gran-total').innerText = "$ " + granTotal.toLocaleString('es-AR', { 
        minimumFractionDigits: 2, 
        maximumFractionDigits: 2 
    });
}

// 6. FUNCIÓN PARA GUARDAR EN BASE DE DATOS (VIA ELECTRON API)
async function guardarEnBaseDeDatos() {
    // Limpiamos el total para que sea un número puro antes de enviar
    const totalTexto = document.getElementById('gran-total').innerText;
    const totalNumero = parseFloat(totalTexto.replace('$', '').replace(/\./g, '').replace(',', '.').trim());

    const datosRemito = {
        numero: document.getElementById('num-remito').innerText,
        fecha: document.getElementById('fecha-actual').innerText,
        cliente: document.getElementById('cliente-nombre').value || "Consumidor Final",
        pago: document.getElementById('metodo-pago').value,
        obs: document.getElementById('cliente-obs').value,
        total: totalNumero
    };

    try {
        // Invocamos la función que expusimos en preload.js
        const resultado = await window.api.guardarRemito(datosRemito);
        console.log("Éxito:", resultado.message);
    } catch (error) {
        console.error("Error al guardar en SQLite:", error);
        alert("Error crítico: No se pudo guardar el remito en la base de datos local.");
    }
}

// 7. LÓGICA DE IMPRESIÓN Y GUARDADO
// Usamos el evento de impresión para disparar el guardado automático
window.onafterprint = async () => {
    await guardarEnBaseDeDatos();
    nroRemito++;
    localStorage.setItem('ultimoRemito', nroRemito);
    actualizarNumeroVisual();
};

// 8. BOTÓN LIMPIAR
btnClear.addEventListener('click', () => {
    if (confirm('¿Deseas vaciar el remito?')) {
        tableBody.innerHTML = ''; 
        document.getElementById('cliente-nombre').value = '';
        document.getElementById('cliente-obs').value = '';
        document.getElementById('metodo-pago').selectedIndex = 0;
        agregarFila();
        calcularTotales();
    }
});

// 9. INICIO
btnAdd.addEventListener('click', agregarFila);
agregarFila();