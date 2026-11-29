// ===== GESTION DE LECTORES =====
// datos de ejemplo mientras no hay base de datos

let tipos = [
    { nombre: 'Estudiante', maxLibros: 3, dias: 7 },
    { nombre: 'Docente', maxLibros: 5, dias: 15 },
    { nombre: 'Externo', maxLibros: 2, dias: 5 }
];

let lectores = [
    { cedula: '0912345678', nombres: 'Ana', apellidos: 'Torres', fechaNacimiento: '2004-03-15', correo: 'ana.torres@gmail.com', telefono: '0991234567', ciudad: 'Guayaquil', direccion: 'Cdla. Alborada 5ta etapa', tipo: 'Estudiante', estado: 'Activo' },
    { cedula: '0923456789', nombres: 'Carlos', apellidos: 'Mendoza', fechaNacimiento: '1985-07-02', correo: 'cmendoza@hotmail.com', telefono: '0987654321', ciudad: 'Guayaquil', direccion: 'Av. 9 de Octubre y Boyaca', tipo: 'Docente', estado: 'Activo' },
    { cedula: '0934567890', nombres: 'Maria', apellidos: 'Lopez', fechaNacimiento: '2003-11-20', correo: 'maria.lopez@gmail.com', telefono: '0961234567', ciudad: 'Duran', direccion: 'Cdla. El Recreo', tipo: 'Estudiante', estado: 'Activo' },
    { cedula: '0945678901', nombres: 'Luis', apellidos: 'Vera', fechaNacimiento: '1990-01-09', correo: 'luis.vera@yahoo.com', telefono: '0976543210', ciudad: 'Guayaquil', direccion: 'Sauces 8', tipo: 'Externo', estado: 'Suspendido' }
];

let lectorEditando = -1;


// llena el select de tipos de lector
function llenarTipos() {
    const select = document.getElementById('tipoLector');
    select.innerHTML = '<option value="">Seleccione un tipo</option>';
    tipos.forEach(function (tipo) {
        select.innerHTML += `<option value="${tipo.nombre}">${tipo.nombre}</option>`;
    });
}

function colorEstado(estado) {
    if (estado === 'Activo') return 'bg-success';
    if (estado === 'Suspendido') return 'bg-danger';
    return 'bg-secondary';
}


/* ---------- LECTORES ---------- */

const formLector = document.getElementById('formLector');

// solo dejamos escribir numeros en cedula y telefono
document.getElementById('cedula').addEventListener('input', function () {
    this.value = this.value.replace(/[^0-9]/g, '');
});
document.getElementById('telefono').addEventListener('input', function () {
    this.value = this.value.replace(/[^0-9]/g, '');
});

formLector.addEventListener('submit', function (event) {
    event.preventDefault();

    const lector = {
        cedula: document.getElementById('cedula').value.trim(),
        nombres: document.getElementById('nombres').value.trim(),
        apellidos: document.getElementById('apellidos').value.trim(),
        fechaNacimiento: document.getElementById('fechaNacimiento').value,
        correo: document.getElementById('correo').value.trim(),
        telefono: document.getElementById('telefono').value.trim(),
        ciudad: document.getElementById('ciudad').value.trim(),
        direccion: document.getElementById('direccion').value.trim(),
        tipo: document.getElementById('tipoLector').value,
        estado: document.getElementById('estadoLector').value
    };

    // validaciones
    if (!lector.cedula || !lector.nombres || !lector.apellidos || !lector.fechaNacimiento ||
        !lector.correo || !lector.telefono || !lector.ciudad || !lector.direccion || !lector.tipo) {
        mostrarMensaje('mensajeLector', 'Por favor, completa todos los campos.', 'danger');
        return;
    }

    if (lector.cedula.length !== 10) {
        mostrarMensaje('mensajeLector', 'La cedula debe tener 10 digitos.', 'danger');
        return;
    }

    if (!validarCorreo(lector.correo)) {
        mostrarMensaje('mensajeLector', 'Ingresa un correo electronico valido.', 'danger');
        return;
    }

    if (lector.telefono.length !== 10) {
        mostrarMensaje('mensajeLector', 'El telefono debe tener 10 digitos.', 'danger');
        return;
    }

    const repetido = lectores.some(function (l, indice) {
        return l.cedula === lector.cedula && indice !== lectorEditando;
    });
    if (repetido) {
        mostrarMensaje('mensajeLector', 'Ya existe un lector con esa cedula.', 'danger');
        return;
    }

    if (lectorEditando === -1) {
        lectores.push(lector);
        mostrarMensaje('mensajeLector', 'Lector registrado correctamente.', 'success');
    } else {
        lectores[lectorEditando] = lector;
        mostrarMensaje('mensajeLector', 'Lector actualizado correctamente.', 'success');
    }

    cancelarEdicionLector();
    mostrarLectores();
});

function mostrarLectores() {
    const tabla = document.getElementById('tablaLectores');
    const texto = document.getElementById('buscarLector').value.toLowerCase();
    const filtro = document.getElementById('filtroEstadoLector').value;
    let contador = 0;

    tabla.innerHTML = '';

    lectores.forEach(function (lector, indice) {
        const datos = (lector.cedula + ' ' + lector.nombres + ' ' + lector.apellidos).toLowerCase();

        // si no coincide con la busqueda o con el estado lo saltamos
        if (!datos.includes(texto)) return;
        if (filtro !== 'Todos' && lector.estado !== filtro) return;

        contador++;

        tabla.innerHTML += `
            <tr>
                <td>${contador}</td>
                <td>${lector.cedula}</td>
                <td>${lector.nombres} ${lector.apellidos}</td>
                <td>${lector.correo}</td>
                <td>${lector.telefono}</td>
                <td>${lector.tipo}</td>
                <td><span class="badge ${colorEstado(lector.estado)}">${lector.estado}</span></td>
                <td>
                    <button class="btn btn-info btn-sm" onclick="verLector(${indice})">Ver</button>
                    <button class="btn btn-warning btn-sm" onclick="editarLector(${indice})">Editar</button>
                    <button class="btn btn-danger btn-sm" onclick="eliminarLector(${indice})">Eliminar</button>
                </td>
            </tr>`;
    });

    document.getElementById('sinLectores').style.display = contador === 0 ? 'block' : 'none';
}

// muestra todos los datos en el modal
function verLector(indice) {
    const lector = lectores[indice];

    document.getElementById('detalleLector').innerHTML = `
        <p><strong>Cedula:</strong> ${lector.cedula}</p>
        <p><strong>Nombre:</strong> ${lector.nombres} ${lector.apellidos}</p>
        <p><strong>Fecha de nacimiento:</strong> ${lector.fechaNacimiento}</p>
        <p><strong>Correo:</strong> ${lector.correo}</p>
        <p><strong>Telefono:</strong> ${lector.telefono}</p>
        <p><strong>Direccion:</strong> ${lector.direccion}, ${lector.ciudad}</p>
        <p><strong>Tipo de lector:</strong> ${lector.tipo}</p>
        <p><strong>Estado:</strong> ${lector.estado}</p>`;

    bootstrap.Modal.getOrCreateInstance(document.getElementById('modalLector')).show();
}

function editarLector(indice) {
    const lector = lectores[indice];

    document.getElementById('cedula').value = lector.cedula;
    document.getElementById('nombres').value = lector.nombres;
    document.getElementById('apellidos').value = lector.apellidos;
    document.getElementById('fechaNacimiento').value = lector.fechaNacimiento;
    document.getElementById('correo').value = lector.correo;
    document.getElementById('telefono').value = lector.telefono;
    document.getElementById('ciudad').value = lector.ciudad;
    document.getElementById('direccion').value = lector.direccion;
    document.getElementById('tipoLector').value = lector.tipo;
    document.getElementById('estadoLector').value = lector.estado;

    lectorEditando = indice;
    document.getElementById('btnGuardarLector').textContent = 'Actualizar lector';
    document.getElementById('btnCancelarLector').classList.remove('d-none');
    document.getElementById('mensajeLector').className = '';
    document.getElementById('mensajeLector').textContent = '';

    irAPestana('registro-tab');
}

function cancelarEdicionLector() {
    formLector.reset();
    lectorEditando = -1;
    document.getElementById('btnGuardarLector').textContent = 'Guardar lector';
    document.getElementById('btnCancelarLector').classList.add('d-none');
}

function eliminarLector(indice) {
    const lector = lectores[indice];
    if (confirm('Seguro que deseas eliminar a ' + lector.nombres + ' ' + lector.apellidos + '?')) {
        lectores.splice(indice, 1);
        mostrarLectores();
    }
}


/* ---------- TIPOS DE LECTOR ---------- */

document.getElementById('formTipo').addEventListener('submit', function (event) {
    event.preventDefault();

    const nombre = document.getElementById('nombreTipo').value.trim();
    const maxLibros = document.getElementById('maxLibros').value;
    const dias = document.getElementById('diasPrestamo').value;

    if (!nombre || !maxLibros || !dias) {
        mostrarMensaje('mensajeTipo', 'Por favor, completa todos los campos.', 'danger');
        return;
    }

    if (maxLibros <= 0 || dias <= 0) {
        mostrarMensaje('mensajeTipo', 'Los valores deben ser mayores a 0.', 'danger');
        return;
    }

    tipos.push({ nombre: nombre, maxLibros: maxLibros, dias: dias });
    this.reset();
    mostrarMensaje('mensajeTipo', 'Tipo de lector agregado.', 'success');
    mostrarTipos();
    llenarTipos();
});

function mostrarTipos() {
    const tabla = document.getElementById('tablaTipos');
    tabla.innerHTML = '';

    tipos.forEach(function (tipo, indice) {
        tabla.innerHTML += `
            <tr>
                <td>${indice + 1}</td>
                <td>${tipo.nombre}</td>
                <td>${tipo.maxLibros}</td>
                <td>${tipo.dias}</td>
                <td><button class="btn btn-danger btn-sm" onclick="eliminarTipo(${indice})">Eliminar</button></td>
            </tr>`;
    });
}

function eliminarTipo(indice) {
    if (confirm('Seguro que deseas eliminar este tipo de lector?')) {
        tipos.splice(indice, 1);
        mostrarTipos();
        llenarTipos();
    }
}


// estado inicial
llenarTipos();
mostrarLectores();
mostrarTipos();
