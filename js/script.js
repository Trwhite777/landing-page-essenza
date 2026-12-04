/* ==========================================================================
   ESSENZA — main.js
   Funciones de la página:
     1. Pantalla de carga
     2. Menú hamburguesa (móvil)
     3. Preguntas frecuentes desplegables

   Se usa igual en index.html y en el catálogo: cada función solo actúa si
   encuentra en la página lo que necesita (.navbar, .preguntas, etc.).
   Incluir al final del <body>:  <script src="js/main.js"></script>
   ========================================================================== */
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

(function () {
    'use strict';
    console.info('[Essenza] main.js cargado.');

    // Ejecuta la función cuando el HTML ya está listo (sirve estés donde estés el <script>)
    function listo(fn) {
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', fn);
        } else {
            fn();
        }
    }


    /* ----------------------------------------------------------------------
       1. PANTALLA DE CARGA
       Se oculta cuando la página y las fuentes terminaron de cargar (así el
       texto no cambia de letra al aparecer la página), pero:
         - se muestra mínimo 300 ms (para que no parpadee)
         - se oculta como máximo a los 1,5 s, aunque falte algo por cargar
       Usa el <div id="loader"> del HTML; si no existe, lo crea.
       ---------------------------------------------------------------------- */
    var TIEMPO_MINIMO = 300;
    var TIEMPO_MAXIMO = 1500;
    var inicio = Date.now();
    var loader = null;

    function reiniciarAnimacionesDelHero() {
        // Las animaciones de entrada del hero ocurrieron "detrás" del loader; se repiten al descubrirlo
        document.querySelectorAll('.hero-text, .hero-text p, .hero-text .btn').forEach(function (el) {
            el.style.animation = 'none';
            void el.offsetWidth;            // fuerza el reinicio
            el.style.animation = '';
        });
    }

    function ocultarLoader() {
        if (!loader || loader.classList.contains('oculto')) return;
        var espera = Math.max(0, TIEMPO_MINIMO - (Date.now() - inicio));
        setTimeout(function () {
            loader.classList.add('oculto');
            loader.setAttribute('aria-hidden', 'true');
            reiniciarAnimacionesDelHero();
            setTimeout(function () {
                if (loader && loader.parentNode) loader.parentNode.removeChild(loader);
            }, 600);
        }, espera);
    }

    listo(function () {
        loader = document.getElementById('loader');
        if (!loader) {
            loader = document.createElement('div');
            loader.className = 'loader';
            loader.id = 'loader';
            loader.setAttribute('role', 'status');
            loader.setAttribute('aria-label', 'Cargando');
            loader.innerHTML = '<span class="loader-marca">Essenza</span><span class="loader-barra"></span>';
            document.body.insertBefore(loader, document.body.firstChild);
        }

        // Esperar a: la página completa + las fuentes (lo que ocurra primero entre eso y el máximo)
        var paginaLista = new Promise(function (resolver) {
            if (document.readyState === 'complete') resolver();
            else window.addEventListener('load', resolver);
        });
        var fuentesListas = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();

        Promise.all([paginaLista, fuentesListas]).then(ocultarLoader, ocultarLoader);
        setTimeout(ocultarLoader, TIEMPO_MAXIMO);
    });

    


    ScrollReveal().reveal('.producto-content', {
      delay: 375,
      duration: 500,
      reset: true
    });

})();
