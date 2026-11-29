# Gestion de Biblioteca

Proyecto del primer parcial: paginas en HTML, CSS y Bootstrap conectadas entre si y preparadas para las operaciones CRUD. Por ahora los datos se guardan en arreglos de JavaScript (todavia no hay base de datos).

## Estructura

```
index.html        Inicio con acceso a todos los modulos
login.html        Inicio de sesion (usuario de prueba: admin / admin123)
catalogo.html     Modulo 1: libros, autores, categorias, editoriales y ejemplares
lectores.html     Modulo 2: lectores y tipos de lector
prestamos.html    Modulo 3: prestamos y devoluciones
reservas.html     Modulo 4: reservas, multas y pagos
usuarios.html     Modulo 5: usuarios, roles y permisos
reportes.html     Modulo 5: reportes del sistema
css/estilo.css    Estilos propios (colores del proyecto de clase)
js/comun.js       Funciones que usan todas las paginas
js/*.js           Un archivo por modulo
img/logo.svg      Logo del encabezado
```

## Como abrirlo

Abrir `login.html` o `index.html` en el navegador. Se necesita internet porque Bootstrap se carga desde el CDN.
