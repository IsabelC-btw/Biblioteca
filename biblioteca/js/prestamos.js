// ===== PRESTAMOS Y DEVOLUCIONES =====
// datos de prueba, despues se van a sacar de la base de datos

const lectores = [
    { cedula: '0912345678', nombre: 'Ana Torres' },
    { cedula: '0923456789', nombre: 'Carlos Mendoza' },
    { cedula: '0934567890', nombre: 'Maria Lopez' },
    { cedula: '0945678901', nombre: 'Luis Vera' }
];

let ejemplares = [
    { codigo: 'EJ-001', titulo: 'Huasipungo', estado: 'Prestado' },
    { codigo: 'EJ-002', titulo: 'Huasipungo', estado: 'Disponible' },
    { codigo: 'EJ-003', titulo: 'La casa de los espiritus', estado: 'Prestado' },
    { codigo: 'EJ-004', titulo: 'El amor en los tiempos del colera', estado: 'Disponible' },
    { codigo: 'EJ-005', titulo: 'Breve historia del tiempo', estado: 'Disponible' }
];

let prestamos = [
    { numero: 1, lector: 'Ana Torres', codigo: 'EJ-001', titulo: 'Huasipungo', fechaPrestamo: '2026-11-10', fechaLimite: '2026-11-17', devuelto: false },
    { numero: 2, lector: 'Carlos Mendoza', codigo: 'EJ-003', titulo: 'La casa de los espiritus', fechaPrestamo: '2026-11-20', fechaLimite: '2026-12-05', devuelto: false },
    { numero: 3, lector: 'Maria Lopez', codigo: 'EJ-004', titulo: 'El amor en los tiempos del colera', fechaPrestamo: '2026-11-01', fechaLimite: '2026-11-08', devuelto: true }
];

let devoluciones = [
    { numeroPrestamo: 3, lector: 'Maria Lopez', titulo: 'El amor en los tiempos del colera', fechaDevolucion: '2026-11-08', diasAtraso: 0, estadoEjemplar: 'Bueno', observacion: 'Sin novedad' }
];

let siguienteNumero = 4; // numero del proximo prestamo
let prestamoEditando = -1;


/* ---------- funciones de apoyo ---------- */

function buscarEjemplar(codigo) {
    return ejemplares.find(function (e) {
        return e.codigo === codigo;
    });
}

// dice si el prestamo esta vigente, vencido o ya se devolvio
function estadoPrestamo(prestamo) {
    if (prestamo.devuelto) return 'Devuelto';
    // las fechas aaaa-mm-dd se pueden comparar como texto
    if (prestamo.fechaLimite < fechaHoy()) return 'Vencido';
    return 'Vigente';
}

function colorEstado(estado) {
    if (estado === 'Vigente') return 'bg-success';
    if (estado === 'Vencido') return 'bg-danger';
    return 'bg-secondary';
}

// cuantos dias hay de una fecha a otra
function diasEntre(fechaInicio, fechaFin) {
    const unDia = 1000 * 60 * 60 * 24;
    return Math.round((new Date(fechaFin) - new Date(fechaInicio)) / unDia);
}

function llenarLectores() {
    const select = document.getElementById('lectorPrestamo');
    select.innerHTML = '<option value="">Seleccione un lector</option>';
    lectores.forEach(function (lector) {
        select.innerHTML += `<option value="${lector.nombre}">${lector.cedula} - ${lector.nombre}</option>`;
    });
}

// solo salen los ejemplares disponibles (y el que se esta editando)
function llenarEjemplares(codigoActual) {
    const select = document.getElementById('ejemplarPrestamo');
    select.innerHTML = '<option value="">Seleccione un ejemplar</option>';
    ejemplares.forEach(function (ejemplar) {
        if (ejemplar.estado === 'Disponible' || ejemplar.codigo === codigoActual) {
            select.innerHTML += `<option value="${ejemplar.codigo}">${ejemplar.codigo} - ${ejemplar.titulo}</option>`;
        }
    });
}

// para la devolucion solo salen los prestamos que no se han devuelto
function llenarPrestamosActivos() {
    const select = document.getElementById('prestamoDevolucion');
    select.innerHTML = '<option value="">Seleccione un prestamo</option>';
    prestamos.forEach(function (prestamo, indice) {
        if (!prestamo.devuelto) {
            select.innerHTML += `<option value="${indice}">No. ${prestamo.numero} - ${prestamo.lector} - ${prestamo.titulo}</option>`;
        }
    });
    mostrarInfoPrestamo();
}

// recarga todo lo que depende de los prestamos
function actualizarTodo() {
    llenarEjemplares('');
    llenarPrestamosActivos();
    mostrarPrestamos();
    mostrarDevoluciones();
}


/* ---------- PRESTAMOS ---------- */

const formPrestamo = document.getElementById('formPrestamo');

formPrestamo.addEventListener('submit', function (event) {
    event.preventDefault();

    const lector = document.getElementById('lectorPrestamo').value;
    const codigo = document.getElementById('ejemplarPrestamo').value;
    const fechaPrestamo = document.getElementById('fechaPrestamo').value;
    const fechaLimite = document.getElementById('fechaLimite').value;

    if (!lector || !codigo || !fechaPrestamo || !fechaLimite) {
        mostrarMensaje('mensajePrestamo', 'Por favor, completa todos los campos.', 'danger');
        return;
    }

    if (fechaLimite <= fechaPrestamo) {
        mostrarMensaje('mensajePrestamo', 'La fecha limite debe ser mayor a la fecha del prestamo.', 'danger');
        return;
    }

    const ejemplar = buscarEjemplar(codigo);

    if (prestamoEditando === -1) {
        // prestamo nuevo
        prestamos.push({
            numero: siguienteNumero,
            lector: lector,
            codigo: codigo,
            titulo: ejemplar.titulo,
            fechaPrestamo: fechaPrestamo,
            fechaLimite: fechaLimite,
            devuelto: false
        });
        siguienteNumero++;
        ejemplar.estado = 'Prestado'; // ya no esta disponible
        mostrarMensaje('mensajePrestamo', 'Prestamo registrado correctamente.', 'success');
    } else {
        const prestamo = prestamos[prestamoEditando];

        // si le cambiaron el ejemplar, el anterior vuelve a quedar disponible
        if (prestamo.codigo !== codigo) {
            buscarEjemplar(prestamo.codigo).estado = 'Disponible';
            ejemplar.estado = 'Prestado';
        }

        prestamo.lector = lector;
        prestamo.codigo = codigo;
        prestamo.titulo = ejemplar.titulo;
        prestamo.fechaPrestamo = fechaPrestamo;
        prestamo.fechaLimite = fechaLimite;
        mostrarMensaje('mensajePrestamo', 'Prestamo actualizado correctamente.', 'success');
    }

    cancelarEdicionPrestamo();
    actualizarTodo();
});

function mostrarPrestamos() {
    const tabla = document.getElementById('tablaPrestamos');
    const texto = document.getElementById('buscarPrestamo').value.toLowerCase();
    const filtro = document.getElementById('filtroPrestamo').value;
    let contador = 0;
    let vigentes = 0;
    let vencidos = 0;
    let devueltos = 0;

    tabla.innerHTML = '';

    prestamos.forEach(function (prestamo, indice) {
        const estado = estadoPrestamo(prestamo);

        // contamos para el resumen de arriba
        if (estado === 'Vigente') vigentes++;
        if (estado === 'Vencido') vencidos++;
        if (estado === 'Devuelto') devueltos++;

        const datos = (prestamo.lector + ' ' + prestamo.titulo).toLowerCase();
        if (!datos.includes(texto)) return;
        if (filtro !== 'Todos' && estado !== filtro) return;

        contador++;

        // si ya se devolvio no tiene sentido editar ni devolver
        let botones = '';
        if (!prestamo.devuelto) {
            botones = `
                <button class="btn btn-success btn-sm" onclick="devolverPrestamo(${indice})">Devolver</button>
                <button class="btn btn-warning btn-sm" onclick="editarPrestamo(${indice})">Editar</button>`;
        }

        tabla.innerHTML += `
            <tr>
                <td>${prestamo.numero}</td>
                <td>${prestamo.lector}</td>
                <td>${prestamo.codigo}</td>
                <td>${prestamo.titulo}</td>
                <td>${prestamo.fechaPrestamo}</td>
                <td>${prestamo.fechaLimite}</td>
                <td><span class="badge ${colorEstado(estado)}">${estado}</span></td>
                <td>
                    ${botones}
                    <button class="btn btn-danger btn-sm" onclick="eliminarPrestamo(${indice})">Eliminar</button>
                </td>
            </tr>`;
    });

    document.getElementById('totalVigentes').textContent = vigentes;
    document.getElementById('totalVencidos').textContent = vencidos;
    document.getElementById('totalDevueltos').textContent = devueltos;
    document.getElementById('sinPrestamos').style.display = contador === 0 ? 'block' : 'none';
}

function editarPrestamo(indice) {
    const prestamo = prestamos[indice];

    // primero llenamos los ejemplares incluyendo el que ya tiene este prestamo
    llenarEjemplares(prestamo.codigo);

    document.getElementById('lectorPrestamo').value = prestamo.lector;
    document.getElementById('ejemplarPrestamo').value = prestamo.codigo;
    document.getElementById('fechaPrestamo').value = prestamo.fechaPrestamo;
    document.getElementById('fechaLimite').value = prestamo.fechaLimite;

    prestamoEditando = indice;
    document.getElementById('btnGuardarPrestamo').textContent = 'Actualizar prestamo';
    document.getElementById('btnCancelarPrestamo').classList.remove('d-none');
    document.getElementById('mensajePrestamo').className = '';
    document.getElementById('mensajePrestamo').textContent = '';

    irAPestana('registro-tab');
}

function cancelarEdicionPrestamo() {
    formPrestamo.reset();
    prestamoEditando = -1;
    document.getElementById('fechaPrestamo').value = fechaHoy();
    document.getElementById('btnGuardarPrestamo').textContent = 'Registrar prestamo';
    document.getElementById('btnCancelarPrestamo').classList.add('d-none');
    llenarEjemplares('');
}

function eliminarPrestamo(indice) {
    const prestamo = prestamos[indice];

    if (confirm('Seguro que deseas eliminar el prestamo No. ' + prestamo.numero + '?')) {
        // si no se habia devuelto, el ejemplar se libera
        if (!prestamo.devuelto) {
            const ejemplar = buscarEjemplar(prestamo.codigo);
            if (ejemplar) ejemplar.estado = 'Disponible';
        }
        prestamos.splice(indice, 1);

        // borramos tambien su devolucion si tenia
        devoluciones = devoluciones.filter(function (d) {
            return d.numeroPrestamo !== prestamo.numero;
        });

        actualizarTodo();
    }
}

// boton devolver de la tabla: nos lleva al formulario con el prestamo ya escogido
function devolverPrestamo(indice) {
    document.getElementById('prestamoDevolucion').value = indice;
    mostrarInfoPrestamo();
    irAPestana('devolucion-tab');
}


/* ---------- DEVOLUCIONES ---------- */

// muestra la fecha limite debajo del select
function mostrarInfoPrestamo() {
    const indice = document.getElementById('prestamoDevolucion').value;
    const info = document.getElementById('infoPrestamo');

    if (indice === '') {
        info.textContent = '';
        return;
    }

    const prestamo = prestamos[indice];
    info.textContent = 'Fecha limite: ' + prestamo.fechaLimite + ' (' + estadoPrestamo(prestamo) + ')';
}

const formDevolucion = document.getElementById('formDevolucion');

formDevolucion.addEventListener('submit', function (event) {
    event.preventDefault();

    const indice = document.getElementById('prestamoDevolucion').value;
    const fechaDevolucion = document.getElementById('fechaDevolucion').value;
    const estadoEjemplar = document.getElementById('estadoDevolucion').value;
    const observacion = document.getElementById('observacion').value.trim();

    if (indice === '' || !fechaDevolucion) {
        mostrarMensaje('mensajeDevolucion', 'Selecciona el prestamo y la fecha de devolucion.', 'danger');
        return;
    }

    const prestamo = prestamos[indice];

    if (fechaDevolucion < prestamo.fechaPrestamo) {
        mostrarMensaje('mensajeDevolucion', 'La fecha de devolucion no puede ser antes del prestamo.', 'danger');
        return;
    }

    // calculamos los dias de atraso
    let diasAtraso = diasEntre(prestamo.fechaLimite, fechaDevolucion);
    if (diasAtraso < 0) {
        diasAtraso = 0;
    }

    prestamo.devuelto = true;

    // el ejemplar vuelve a estar disponible, o a reparacion si vino danado
    const ejemplar = buscarEjemplar(prestamo.codigo);
    if (ejemplar) {
        ejemplar.estado = estadoEjemplar === 'Bueno' ? 'Disponible' : 'En reparacion';
    }

    devoluciones.push({
        numeroPrestamo: prestamo.numero,
        lector: prestamo.lector,
        titulo: prestamo.titulo,
        fechaDevolucion: fechaDevolucion,
        diasAtraso: diasAtraso,
        estadoEjemplar: estadoEjemplar,
        observacion: observacion || 'Ninguna'
    });

    if (diasAtraso > 0) {
        mostrarMensaje('mensajeDevolucion', 'Devolucion registrada con ' + diasAtraso + ' dia(s) de atraso. Registra la multa en el modulo Reservas y multas.', 'warning');
    } else {
        mostrarMensaje('mensajeDevolucion', 'Devolucion registrada correctamente.', 'success');
    }

    formDevolucion.reset();
    document.getElementById('fechaDevolucion').value = fechaHoy();
    actualizarTodo();
});

function mostrarDevoluciones() {
    const tabla = document.getElementById('tablaDevoluciones');
    tabla.innerHTML = '';

    devoluciones.forEach(function (devolucion, indice) {
        // si hay atraso lo ponemos en rojo
        const atraso = devolucion.diasAtraso > 0
            ? `<span class="badge bg-danger">${devolucion.diasAtraso}</span>`
            : '0';

        tabla.innerHTML += `
            <tr>
                <td>${indice + 1}</td>
                <td>${devolucion.numeroPrestamo}</td>
                <td>${devolucion.lector}</td>
                <td>${devolucion.titulo}</td>
                <td>${devolucion.fechaDevolucion}</td>
                <td>${atraso}</td>
                <td>${devolucion.estadoEjemplar}</td>
                <td>${devolucion.observacion}</td>
                <td><button class="btn btn-danger btn-sm" onclick="eliminarDevolucion(${indice})">Eliminar</button></td>
            </tr>`;
    });

    document.getElementById('sinDevoluciones').style.display = devoluciones.length === 0 ? 'block' : 'none';
}

// si se borra una devolucion, el prestamo vuelve a quedar pendiente
function eliminarDevolucion(indice) {
    if (confirm('Seguro que deseas eliminar esta devolucion? El prestamo volvera a quedar pendiente.')) {
        const devolucion = devoluciones[indice];

        const prestamo = prestamos.find(function (p) {
            return p.numero === devolucion.numeroPrestamo;
        });
        if (prestamo) {
            prestamo.devuelto = false;
            const ejemplar = buscarEjemplar(prestamo.codigo);
            if (ejemplar) ejemplar.estado = 'Prestado';
        }

        devoluciones.splice(indice, 1);
        actualizarTodo();
    }
}


// estado inicial
llenarLectores();
document.getElementById('fechaPrestamo').value = fechaHoy();
document.getElementById('fechaDevolucion').value = fechaHoy();
actualizarTodo();
