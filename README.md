# Salón a escala

Abre el editor en GitHub Pages: <https://jarnaiz.github.io/salon-a-escala/>.

Editor de distribución de un salón de 7 × 3,8 m. Incluye diez propuestas, un editor de muebles, presupuesto con y sin montaje y comparación de las fotografías originales con la escena 3D.

## Abrir el proyecto

Abre index.html en un navegador de escritorio o móvil. Los diseños se guardan en el navegador para la dirección desde la que se abre el editor.

## Organización

- index.html contiene la interfaz y el orden de carga de los scripts clásicos.
- css/salon.css contiene los estilos de pantalla e impresión.
- js/datos contiene el catálogo, las propuestas, las plantillas de mobiliario y la calibración de cámaras.
- js/motor contiene el renderizador y la selección de objetos en 3D.
- js/modelos contiene la geometría de la estancia, los muebles y las colecciones por tienda.
- js/editor contiene los controles de distribución, la planta, el presupuesto, las fotos de producto y el recorrido libre.
- assets contiene las imágenes y láminas utilizadas por la aplicación.
- referencias conserva los originales de los productos utilizados durante el modelado.

## GitHub Pages

Publica la rama main y selecciona su carpeta raíz en Settings → Pages → Deploy from a branch. El proyecto utiliza rutas relativas y funciona bajo el nombre del repositorio.
