// funciones que se usan en todas las paginas del sistema

// muestra un mensaje de bootstrap en el div que le pasemos
function mostrarMensaje(idDiv, mensaje, tipo) {
    const mensajeDiv = document.getElementById(idDiv);
    mensajeDiv.textContent = mensaje;
    mensajeDiv.className = `mt-3 alert alert-${tipo}`;
}

// cambia a otra pestana (lo usamos cuando se da click en editar)
function irAPestana(idBoton) {
    const boton = document.getElementById(idBoton);
    bootstrap.Tab.getOrCreateInstance(boton).show();
}

// devuelve la fecha de hoy en formato aaaa-mm-dd (como el input date)
function fechaHoy() {
    const hoy = new Date();
    const mes = String(hoy.getMonth() + 1).padStart(2, '0');
    const dia = String(hoy.getDate()).padStart(2, '0');
    return hoy.getFullYear() + '-' + mes + '-' + dia;
}

// valida el correo igual que en el registro de clase
function validarCorreo(correo) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(correo);
}
