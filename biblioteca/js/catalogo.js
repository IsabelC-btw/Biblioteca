// ===== CATALOGO DE LIBROS =====
// por ahora los datos se guardan en arreglos, cuando tengamos la base de datos se cambia

let autores = [
    { nombre: 'Jorge Icaza', nacionalidad: 'Ecuatoriana' },
    { nombre: 'Isabel Allende', nacionalidad: 'Chilena' },
    { nombre: 'Gabriel Garcia Marquez', nacionalidad: 'Colombiana' },
    { nombre: 'Stephen Hawking', nacionalidad: 'Britanica' }
];

let categorias = ['Novela', 'Cuento', 'Ciencia', 'Historia'];

let editoriales = [
    { nombre: 'Libresa', pais: 'Ecuador' },
    { nombre: 'Editorial Sudamericana', pais: 'Argentina' },
    { nombre: 'Editorial Critica', pais: 'Espana' }
];

let libros = [
    { isbn: '978-9978-80-001-1', titulo: 'Huasipungo', autor: 'Jorge Icaza', categoria: 'Novela', editorial: 'Libresa', anio: '1934' },
    { isbn: '978-0-553-38380-4', titulo: 'La casa de los espiritus', autor: 'Isabel Allende', categoria: 'Novela', editorial: 'Editorial Sudamericana', anio: '1982' },
    { isbn: '978-0-307-38973-2', titulo: 'El amor en los tiempos del colera', autor: 'Gabriel Garcia Marquez', categoria: 'Novela', editorial: 'Editorial Sudamericana', anio: '1985' },
    { isbn: '978-84-8432-000-5', titulo: 'Breve historia del tiempo', autor: 'Stephen Hawking', categoria: 'Ciencia', editorial: 'Editorial Critica', anio: '1988' }
];

let ejemplares = [
    { codigo: 'EJ-001', isbn: '978-9978-80-001-1', ubicacion: 'Estante A1', estado: 'Prestado' },
    { codigo: 'EJ-002', isbn: '978-9978-80-001-1', ubicacion: 'Estante A1', estado: 'Disponible' },
    { codigo: 'EJ-003', isbn: '978-0-553-38380-4', ubicacion: 'Estante A2', estado: 'Prestado' },
    { codigo: 'EJ-004', isbn: '978-0-307-38973-2', ubicacion: 'Estante A2', estado: 'Disponible' },
    { codigo: 'EJ-005', isbn: '978-84-8432-000-5', ubicacion: 'Estante B1', estado: 'Disponible' }
];

// -1 significa que estamos registrando uno nuevo, si no es la posicion del que se edita
let libroEditando = -1;
let ejemplarEditando = -1;


/* ---------- funciones de apoyo ---------- */

// llena los select del formulario con los autores, categorias, etc
function llenarSelects() {
    const selectAutor = document.getElementById('autor');
    const selectCategoria = document.getElementById('categoria');
    const selectEditorial = document.getElementById('editorial');
    const selectLibro = document.getElementById('libroEjemplar');

    selectAutor.innerHTML = '<option value="">Seleccione un autor</option>';
    autores.forEach(function (autor) {
        selectAutor.innerHTML += `<option value="${autor.nombre}">${autor.nombre}</option>`;
    });

    selectCategoria.innerHTML = '<option value="">Seleccione una categoria</option>';
    categorias.forEach(function (categoria) {
        selectCategoria.innerHTML += `<option value="${categoria}">${categoria}</option>`;
    });

    selectEditorial.innerHTML = '<option value="">Seleccione una editorial</option>';
    editoriales.forEach(function (editorial) {
        selectEditorial.innerHTML += `<option value="${editorial.nombre}">${editorial.nombre}</option>`;
    });

    selectLibro.innerHTML = '<option value="">Seleccione un libro</option>';
    libros.forEach(function (libro) {
        selectLibro.innerHTML += `<option value="${libro.isbn}">${libro.titulo}</option>`;
    });
}

// busca el titulo de un libro por su isbn
function buscarTitulo(isbn) {
    const libro = libros.find(function (l) {
        return l.isbn === isbn;
    });
    return libro ? libro.titulo : 'Libro eliminado';
}

// color del badge segun el estado del ejemplar
function colorEstado(estado) {
    if (estado === 'Disponible') return 'bg-success';
    if (estado === 'Prestado') return 'bg-warning text-dark';
    if (estado === 'Reservado') return 'bg-info text-dark';
    return 'bg-secondary';
}


/* ---------- LIBROS ---------- */

const formLibro = document.getElementById('formLibro');

formLibro.addEventListener('submit', function (event) {
    event.preventDefault(); // pa que no se recargue la pagina

    const isbn = document.getElementById('isbn').value.trim();
    const titulo = document.getElementById('titulo').value.trim();
    const autor = document.getElementById('autor').value;
    const categoria = document.getElementById('categoria').value;
    const editorial = document.getElementById('editorial').value;
    const anio = document.getElementById('anio').value;

    // validaciones
    if (!isbn || !titulo || !autor || !categoria || !editorial || !anio) {
        mostrarMensaje('mensajeLibro', 'Por favor, completa todos los campos.', 'danger');
        return;
    }

    // que el isbn no se repita (sin contar el libro que estamos editando)
    const repetido = libros.some(function (l, indice) {
        return l.isbn === isbn && indice !== libroEditando;
    });
    if (repetido) {
        mostrarMensaje('mensajeLibro', 'Ya existe un libro con ese ISBN.', 'danger');
        return;
    }

    const libro = {
        isbn: isbn,
        titulo: titulo,
        autor: autor,
        categoria: categoria,
        editorial: editorial,
        anio: anio
    };

    if (libroEditando === -1) {
        libros.push(libro);
        mostrarMensaje('mensajeLibro', 'Libro registrado correctamente.', 'success');
    } else {
        // si cambio el isbn tambien lo cambiamos en sus ejemplares
        const isbnAnterior = libros[libroEditando].isbn;
        ejemplares.forEach(function (ejemplar) {
            if (ejemplar.isbn === isbnAnterior) {
                ejemplar.isbn = isbn;
            }
        });
        libros[libroEditando] = libro;
        mostrarMensaje('mensajeLibro', 'Libro actualizado correctamente.', 'success');
    }

    cancelarEdicionLibro();
    llenarSelects();
    mostrarLibros();
    mostrarEjemplares();
});

function mostrarLibros() {
    const tabla = document.getElementById('tablaLibros');
    const texto = document.getElementById('buscarLibro').value.toLowerCase();
    let contador = 0;

    tabla.innerHTML = '';

    libros.forEach(function (libro, indice) {
        // si no coincide con lo que se busca no se muestra
        const datos = (libro.titulo + ' ' + libro.autor + ' ' + libro.isbn).toLowerCase();
        if (!datos.includes(texto)) {
            return;
        }
        contador++;

        // contamos cuantos ejemplares tiene y cuantos estan disponibles
        const total = ejemplares.filter(function (e) {
            return e.isbn === libro.isbn;
        }).length;
        const disponibles = ejemplares.filter(function (e) {
            return e.isbn === libro.isbn && e.estado === 'Disponible';
        }).length;

        let disponibilidad = '';
        if (disponibles > 0) {
            disponibilidad = `<span class="badge bg-success">Disponible (${disponibles} de ${total})</span>`;
        } else {
            disponibilidad = '<span class="badge bg-danger">No disponible</span>';
        }

        tabla.innerHTML += `
            <tr>
                <td>${contador}</td>
                <td>${libro.isbn}</td>
                <td>${libro.titulo}</td>
                <td>${libro.autor}</td>
                <td>${libro.categoria}</td>
                <td>${libro.editorial}</td>
                <td>${libro.anio}</td>
                <td>${disponibilidad}</td>
                <td>
                    <button class="btn btn-warning btn-sm" onclick="editarLibro(${indice})">Editar</button>
                    <button class="btn btn-danger btn-sm" onclick="eliminarLibro(${indice})">Eliminar</button>
                </td>
            </tr>`;
    });

    // mostrar u ocultar el mensaje de "no existen libros"
    document.getElementById('sinLibros').style.display = contador === 0 ? 'block' : 'none';
}

function editarLibro(indice) {
    const libro = libros[indice];

    document.getElementById('isbn').value = libro.isbn;
    document.getElementById('titulo').value = libro.titulo;
    document.getElementById('autor').value = libro.autor;
    document.getElementById('categoria').value = libro.categoria;
    document.getElementById('editorial').value = libro.editorial;
    document.getElementById('anio').value = libro.anio;

    libroEditando = indice;
    document.getElementById('btnGuardarLibro').textContent = 'Actualizar libro';
    document.getElementById('btnCancelarLibro').classList.remove('d-none');
    document.getElementById('mensajeLibro').className = '';
    document.getElementById('mensajeLibro').textContent = '';

    // nos vamos a la pestana del formulario
    irAPestana('registro-tab');
}

function cancelarEdicionLibro() {
    formLibro.reset();
    libroEditando = -1;
    document.getElementById('btnGuardarLibro').textContent = 'Guardar libro';
    document.getElementById('btnCancelarLibro').classList.add('d-none');
}

function eliminarLibro(indice) {
    if (confirm('Seguro que deseas eliminar el libro "' + libros[indice].titulo + '"?')) {
        libros.splice(indice, 1);
        llenarSelects();
        mostrarLibros();
        mostrarEjemplares();
    }
}


/* ---------- AUTORES ---------- */

document.getElementById('formAutor').addEventListener('submit', function (event) {
    event.preventDefault();

    const nombre = document.getElementById('nombreAutor').value.trim();
    const nacionalidad = document.getElementById('nacionalidadAutor').value.trim();

    if (!nombre || !nacionalidad) {
        mostrarMensaje('mensajeAutor', 'Por favor, completa todos los campos.', 'danger');
        return;
    }

    autores.push({ nombre: nombre, nacionalidad: nacionalidad });
    this.reset();
    mostrarMensaje('mensajeAutor', 'Autor agregado correctamente.', 'success');
    mostrarAutores();
    llenarSelects();
});

function mostrarAutores() {
    const tabla = document.getElementById('tablaAutores');
    tabla.innerHTML = '';

    autores.forEach(function (autor, indice) {
        tabla.innerHTML += `
            <tr>
                <td>${indice + 1}</td>
                <td>${autor.nombre}</td>
                <td>${autor.nacionalidad}</td>
                <td><button class="btn btn-danger btn-sm" onclick="eliminarAutor(${indice})">Eliminar</button></td>
            </tr>`;
    });
}

function eliminarAutor(indice) {
    if (confirm('Seguro que deseas eliminar este autor?')) {
        autores.splice(indice, 1);
        mostrarAutores();
        llenarSelects();
    }
}


/* ---------- CATEGORIAS ---------- */

document.getElementById('formCategoria').addEventListener('submit', function (event) {
    event.preventDefault();

    const nombre = document.getElementById('nombreCategoria').value.trim();

    if (!nombre) {
        mostrarMensaje('mensajeCategoria', 'Ingresa el nombre de la categoria.', 'danger');
        return;
    }

    categorias.push(nombre);
    this.reset();
    mostrarMensaje('mensajeCategoria', 'Categoria agregada.', 'success');
    mostrarCategorias();
    llenarSelects();
});

function mostrarCategorias() {
    const tabla = document.getElementById('tablaCategorias');
    tabla.innerHTML = '';

    categorias.forEach(function (categoria, indice) {
        tabla.innerHTML += `
            <tr>
                <td>${indice + 1}</td>
                <td>${categoria}</td>
                <td><button class="btn btn-danger btn-sm" onclick="eliminarCategoria(${indice})">Eliminar</button></td>
            </tr>`;
    });
}

function eliminarCategoria(indice) {
    if (confirm('Seguro que deseas eliminar esta categoria?')) {
        categorias.splice(indice, 1);
        mostrarCategorias();
        llenarSelects();
    }
}


/* ---------- EDITORIALES ---------- */

document.getElementById('formEditorial').addEventListener('submit', function (event) {
    event.preventDefault();

    const nombre = document.getElementById('nombreEditorial').value.trim();
    const pais = document.getElementById('paisEditorial').value.trim();

    if (!nombre || !pais) {
        mostrarMensaje('mensajeEditorial', 'Por favor, completa todos los campos.', 'danger');
        return;
    }

    editoriales.push({ nombre: nombre, pais: pais });
    this.reset();
    mostrarMensaje('mensajeEditorial', 'Editorial agregada.', 'success');
    mostrarEditoriales();
    llenarSelects();
});

function mostrarEditoriales() {
    const tabla = document.getElementById('tablaEditoriales');
    tabla.innerHTML = '';

    editoriales.forEach(function (editorial, indice) {
        tabla.innerHTML += `
            <tr>
                <td>${indice + 1}</td>
                <td>${editorial.nombre}</td>
                <td>${editorial.pais}</td>
                <td><button class="btn btn-danger btn-sm" onclick="eliminarEditorial(${indice})">Eliminar</button></td>
            </tr>`;
    });
}

function eliminarEditorial(indice) {
    if (confirm('Seguro que deseas eliminar esta editorial?')) {
        editoriales.splice(indice, 1);
        mostrarEditoriales();
        llenarSelects();
    }
}


/* ---------- EJEMPLARES ---------- */

const formEjemplar = document.getElementById('formEjemplar');

formEjemplar.addEventListener('submit', function (event) {
    event.preventDefault();

    const codigo = document.getElementById('codigoEjemplar').value.trim().toUpperCase();
    const isbn = document.getElementById('libroEjemplar').value;
    const ubicacion = document.getElementById('ubicacionEjemplar').value.trim();
    const estado = document.getElementById('estadoEjemplar').value;

    if (!codigo || !isbn || !ubicacion) {
        mostrarMensaje('mensajeEjemplar', 'Por favor, completa todos los campos.', 'danger');
        return;
    }

    const repetido = ejemplares.some(function (e, indice) {
        return e.codigo === codigo && indice !== ejemplarEditando;
    });
    if (repetido) {
        mostrarMensaje('mensajeEjemplar', 'Ya existe un ejemplar con ese codigo.', 'danger');
        return;
    }

    const ejemplar = { codigo: codigo, isbn: isbn, ubicacion: ubicacion, estado: estado };

    if (ejemplarEditando === -1) {
        ejemplares.push(ejemplar);
        mostrarMensaje('mensajeEjemplar', 'Ejemplar registrado correctamente.', 'success');
    } else {
        ejemplares[ejemplarEditando] = ejemplar;
        mostrarMensaje('mensajeEjemplar', 'Ejemplar actualizado correctamente.', 'success');
    }

    cancelarEdicionEjemplar();
    mostrarEjemplares();
    mostrarLibros(); // para que se actualice la disponibilidad
});

function mostrarEjemplares() {
    const tabla = document.getElementById('tablaEjemplares');
    const filtro = document.getElementById('filtroEstado').value;
    let contador = 0;

    tabla.innerHTML = '';

    ejemplares.forEach(function (ejemplar, indice) {
        if (filtro !== 'Todos' && ejemplar.estado !== filtro) {
            return;
        }
        contador++;

        tabla.innerHTML += `
            <tr>
                <td>${contador}</td>
                <td>${ejemplar.codigo}</td>
                <td>${buscarTitulo(ejemplar.isbn)}</td>
                <td>${ejemplar.ubicacion}</td>
                <td><span class="badge ${colorEstado(ejemplar.estado)}">${ejemplar.estado}</span></td>
                <td>
                    <button class="btn btn-warning btn-sm" onclick="editarEjemplar(${indice})">Editar</button>
                    <button class="btn btn-danger btn-sm" onclick="eliminarEjemplar(${indice})">Eliminar</button>
                </td>
            </tr>`;
    });

    document.getElementById('sinEjemplares').style.display = contador === 0 ? 'block' : 'none';
}

function editarEjemplar(indice) {
    const ejemplar = ejemplares[indice];

    document.getElementById('codigoEjemplar').value = ejemplar.codigo;
    document.getElementById('libroEjemplar').value = ejemplar.isbn;
    document.getElementById('ubicacionEjemplar').value = ejemplar.ubicacion;
    document.getElementById('estadoEjemplar').value = ejemplar.estado;

    ejemplarEditando = indice;
    document.getElementById('btnGuardarEjemplar').textContent = 'Actualizar ejemplar';
    document.getElementById('btnCancelarEjemplar').classList.remove('d-none');

    // subimos al formulario porque esta en la misma pestana
    window.scrollTo(0, 0);
}

function cancelarEdicionEjemplar() {
    formEjemplar.reset();
    ejemplarEditando = -1;
    document.getElementById('btnGuardarEjemplar').textContent = 'Guardar ejemplar';
    document.getElementById('btnCancelarEjemplar').classList.add('d-none');
}

function eliminarEjemplar(indice) {
    if (confirm('Seguro que deseas eliminar el ejemplar ' + ejemplares[indice].codigo + '?')) {
        ejemplares.splice(indice, 1);
        mostrarEjemplares();
        mostrarLibros();
    }
}


// estado inicial: cargamos todo al abrir la pagina
llenarSelects();
mostrarLibros();
mostrarAutores();
mostrarCategorias();
mostrarEditoriales();
mostrarEjemplares();
