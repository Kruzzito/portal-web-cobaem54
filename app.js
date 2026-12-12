/* ==========================================================================
   1. MODAL DE BIENVENIDA (antes saludo.js)
   ========================================================================== */
function cerrarMensaje() {
    try {
        const mensaje = document.getElementById("mensaje");
        const bienvenida = document.getElementById("bienvenida");
        if (mensaje) mensaje.style.display = "none";
        if (bienvenida) bienvenida.style.display = "none";
        sessionStorage.setItem("bienvenidaVista", "true");
    } catch (err) {
        console.error("Error al cerrar el mensaje de bienvenida:", err);
    }
}

window.addEventListener("DOMContentLoaded", () => {
    try {
        if (sessionStorage.getItem("bienvenidaVista") === "true") {
            cerrarMensaje();
        }

        // Permitir abrir una sección directamente si viene en el hash de la URL (#nosotros, #capacitaciones, etc.)
        const hashActual = window.location.hash.replace("#", "");
        if (hashActual && document.getElementById("seccion-" + hashActual)) {
            const enlace = document.querySelector(`.navigation a[href="#${hashActual}"]`);
            cambiarSeccion(hashActual, enlace);
        }

        inicializarCarrusel();
        inicializarAcordeones();
        inicializarBotonSubir();
    } catch (err) {
        console.error("Error al inicializar la aplicación:", err);
    }
});

/* ==========================================================================
   2. MENÚ RESPONSIVO Y CAMBIO DE SECCIONES (antes menu.js)
   ========================================================================== */
function toggleMenu() {
    try {
        const navLinks = document.querySelector('.navigation');
        if (navLinks) {
            navLinks.classList.toggle('active');
        }
    } catch (err) {
        console.error("Error al alternar el menú:", err);
    }
}

function cambiarSeccion(nombreSeccion, elementoEnlace) {
    try {
        // Ocultar todas las secciones
        document.querySelectorAll('.seccion-vista').forEach(sec => {
            sec.classList.remove('activa');
        });

        // Mostrar la sección seleccionada
        const seccionDestino = document.getElementById('seccion-' + nombreSeccion);
        if (seccionDestino) {
            seccionDestino.classList.add('activa');
        }

        // Actualizar clase activa en los botones del menú
        document.querySelectorAll('.navigation .nav').forEach(nav => {
            nav.classList.remove('pagina-actual');
        });
        if (elementoEnlace) {
            elementoEnlace.classList.add('pagina-actual');
        }

        // Actualizar hash de URL sin recargar
        if (window.location.hash !== "#" + nombreSeccion) {
            history.replaceState(null, null, "#" + nombreSeccion);
        }

        // Cerrar menú móvil si estaba abierto y subir suavemente al inicio
        const navLinks = document.querySelector('.navigation');
        if (navLinks && navLinks.classList.contains('active')) {
            navLinks.classList.remove('active');
        }
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
        console.error("Error al cambiar de sección:", err);
    }
}

/* ==========================================================================
   3. CARRUSEL DE NOTICIAS + INDICADORES (antes carrusel.js)
   ========================================================================== */
let slides = [];
let contador = 0;
let intervaloCarrusel = null;

function mostrarSlide(indice) {
    try {
        if (!slides || slides.length === 0) return;

        slides[contador].classList.remove('activa');
        contador = (indice + slides.length) % slides.length;
        slides[contador].classList.add('activa');

        // Sincronizar puntitos indicadores
        const indicadores = document.querySelectorAll('#carruselIndicadores .indicador-punto');
        indicadores.forEach((punto, idx) => {
            punto.classList.toggle('activo', idx === contador);
        });
    } catch (err) {
        console.error("Error al mostrar diapositiva:", err);
    }
}

function iniciarAutoplay() {
    clearInterval(intervaloCarrusel);
    intervaloCarrusel = setInterval(() => {
        mostrarSlide(contador + 1);
    }, 8000);
}

function inicializarCarrusel() {
    slides = Array.from(document.querySelectorAll('.slide'));
    if (slides.length === 0) return;

    contador = 0;
    slides.forEach(s => s.classList.remove('activa'));
    slides[contador].classList.add('activa');

    const btnAnterior = document.querySelector('.anterior');
    const btnSiguiente = document.querySelector('.siguiente');
    const contenedor = document.querySelector('.carrusel-container');
    const contenedorIndicadores = document.getElementById('carruselIndicadores');

    // Crear indicadores (puntitos) dinámicamente
    if (contenedorIndicadores) {
        contenedorIndicadores.innerHTML = '';
        slides.forEach((_, idx) => {
            const punto = document.createElement('button');
            punto.type = 'button';
            punto.className = 'indicador-punto' + (idx === 0 ? ' activo' : '');
            punto.setAttribute('aria-label', `Ir a noticia ${idx + 1}`);
            punto.addEventListener('click', () => {
                mostrarSlide(idx);
                iniciarAutoplay();
            });
            contenedorIndicadores.appendChild(punto);
        });
    }

    if (btnAnterior) {
        btnAnterior.addEventListener('click', () => {
            mostrarSlide(contador - 1);
            iniciarAutoplay();
        });
    }

    if (btnSiguiente) {
        btnSiguiente.addEventListener('click', () => {
            mostrarSlide(contador + 1);
            iniciarAutoplay();
        });
    }

    if (contenedor) {
        contenedor.addEventListener('mouseenter', () => clearInterval(intervaloCarrusel));
        contenedor.addEventListener('mouseleave', iniciarAutoplay);

        // Soporte táctil para deslizar en celulares
        let toqueInicioX = 0;
        contenedor.addEventListener('touchstart', (e) => {
            toqueInicioX = e.changedTouches[0].screenX;
        }, { passive: true });

        contenedor.addEventListener('touchend', (e) => {
            const toqueFinX = e.changedTouches[0].screenX;
            if (toqueInicioX - toqueFinX > 50) {
                mostrarSlide(contador + 1);
                iniciarAutoplay();
            } else if (toqueFinX - toqueInicioX > 50) {
                mostrarSlide(contador - 1);
                iniciarAutoplay();
            }
        }, { passive: true });
    }

    iniciarAutoplay();
}

/* ==========================================================================
   4. TEXTO INTERACTIVO DE BENEFICIOS (antes texto.js)
   ========================================================================== */
function showText(text, elemento) {
    try {
        const cajaTexto = document.getElementById('textoindex');
        if (cajaTexto) {
            cajaTexto.innerText = text;
        }

        document.querySelectorAll('.sectimag').forEach(item => {
            item.classList.remove('seleccionado');
        });
        if (elemento) {
            elemento.classList.add('seleccionado');
        }
    } catch (err) {
        console.error("Error al mostrar texto de beneficio:", err);
    }
}

/* ==========================================================================
   5. ACORDEÓN DE INSCRIPCIONES, FECHAS Y FAQ (antes menuinscripciones.js)
   ========================================================================== */
function configurarBotonAcordeon(idBoton, idCaja, textoBase) {
    const boton = document.getElementById(idBoton);
    const caja = document.getElementById(idCaja);

    if (boton && caja) {
        boton.addEventListener("click", function () {
            if (caja.classList.contains("hidden")) {
                caja.classList.remove("hidden");
                this.textContent = " - " + textoBase;
            } else {
                caja.classList.add("hidden");
                this.textContent = " + " + textoBase;
            }
        });
    }
}

function inicializarAcordeones() {
    configurarBotonAcordeon("toggleButtonuno", "infoBoxuno", "Convocatoria");
    configurarBotonAcordeon("toggleButtondos", "infoBoxdos", "Requisitos");
    configurarBotonAcordeon("toggleButtonFechas", "infoBoxFechas", "Fechas Clave y Calendario Escolar");
    configurarBotonAcordeon("toggleButtonFaq", "infoBoxFaq", "Preguntas Frecuentes (FAQ)");
    configurarBotonAcordeon("toggleButtontres", "infoBoxtres", "Comunícate con nosotros");
}

/* ==========================================================================
   6. BOTÓN FLOTANTE SUBIR AL INICIO
   ========================================================================== */
function subirArriba() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function inicializarBotonSubir() {
    const btnSubir = document.getElementById("btnSubir");
    if (!btnSubir) return;

    window.addEventListener("scroll", () => {
        if (window.scrollY > 250) {
            btnSubir.classList.add("visible");
        } else {
            btnSubir.classList.remove("visible");
        }
    }, { passive: true });
}

/* ==========================================================================
   7. ASISTENTE VIRTUAL CON IA (PREGUNTAS Y RESPUESTAS COBAEM 54)
   ========================================================================== */
const CONTEXTO_COBAEM_54 = `
Eres el Asistente Virtual oficial del COBAEM Plantel 54 Teoloyucan (Colegio de Bachilleres del Estado de México).
Responde siempre en español de forma amable, clara, breve y útil para estudiantes, aspirantes y padres de familia.
Información clave del plantel:
- Ubicación: Avenida Reforma s/n, Barrio Axalpa, Teoloyucan, Estado de México (inaugurado el 14 de octubre de 2016).
- Teléfono / WhatsApp de contacto: 5515789219.
- Facebook oficial: Cobaem Teoloyucan.
- Nivel educativo: Bachillerato General incorporado a la SEP (validez oficial para ingresar a cualquier universidad del país). Al concluir obtienen certificado de bachillerato y diploma de capacitación para el trabajo.
- Turnos: Matutino y Vespertino.
- Capacitaciones para el trabajo (se eligen a partir del 3er semestre):
  1) Laboratorista Químico: manejo de materiales, reactivos y equipo de laboratorio para auxiliar en laboratorios químicos o continuar estudios superiores.
  2) Contabilidad: clasificación de entidades económicas, registros contables, estados financieros, costos, nómina, contribuciones y plan de negocios.
- Becas: Por buen promedio académico se puede obtener beca interna con descuento del 25% al 100% en el pago de reinscripción semestral, además de ser compatible con becas federales como Benito Juárez.
- Convocatorias / Inscripciones: COMIPEMS / EXANI-I y Convocatoria 103 Municipios del Estado de México. Fechas habituales: pre-registro febrero-marzo, examen en junio, resultados e inscripción julio-agosto. Horario de atención escolar: lunes a viernes de 8:00 a 18:00 hrs.
- Contactos de emergencia: Seguridad pública 5939140025, Bomberos 5939143991, Locatel 5556581111.

Si te preguntan algo que no sabes con certeza o que requiere trámites específicos del plantel, invítalos a comunicarse al WhatsApp 5515789219 o acudir al plantel en horario escolar.
`;

function obtenerRespuestaLocalInteligente(pregunta) {
    const q = pregunta.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    if (q.includes("capacitacion") || q.includes("laboratorista") || q.includes("contabilidad") || q.includes("carrera") || q.includes("taller")) {
        return "En el <strong>COBAEM Plantel 54 Teoloyucan</strong> contamos con dos capacitaciones para el trabajo (se eligen a partir del 3er semestre):<br>• <strong>Laboratorista Químico</strong><br>• <strong>Contabilidad</strong><br>Al egresar obtienes tu certificado de bachillerato y un diploma que avala tu capacitación.";
    }
    if (q.includes("beca") || q.includes("promedio") || q.includes("descuento") || q.includes("reinscripcion")) {
        return "Si mantienes un buen promedio, puedes tramitar una <strong>beca interna</strong> con descuento del <strong>25% al 100%</strong> en tu pago de reinscripción semestral. También puedes consultar convocatorias de becas federales vigentes.";
    }
    if (q.includes("ubicacion") || q.includes("donde") || q.includes("direccion") || q.includes("mapa") || q.includes("llegar")) {
        return "El Plantel 54 se encuentra en <strong>Avenida Reforma s/n, Barrio Axalpa, Teoloyucan, Estado de México</strong>. Puedes consultar el mapa en la sección de Inicio.";
    }
    if (q.includes("requisito") || q.includes("inscrib") || q.includes("convocatoria") || q.includes("comipems") || q.includes("103") || q.includes("fecha")) {
        return "Puedes revisar los detalles en los apartados <strong>+ Convocatoria</strong>, <strong>+ Requisitos</strong> y <strong>+ Fechas Clave</strong> aquí mismo en Inscripciones. Para asesoría directa, escríbenos al WhatsApp <strong>5515789219</strong>.";
    }
    if (q.includes("turno") || q.includes("horario") || q.includes("hora")) {
        return "Contamos con turnos <strong>Matutino</strong> y <strong>Vespertino</strong>. El horario de atención escolar es de <strong>lunes a viernes de 8:00 a 18:00 hrs</strong>.";
    }
    if (q.includes("telefono") || q.includes("whatsapp") || q.includes("contacto") || q.includes("facebook")) {
        return "Puedes comunicarte al WhatsApp <strong>5515789219</strong> o buscar nuestra página oficial en Facebook como <strong>Cobaem Teoloyucan</strong>.";
    }

    return "Gracias por tu pregunta sobre el <strong>COBAEM Plantel 54 Teoloyucan</strong>. Para información detallada sobre trámites o inscripciones, te invitamos a revisar las secciones de esta página o comunicarte al WhatsApp <strong>5515789219</strong> (lunes a viernes de 8:00 a 18:00 hrs).";
}

async function consultarGeminiIA(pregunta) {
    // Si el usuario o entorno define una API key global en window.GEMINI_API_KEY, se consulta la API;
    // de lo contrario, se usa la respuesta inteligente local sin fallar.
    const apiKey = typeof window !== "undefined" && window.GEMINI_API_KEY ? window.GEMINI_API_KEY : "";

    if (!apiKey) {
        return obtenerRespuestaLocalInteligente(pregunta);
    }

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
    const payload = {
        systemInstruction: {
            parts: [{ text: CONTEXTO_COBAEM_54 }]
        },
        contents: [
            {
                role: "user",
                parts: [{ text: pregunta }]
            }
        ],
        generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 300
        }
    };

    const respuesta = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
    });

    if (!respuesta.ok) {
        throw new Error(`Error HTTP ${respuesta.status}`);
    }

    const data = await respuesta.json();
    const textoIA = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return textoIA ? formatearTextoChat(textoIA) : obtenerRespuestaLocalInteligente(pregunta);
}

function formatearTextoChat(texto) {
    return texto
        .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
        .replace(/\n/g, "<br>");
}

function agregarMensajeChat(texto, remitente, esTemporal = false) {
    const contenedor = document.getElementById("iaChatMensajes");
    if (!contenedor) return null;

    const burbuja = document.createElement("div");
    burbuja.className = `ia-msg ${remitente}`;
    if (esTemporal) burbuja.id = "iaMensajeEscribiendo";
    burbuja.innerHTML = texto;

    contenedor.appendChild(burbuja);
    contenedor.scrollTop = contenedor.scrollHeight;
    return burbuja;
}

async function procesarPreguntaIA(textoPregunta) {
    const limpia = (textoPregunta || "").trim();
    if (!limpia) return;

    const input = document.getElementById("iaChatInput");
    const boton = document.getElementById("iaChatBtn");

    agregarMensajeChat(limpia.replace(/</g, "&lt;").replace(/>/g, "&gt;"), "usuario");
    if (input) input.value = "";
    if (boton) boton.disabled = true;

    agregarMensajeChat("Escribiendo respuesta...", "bot", true);

    try {
        const respuestaFinal = await consultarGeminiIA(limpia);
        const escribiendo = document.getElementById("iaMensajeEscribiendo");
        if (escribiendo) escribiendo.remove();
        agregarMensajeChat(respuestaFinal, "bot");
    } catch (err) {
        console.warn("Usando respuesta alternativa del asistente:", err);
        const escribiendo = document.getElementById("iaMensajeEscribiendo");
        if (escribiendo) escribiendo.remove();
        agregarMensajeChat(obtenerRespuestaLocalInteligente(limpia), "bot");
    } finally {
        if (boton) boton.disabled = false;
        if (input) input.focus();
    }
}

function manejarEnvioIA(event) {
    event.preventDefault();
    const input = document.getElementById("iaChatInput");
    if (input) {
        procesarPreguntaIA(input.value);
    }
}

function enviarSugerenciaIA(preguntaSugerida) {
    procesarPreguntaIA(preguntaSugerida);
}