// ===== REPORTES =====
// por ahora solo muestra u oculta las tablas segun el reporte que se escoja

const formReporte = document.getElementById('formReporte');

formReporte.addEventListener('submit', function (event) {
    event.preventDefault();

    const tipo = document.getElementById('tipoReporte').value;
    const desde = document.getElementById('fechaDesde').value;
    const hasta = document.getElementById('fechaHasta').value;

    // si pone las dos fechas, la de inicio no puede ser mayor
    if (desde && hasta && desde > hasta) {
        mostrarMensaje('mensajeReporte', 'La fecha "Desde" no puede ser mayor que la fecha "Hasta".', 'danger');
        return;
    }

    // recorremos todos los reportes y dejamos visible solo el escogido
    const reportes = document.querySelectorAll('.reporte');
    reportes.forEach(function (reporte) {
        if (tipo === 'todos' || reporte.id === tipo) {
            reporte.style.display = 'block';
        } else {
            reporte.style.display = 'none';
        }
    });

    mostrarMensaje('mensajeReporte', 'Reporte generado correctamente.', 'success');
});
