# Rompecabezas de Perritos

Este proyecto contiene un rompecabezas interactivo para niños donde pueden ordenar piezas para armar la ilustración de un perrito.

## ¿Cómo jugar?

1. Descarga o clona este repositorio en tu computadora.
2. Abre la carpeta `juego-mate`.
3. Haz doble clic en el archivo `index.html` para abrirlo en tu navegador favorito (Chrome, Edge, Firefox, Safari, etc.).
4. Una vez en la página, presiona el botón **"Mezclar piezas"** para comenzar y arrastra o toca dos piezas para intercambiarlas.

## Alternativa usando un servidor local

Si tu navegador impide cargar archivos locales, puedes iniciar un servidor estático:

```bash
# Con Python 3
python3 -m http.server 8000
```

Luego visita <http://localhost:8000/> y abre el archivo `index.html` desde el listado.

## Controles

- **Arrastrar y soltar:** mantén presionada una pieza y suéltala sobre otra para intercambiarlas.
- **Toque o clic:** selecciona una pieza y después otra para que cambien de lugar.
- **Teclado:** selecciona una pieza con `Enter` o la barra espaciadora y luego activa otra para intercambiarlas.

## Créditos

La ilustración del perrito fue creada especialmente para este rompecabezas y se encuentra en `assets/dog.svg`.
