// Filtro por categoría del catálogo (Hombre / Mujer / Unisex).
// - Lee la etiqueta de cada tarjeta (.producto-content p).
// - Acepta ?genero=hombre|mujer|unisex en la dirección (así enlaza la galería de index.html).
// - Si la página no tiene los botones (.filtros), los crea solos encima de la lista.
document.addEventListener('DOMContentLoaded', function () {
    var lista = document.querySelector('.top-products-list');
    if (!lista) return;

    var tarjetas = lista.querySelectorAll(':scope > li');
    var validos = { todos: 1, hombre: 1, mujer: 1, unisex: 1 };
    var alias = { el: 'hombre', ella: 'mujer' };

    // Botones: se usan los del HTML o se crean si no existen
    var barra = document.querySelector('.filtros');
    if (!barra) {
        barra = document.createElement('div');
        barra.className = 'filtros';
        barra.innerHTML =
            '<button class="filtro" type="button" data-filtro="todos">Todos</button>' +
            '<button class="filtro" type="button" data-filtro="hombre">Hombre</button>' +
            '<button class="filtro" type="button" data-filtro="mujer">Mujer</button>' +
            '<button class="filtro" type="button" data-filtro="unisex">Unisex</button>' +
            '<span class="filtros-contador" id="contador" aria-live="polite"></span>';
        lista.parentNode.insertBefore(barra, lista);
    }
    var botones = barra.querySelectorAll('.filtro');
    var contador = barra.querySelector('.filtros-contador');

    function etiqueta(tarjeta) {
        var p = tarjeta.querySelector('.producto-content p');
        return p ? p.textContent.trim().toLowerCase() : '';
    }

    function aplicar(genero, actualizarUrl) {
        var visibles = 0;
        tarjetas.forEach(function (t) {
            var mostrar = genero === 'todos' || etiqueta(t) === genero;
            t.hidden = !mostrar;
            t.style.display = mostrar ? '' : 'none';   // funciona aunque el CSS no tenga la regla [hidden]
            if (mostrar) visibles++;
        });
        botones.forEach(function (b) {
            b.setAttribute('aria-pressed', String(b.dataset.filtro === genero));
        });
        if (contador) {
            contador.textContent = visibles + (visibles === 1 ? ' perfume' : ' perfumes');
        }
        if (actualizarUrl) {
            try {
                history.replaceState(null, '', genero === 'todos' ? location.pathname : '?genero=' + genero);
            } catch (e) { /* algunos navegadores no lo permiten al abrir el archivo directo; no afecta al filtro */ }
        }
    }

    botones.forEach(function (b) {
        b.addEventListener('click', function () { aplicar(b.dataset.filtro, true); });
    });

    var pedido = (new URLSearchParams(location.search).get('genero') || '').toLowerCase();
    pedido = alias[pedido] || pedido;
    aplicar(validos[pedido] ? pedido : 'todos', false);
});
