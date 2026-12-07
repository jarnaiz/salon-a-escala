# Salón a escala

Diseña un salón de 7 × 3,8 m y compara la distribución en 3D con las cuatro fotografías originales.

- [Catálogo](https://jarnaiz.github.io/salon-a-escala/) para buscar muebles por nombre, tienda, material o tipo, consultar sus medidas y abrir su modelo 3D.
- [Constructor](https://jarnaiz.github.io/salon-a-escala/constructor.html) para colocar y girar piezas sobre el plano, previsualizar el salón y guardar una propuesta con nombre. Puedes partir de una de las diez distribuciones, editar una propuesta guardada o guardar una copia.
- [Propuestas](https://jarnaiz.github.io/salon-a-escala/propuestas.html) para recorrer cada distribución y consultar su presupuesto con montaje propio o profesional y los portes para Sevilla 41010.

Los cambios en curso se conservan en la pestaña mientras consultas el catálogo. Guardar conserva la distribución y su presupuesto en este navegador. Cancelar descarta el borrador y recupera la versión guardada. Para probar las tres páginas en local, sirve la carpeta del proyecto por HTTP y ábrelas con la misma dirección y puerto.

## Organización

- Cada página tiene su propio archivo HTML. Los estilos compartidos están en `css/salon.css` y `css/paginas.css`.
- js/datos contiene el catálogo, las propuestas, las plantillas de mobiliario y la calibración de cámaras.
- js/motor contiene el renderizador y la selección de objetos en 3D.
- js/modelos contiene la geometría de la estancia, los muebles y las colecciones por tienda.
- js/editor contiene los controles de distribución, la planta, el presupuesto, las fotos de producto y el recorrido libre.
- assets contiene las imágenes y láminas utilizadas por la aplicación.
- referencias conserva los originales de los productos utilizados durante el modelado.

## GitHub Pages

Publica la rama main y selecciona su carpeta raíz en Settings → Pages → Deploy from a branch. El proyecto utiliza rutas relativas y funciona bajo el nombre del repositorio.
