// ===== USUARIOS Y SEGURIDAD =====
// basado en el registro con pestanas que hicimos en clase

let usuarios = [
    { nombre: 'Administrador General', usuario: 'admin', correo: 'admin@biblioteca.com', rol: 'Administrador', estado: 'Activo', contrasena: 'admin123' },
    { nombre: 'Andrea Salazar', usuario: 'bibliotecario', correo: 'andrea.salazar@biblioteca.com', rol: 'Bibliotecario', estado: 'Activo', contrasena: 'biblio123' },
    { nombre: 'Jose Castro', usuario: 'jcastro', correo: 'jose.castro@biblioteca.com', rol: 'Asistente', estado: 'Inactivo', contrasena: 'asist123' }
];

let usuarioEditando = -1;

const formUsuario = document.getElementById('formUsuario');

formUsuario.addEventListener('submit', function (event) {
    event.preventDefault(); // evita el envio del formulario

    // obtener los valores de los campos
    const nombre = document.getElementById('nombreUsuario').value.trim();
    const usuario = document.getElementById('usuario').value.trim().toLowerCase();
    const correo = document.getElementById('correoUsuario').value.trim();
    const rol = document.getElementById('rolUsuario').value;
    const estado = document.getElementById('estadoUsuario').value;
    const contrasena = document.getElementById('contrasena').value;
    const confirmarContrasena = document.getElementById('confirmarContrasena').value;

    // validaciones
    if (!nombre || !usuario || !correo || !rol || !contrasena || !confirmarContrasena) {
        mostrarMensaje('mensajeUsuario', 'Por favor, completa todos los campos.', 'danger');
        return;
    }

    if (!validarCorreo(correo)) {
        mostrarMensaje('mensajeUsuario', 'Ingresa un correo electronico valido.', 'danger');
        return;
    }

    if (contrasena.length < 6) {
        mostrarMensaje('mensajeUsuario', 'La contrasena debe tener minimo 6 caracteres.', 'danger');
        return;
    }

    if (contrasena !== confirmarContrasena) {
        mostrarMensaje('mensajeUsuario', 'Las contrasenas no coinciden.', 'danger');
        return;
    }

    const repetido = usuarios.some(function (u, indice) {
        return u.usuario === usuario && indice !== usuarioEditando;
    });
    if (repetido) {
        mostrarMensaje('mensajeUsuario', 'Ese nombre de usuario ya existe.', 'danger');
        return;
    }

    // crear el objeto usuario
    const nuevoUsuario = {
        nombre: nombre,
        usuario: usuario,
        correo: correo,
        rol: rol,
        estado: estado,
        contrasena: contrasena
    };

    if (usuarioEditando === -1) {
        usuarios.push(nuevoUsuario);
        mostrarMensaje('mensajeUsuario', 'Usuario registrado correctamente.', 'success');
    } else {
        usuarios[usuarioEditando] = nuevoUsuario;
        mostrarMensaje('mensajeUsuario', 'Usuario actualizado correctamente.', 'success');
    }

    cancelarEdicionUsuario();
    mostrarUsuarios();
});

function mostrarUsuarios() {
    const tabla = document.getElementById('tablaUsuarios');
    const texto = document.getElementById('buscarUsuario').value.toLowerCase();
    let contador = 0;

    tabla.innerHTML = '';

    usuarios.forEach(function (usuario, indice) {
        const datos = (usuario.nombre + ' ' + usuario.usuario + ' ' + usuario.rol).toLowerCase();
        if (!datos.includes(texto)) return;
        contador++;

        const colorEstado = usuario.estado === 'Activo' ? 'bg-success' : 'bg-secondary';

        tabla.innerHTML += `
            <tr>
                <td>${contador}</td>
                <td>${usuario.nombre}</td>
                <td>${usuario.usuario}</td>
                <td>${usuario.correo}</td>
                <td>${usuario.rol}</td>
                <td><span class="badge ${colorEstado}">${usuario.estado}</span></td>
                <td>
                    <button class="btn btn-warning btn-sm" onclick="editarUsuario(${indice})">Editar</button>
                    <button class="btn btn-danger btn-sm" onclick="eliminarUsuario(${indice})">Eliminar</button>
                </td>
            </tr>`;
    });

    // mostrar u ocultar el mensaje de "no existen usuarios"
    document.getElementById('sinUsuarios').style.display = contador === 0 ? 'block' : 'none';
}

function editarUsuario(indice) {
    const usuario = usuarios[indice];

    document.getElementById('nombreUsuario').value = usuario.nombre;
    document.getElementById('usuario').value = usuario.usuario;
    document.getElementById('correoUsuario').value = usuario.correo;
    document.getElementById('rolUsuario').value = usuario.rol;
    document.getElementById('estadoUsuario').value = usuario.estado;
    // la contrasena no se muestra, toca volver a escribirla

    usuarioEditando = indice;
    document.getElementById('btnGuardarUsuario').textContent = 'Actualizar usuario';
    document.getElementById('btnCancelarUsuario').classList.remove('d-none');
    mostrarMensaje('mensajeUsuario', 'Para actualizar vuelve a escribir la contrasena.', 'info');

    irAPestana('registro-tab');
}

function cancelarEdicionUsuario() {
    formUsuario.reset();
    usuarioEditando = -1;
    document.getElementById('btnGuardarUsuario').textContent = 'Registrar usuario';
    document.getElementById('btnCancelarUsuario').classList.add('d-none');
}

function eliminarUsuario(indice) {
    // el admin principal no se deberia borrar
    if (usuarios[indice].usuario === 'admin') {
        alert('No se puede eliminar el usuario administrador principal.');
        return;
    }

    if (confirm('Seguro que deseas eliminar al usuario ' + usuarios[indice].usuario + '?')) {
        usuarios.splice(indice, 1);
        mostrarUsuarios();
    }
}

function guardarPermisos() {
    mostrarMensaje('mensajePermisos', 'Permisos guardados correctamente.', 'success');
}


// estado inicial
mostrarUsuarios();
