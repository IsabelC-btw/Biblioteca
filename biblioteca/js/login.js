// usuarios de prueba, cuando haya base de datos se valida alla
const usuariosLogin = [
    { usuario: 'admin', contrasena: 'admin123' },
    { usuario: 'bibliotecario', contrasena: 'biblio123' }
];

const formLogin = document.getElementById('formLogin');

formLogin.addEventListener('submit', function (event) {
    event.preventDefault(); // evita que se recargue la pagina

    const usuario = document.getElementById('usuarioLogin').value.trim();
    const contrasena = document.getElementById('contrasenaLogin').value;

    if (!usuario || !contrasena) {
        mostrarMensaje('mensajeLogin', 'Por favor, ingresa tu usuario y contrasena.', 'danger');
        return;
    }

    // buscamos si existe el usuario con esa contrasena
    const encontrado = usuariosLogin.find(function (u) {
        return u.usuario === usuario && u.contrasena === contrasena;
    });

    if (!encontrado) {
        mostrarMensaje('mensajeLogin', 'Usuario o contrasena incorrectos.', 'danger');
        return;
    }

    mostrarMensaje('mensajeLogin', 'Bienvenido ' + usuario + ', ingresando al sistema...', 'success');

    // esperamos un segundito y lo mandamos al inicio
    setTimeout(function () {
        window.location.href = 'index.html';
    }, 1000);
});
