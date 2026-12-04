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


    /* ----------------------------------------------------------------------
       2. MENÚ HAMBURGUESA (móvil)
       Busca el menú (.navbar), encuentra el bloque que contiene los enlaces y
       crea el botón. En escritorio el botón se oculta por CSS y los enlaces
       van en fila.
       ---------------------------------------------------------------------- */
    listo(function () {
        var nav = document.querySelector('.navbar') || document.querySelector('header nav') || document.querySelector('nav');
        if (!nav) {
            console.warn('[Essenza] Menú: no encontré el menú (.navbar). La hamburguesa no se crea.');
            return;
        }
        nav.classList.add('navbar');

        // Contenedor de los enlaces: .navbar-links o, si no existe, la primera lista del menú
        var enlaces = nav.querySelector('.navbar-links') || nav.querySelector('ul');
        if (!enlaces) {
            console.warn('[Essenza] Menú: no encontré la lista de enlaces dentro del menú.');
            return;
        }

        // Panel = el hijo directo de .navbar que contiene (o es) la lista de enlaces
        var panel = enlaces;
        while (panel.parentElement && panel.parentElement !== nav) panel = panel.parentElement;
        if (panel.parentElement !== nav) {
            console.warn('[Essenza] Menú: la lista de enlaces no está dentro de .navbar.');
            return;
        }

        panel.classList.add('menu-panel');
        enlaces.classList.add('menu-enlaces');
        panel.id = panel.id || 'menu-principal';

        var boton = document.createElement('button');
        boton.type = 'button';
        boton.className = 'hamburguesa';
        boton.setAttribute('aria-label', 'Abrir menú');
        boton.setAttribute('aria-expanded', 'false');
        boton.setAttribute('aria-controls', panel.id);
        boton.innerHTML = '<span></span><span></span><span></span>';
        nav.appendChild(boton);
        nav.classList.add('menu-movil');

        function alternar(abrir) {
            nav.classList.toggle('menu-abierto', abrir);
            boton.setAttribute('aria-expanded', String(abrir));
            boton.setAttribute('aria-label', abrir ? 'Cerrar menú' : 'Abrir menú');
        }

        boton.addEventListener('click', function () {
            alternar(!nav.classList.contains('menu-abierto'));
        });

        // Al tocar un enlace del menú, se cierra
        panel.addEventListener('click', function (e) {
            if (e.target.closest('a')) alternar(false);
        });

        // Tocar fuera del menú lo cierra
        document.addEventListener('click', function (e) {
            if (!nav.contains(e.target)) alternar(false);
        });

        // Escape lo cierra y devuelve el foco al botón
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && nav.classList.contains('menu-abierto')) {
                alternar(false);
                boton.focus();
            }
        });

        // Si la pantalla pasa a tamaño escritorio, se reinicia
        var escritorio = window.matchMedia('(min-width: 769px)');
        var alCambiar = function (e) { if (e.matches) alternar(false); };
        if (escritorio.addEventListener) escritorio.addEventListener('change', alCambiar);
        else if (escritorio.addListener) escritorio.addListener(alCambiar);

        console.info('[Essenza] Menú hamburguesa listo.');
    });


    /* ----------------------------------------------------------------------
       3. PREGUNTAS FRECUENTES DESPLEGABLES
       Cada <li> dentro de .preguntas tiene la pregunta (normalmente un <p>) y la
       respuesta (normalmente un <small>). Se marca la pregunta como botón y se
       envuelve la respuesta para poder animarla. Solo una abierta a la vez;
       la primera empieza abierta.
       ---------------------------------------------------------------------- */
    listo(function () {
        var items = document.querySelectorAll('.preguntas li');
        if (!items.length) {
            console.warn('[Essenza] Preguntas: no encontré ningún <li> dentro de .preguntas.');
            return;
        }

        function abrirItem(li, abrir) {
            var pregunta = li.querySelector('.pregunta');
            li.classList.toggle('abierta', abrir);
            if (pregunta) pregunta.setAttribute('aria-expanded', String(abrir));
        }

        var armados = [];
        items.forEach(function (li, i) {
            var pregunta = li.querySelector('p') || li.firstElementChild;
            var respuesta = li.querySelector('small');
            if (!respuesta && pregunta) respuesta = pregunta.nextElementSibling;
            if (!pregunta || !respuesta || pregunta === respuesta) return;

            var idPregunta = 'pregunta-' + (i + 1);
            var idRespuesta = 'respuesta-' + (i + 1);

            pregunta.classList.add('pregunta');
            pregunta.id = idPregunta;
            pregunta.setAttribute('role', 'button');
            pregunta.setAttribute('tabindex', '0');
            pregunta.setAttribute('aria-expanded', 'false');
            pregunta.setAttribute('aria-controls', idRespuesta);

            var contenedor = document.createElement('div');
            contenedor.className = 'respuesta';
            contenedor.id = idRespuesta;
            contenedor.setAttribute('role', 'region');
            contenedor.setAttribute('aria-labelledby', idPregunta);

            var interno = document.createElement('div');
            interno.className = 'respuesta-interno';

            respuesta.parentNode.insertBefore(contenedor, respuesta);
            interno.appendChild(respuesta);
            contenedor.appendChild(interno);
            li.classList.add('acordeon');
            armados.push(li);
        });

        if (!armados.length) {
            console.warn('[Essenza] Preguntas: encontré los <li> pero no una pregunta y una respuesta en cada uno.');
            return;
        }

        function alternarItem(pregunta) {
            var li = pregunta.closest('li');
            var abrir = !li.classList.contains('abierta');
            armados.forEach(function (otro) {
                if (otro !== li) abrirItem(otro, false);
            });
            abrirItem(li, abrir);
        }

        document.addEventListener('click', function (e) {
            var pregunta = e.target.closest('.preguntas .pregunta');
            if (pregunta) alternarItem(pregunta);
        });
        document.addEventListener('keydown', function (e) {
            if (e.key !== 'Enter' && e.key !== ' ') return;
            var pregunta = e.target.closest && e.target.closest('.preguntas .pregunta');
            if (pregunta) {
                e.preventDefault();             // evita que la barra espaciadora haga scroll
                alternarItem(pregunta);
            }
        });

        // La primera pregunta empieza abierta
        abrirItem(armados[0], true);
        console.info('[Essenza] Preguntas desplegables listas (' + armados.length + ').');
    });



    ScrollReveal().reveal('.producto-content', {
      delay: 375,
      duration: 500,
      reset: true
    });

})();
