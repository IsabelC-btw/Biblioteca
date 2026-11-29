// ===== RESERVAS Y MULTAS =====
// por ahora todo en arreglos, sin base de datos

const lectores = ['Ana Torres', 'Carlos Mendoza', 'Maria Lopez', 'Luis Vera'];
const libros = ['Huasipungo', 'La casa de los espiritus', 'El amor en los tiempos del colera', 'Breve historia del tiempo'];

let reservas = [
    { lector: 'Luis Vera', libro: 'Huasipungo', fecha: '2026-11-22', estado: 'Activa' },
    { lector: 'Ana Torres', libro: 'Breve historia del tiempo', fecha: '2026-11-15', estado: 'Atendida' },
    { lector: 'Carlos Mendoza', libro: 'La casa de los espiritus', fecha: '2026-11-12', estado: 'Cancelada' }
];

let multas = [
    { numero: 1, lector: 'Ana Torres', motivo: 'Retraso en devolucion', dias: 7, total: 3.50, pagado: 0 },
    { numero: 2, lector: 'Luis Vera', motivo: 'Libro en mal estado', dias: 0, total: 5.00, pagado: 2.00 }
];

let pagos = [
    { numeroMulta: 2, lector: 'Luis Vera', fecha: '2026-11-20', forma: 'Efectivo', monto: 2.00 }
];

let siguienteMulta = 3;


/* ---------- funciones de apoyo ---------- */

function llenarSelects() {
    const selectLectorReserva = document.getElementById('lectorReserva');
    const selectLibro = document.getElementById('libroReserva');
    const selectLectorMulta = document.getElementById('lectorMulta');

    selectLectorReserva.innerHTML = '<option value="">Seleccione un lector</option>';
    selectLectorMulta.innerHTML = '<option value="">Seleccione un lector</option>';
    lectores.forEach(function (lector) {
        selectLectorReserva.innerHTML += `<option value="${lector}">${lector}</option>`;
        selectLectorMulta.innerHTML += `<option value="${lector}">${lector}</option>`;
    });

    selectLibro.innerHTML = '<option value="">Seleccione un libro</option>';
    libros.forEach(function (libro) {
        selectLibro.innerHTML += `<option value="${libro}">${libro}</option>`;
    });
}

function colorReserva(estado) {
    if (estado === 'Activa') return 'bg-success';
    if (estado === 'Atendida') return 'bg-primary';
    return 'bg-secondary';
}

// saldo que le falta pagar de una multa
// (se redondea a 2 decimales porque js a veces da cosas como 0.0000001)
function saldoMulta(multa) {
    return Math.round((multa.total - multa.pagado) * 100) / 100;
}


/* ---------- RESERVAS ---------- */

const formReserva = document.getElementById('formReserva');

formReserva.addEventListener('submit', function (event) {
    event.preventDefault();

    const lector = document.getElementById('lectorReserva').value;
    const libro = document.getElementById('libroReserva').value;
    const fecha = document.getElementById('fechaReserva').value;

    if (!lector || !libro || !fecha) {
        mostrarMensaje('mensajeReserva', 'Por favor, completa todos los campos.', 'danger');
        return;
    }

    // un lector no puede tener dos reservas activas del mismo libro
    const repetida = reservas.some(function (r) {
        return r.lector === lector && r.libro === libro && r.estado === 'Activa';
    });
    if (repetida) {
        mostrarMensaje('mensajeReserva', 'Este lector ya tiene una reserva activa de ese libro.', 'danger');
        return;
    }

    reservas.push({ lector: lector, libro: libro, fecha: fecha, estado: 'Activa' });
    mostrarMensaje('mensajeReserva', 'Reserva creada correctamente.', 'success');

    formReserva.reset();
    document.getElementById('fechaReserva').value = fechaHoy();
    mostrarReservas();
});

function mostrarReservas() {
    const tabla = document.getElementById('tablaReservas');
    const filtro = document.getElementById('filtroReserva').value;
    let contador = 0;

    tabla.innerHTML = '';

    reservas.forEach(function (reserva, indice) {
        if (filtro !== 'Todos' && reserva.estado !== filtro) return;
        contador++;

        // solo las reservas activas se pueden atender o cancelar
        let botones = '';
        if (reserva.estado === 'Activa') {
            botones = `
                <button class="btn btn-primary btn-sm" onclick="atenderReserva(${indice})">Atender</button>
                <button class="btn btn-warning btn-sm" onclick="cancelarReserva(${indice})">Cancelar</button>`;
        }

        tabla.innerHTML += `
            <tr>
                <td>${contador}</td>
                <td>${reserva.lector}</td>
                <td>${reserva.libro}</td>
                <td>${reserva.fecha}</td>
                <td><span class="badge ${colorReserva(reserva.estado)}">${reserva.estado}</span></td>
                <td>
                    ${botones}
                    <button class="btn btn-danger btn-sm" onclick="eliminarReserva(${indice})">Eliminar</button>
                </td>
            </tr>`;
    });

    document.getElementById('sinReservas').style.display = contador === 0 ? 'block' : 'none';
}

function atenderReserva(indice) {
    reservas[indice].estado = 'Atendida';
    mostrarReservas();
}

function cancelarReserva(indice) {
    if (confirm('Seguro que deseas cancelar esta reserva?')) {
        reservas[indice].estado = 'Cancelada';
        mostrarReservas();
    }
}

function eliminarReserva(indice) {
    if (confirm('Seguro que deseas eliminar esta reserva?')) {
        reservas.splice(indice, 1);
        mostrarReservas();
    }
}


/* ---------- MULTAS ---------- */

// calcula el total automaticamente cuando se escriben los valores
function calcularMulta() {
    const dias = Number(document.getElementById('diasAtraso').value);
    const valorDia = Number(document.getElementById('valorDia').value);
    const adicional = Number(document.getElementById('valorAdicional').value);

    const total = dias * valorDia + adicional;
    document.getElementById('totalMulta').value = total.toFixed(2);
}

const formMulta = document.getElementById('formMulta');

formMulta.addEventListener('submit', function (event) {
    event.preventDefault();

    const lector = document.getElementById('lectorMulta').value;
    const motivo = document.getElementById('motivoMulta').value;
    const dias = Number(document.getElementById('diasAtraso').value);
    const total = Number(document.getElementById('totalMulta').value);

    if (!lector) {
        mostrarMensaje('mensajeMulta', 'Selecciona el lector.', 'danger');
        return;
    }

    if (dias < 0 || total <= 0) {
        mostrarMensaje('mensajeMulta', 'El total de la multa debe ser mayor a 0.', 'danger');
        return;
    }

    multas.push({
        numero: siguienteMulta,
        lector: lector,
        motivo: motivo,
        dias: dias,
        total: total,
        pagado: 0
    });
    siguienteMulta++;

    mostrarMensaje('mensajeMulta', 'Multa registrada por $' + total.toFixed(2) + '.', 'success');
    formMulta.reset();
    calcularMulta();
    mostrarMultas();
    llenarMultasPendientes();
});

function mostrarMultas() {
    const tabla = document.getElementById('tablaMultas');
    let saldoTotal = 0;

    tabla.innerHTML = '';

    multas.forEach(function (multa, indice) {
        const saldo = saldoMulta(multa);
        saldoTotal += saldo;

        let estado = '<span class="badge bg-success">Pagada</span>';
        let botonPagar = '';
        if (saldo > 0) {
            estado = '<span class="badge bg-danger">Pendiente</span>';
            botonPagar = `<button class="btn btn-success btn-sm" onclick="pagarMulta(${indice})">Pagar</button>`;
        }

        tabla.innerHTML += `
            <tr>
                <td>${multa.numero}</td>
                <td>${multa.lector}</td>
                <td>${multa.motivo}</td>
                <td>${multa.dias}</td>
                <td>$${multa.total.toFixed(2)}</td>
                <td>$${multa.pagado.toFixed(2)}</td>
                <td>$${saldo.toFixed(2)}</td>
                <td>${estado}</td>
                <td>
                    ${botonPagar}
                    <button class="btn btn-danger btn-sm" onclick="eliminarMulta(${indice})">Eliminar</button>
                </td>
            </tr>`;
    });

    document.getElementById('saldoPendiente').textContent = saldoTotal.toFixed(2);
    document.getElementById('sinMultas').style.display = multas.length === 0 ? 'block' : 'none';
}

function eliminarMulta(indice) {
    if (confirm('Seguro que deseas eliminar la multa No. ' + multas[indice].numero + '?')) {
        const numero = multas[indice].numero;
        multas.splice(indice, 1);

        // tambien se borran los pagos de esa multa
        pagos = pagos.filter(function (p) {
            return p.numeroMulta !== numero;
        });

        mostrarMultas();
        llenarMultasPendientes();
        mostrarPagos();
    }
}

// boton pagar: va a la pestana de pagos con la multa escogida
function pagarMulta(indice) {
    document.getElementById('multaPago').value = indice;
    document.getElementById('montoPago').value = saldoMulta(multas[indice]).toFixed(2);
    irAPestana('pagos-tab');
}


/* ---------- PAGOS ---------- */

function llenarMultasPendientes() {
    const select = document.getElementById('multaPago');
    select.innerHTML = '<option value="">Seleccione una multa</option>';

    multas.forEach(function (multa, indice) {
        const saldo = saldoMulta(multa);
        if (saldo > 0) {
            select.innerHTML += `<option value="${indice}">No. ${multa.numero} - ${multa.lector} - saldo $${saldo.toFixed(2)}</option>`;
        }
    });
}

const formPago = document.getElementById('formPago');

formPago.addEventListener('submit', function (event) {
    event.preventDefault();

    const indice = document.getElementById('multaPago').value;
    const monto = Number(document.getElementById('montoPago').value);
    const fecha = document.getElementById('fechaPago').value;
    const forma = document.getElementById('formaPago').value;

    if (indice === '' || !fecha) {
        mostrarMensaje('mensajePago', 'Selecciona la multa y la fecha del pago.', 'danger');
        return;
    }

    const multa = multas[indice];
    const saldo = saldoMulta(multa);

    if (monto <= 0) {
        mostrarMensaje('mensajePago', 'El monto debe ser mayor a 0.', 'danger');
        return;
    }

    // no puede pagar mas de lo que debe
    if (monto > saldo) {
        mostrarMensaje('mensajePago', 'El monto no puede ser mayor al saldo ($' + saldo.toFixed(2) + ').', 'danger');
        return;
    }

    multa.pagado += monto;
    pagos.push({ numeroMulta: multa.numero, lector: multa.lector, fecha: fecha, forma: forma, monto: monto });

    const nuevoSaldo = saldoMulta(multa);
    if (nuevoSaldo === 0) {
        mostrarMensaje('mensajePago', 'Pago registrado. La multa quedo pagada por completo.', 'success');
    } else {
        mostrarMensaje('mensajePago', 'Pago registrado. Saldo pendiente: $' + nuevoSaldo.toFixed(2), 'success');
    }

    formPago.reset();
    document.getElementById('fechaPago').value = fechaHoy();
    mostrarMultas();
    llenarMultasPendientes();
    mostrarPagos();
});

function mostrarPagos() {
    const tabla = document.getElementById('tablaPagos');
    tabla.innerHTML = '';

    pagos.forEach(function (pago, indice) {
        tabla.innerHTML += `
            <tr>
                <td>${indice + 1}</td>
                <td>${pago.numeroMulta}</td>
                <td>${pago.lector}</td>
                <td>${pago.fecha}</td>
                <td>${pago.forma}</td>
                <td>$${pago.monto.toFixed(2)}</td>
                <td><button class="btn btn-danger btn-sm" onclick="eliminarPago(${indice})">Eliminar</button></td>
            </tr>`;
    });

    document.getElementById('sinPagos').style.display = pagos.length === 0 ? 'block' : 'none';
}

// si se borra un pago, ese valor se le vuelve a sumar al saldo de la multa
function eliminarPago(indice) {
    if (confirm('Seguro que deseas eliminar este pago?')) {
        const pago = pagos[indice];
        const multa = multas.find(function (m) {
            return m.numero === pago.numeroMulta;
        });
        if (multa) {
            multa.pagado -= pago.monto;
        }

        pagos.splice(indice, 1);
        mostrarMultas();
        llenarMultasPendientes();
        mostrarPagos();
    }
}


// estado inicial
llenarSelects();
document.getElementById('fechaReserva').value = fechaHoy();
document.getElementById('fechaPago').value = fechaHoy();
mostrarReservas();
mostrarMultas();
llenarMultasPendientes();
mostrarPagos();
