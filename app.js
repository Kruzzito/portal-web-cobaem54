/* =====================================================================
   SECCIÓN 1: ESTADO GLOBAL Y CONFIGURACIÓN INICIAL
   ===================================================================== */
let datosSitio = null;
let slides = [];
let contador = 0;
let intervaloCarrusel = null;

window.addEventListener("DOMContentLoaded", async () => {
    try {
        if (sessionStorage.getItem("bienvenidaVista") === "true") {
            cerrarMensaje();
        }

        await cargarYRenderizarDatos();

        const hashActual = window.location.hash.replace("#", "");
        if (hashActual && document.getElementById("seccion-" + hashActual)) {
            const enlace = document.querySelector(`.navigation a[href="#${hashActual}"]`);
            cambiarSeccion(hashActual, enlace);
        }

        inicializarAcordeones();
        inicializarBotonSubir();
        inicializarCierreGlobalTecladoYFuera();
    } catch (err) {
        console.error("Error al inicializar la aplicación:", err);
    }
});

async function cargarYRenderizarDatos() {
    try {
        const resp = await fetch("data.json?v=" + Date.now());
        if (!resp.ok) throw new Error("No se pudo cargar data.json");
        datosSitio = await resp.json();

        renderizarPlantel(datosSitio.plantel);
        await renderizarCarruselDinamico(datosSitio.carrusel || [], datosSitio.contactoYFooter);
        renderizarBeneficios(datosSitio.beneficios || []);
        renderizarNosotros(datosSitio.nosotros);
        renderizarCapacitaciones(datosSitio.capacitaciones || []);
        renderizarRecursos(datosSitio.recursosDigitales || []);
        renderizarInscripciones(datosSitio.inscripciones, datosSitio.contactoYFooter);
        renderizarFooterYFlotante(datosSitio.contactoYFooter);
    } catch (error) {
        console.error("Error leyendo data.json:", error);
    }
}

/* =====================================================================
   SECCIÓN 2: RENDERIZADO DE PLANTEL Y CARRUSEL (FACEBOOK + PIE DE FOTO)
   ===================================================================== */
function renderizarPlantel(plantel) {
    if (!plantel) return;
    const elInst = document.getElementById("headerInstitucion");
    const elPlan = document.getElementById("headerPlantel");
    const elCin1 = document.getElementById("cintilloSuperior");
    const elCin2 = document.getElementById("cintilloMapa");
    const elMapa = document.querySelector("#mapaContainer iframe");

    if (elInst && plantel.nombreInstitucion) elInst.textContent = plantel.nombreInstitucion;
    if (elPlan && plantel.nombrePlantel) elPlan.textContent = plantel.nombrePlantel;
    if (elCin1 && plantel.cintilloSuperior) elCin1.textContent = plantel.cintilloSuperior;
    if (elCin2 && plantel.cintilloMapa) elCin2.textContent = plantel.cintilloMapa;
    if (elMapa && plantel.mapaEmbedUrl) elMapa.src = plantel.mapaEmbedUrl;
}

function verificarImagenExiste(url) {
    return new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(true);
        img.onerror = () => resolve(false);
        img.src = url;
    });
}

async function renderizarCarruselDinamico(slidesConfigurados, contacto) {
    const contenedorSlides = document.getElementById("carruselSlides");
    if (!contenedorSlides) return;

    const urlFacebookGeneral =
        contacto?.facebookUrl || "https://www.facebook.com/cobaem.teoloyucan.7?locale=es_LA";
    const textoPiePorDefecto =
        "Comunidad y actividades académicas del COBAEM Plantel 54 Teoloyucan. Visita nuestra página oficial de Facebook.";

    const listaFinal = [...slidesConfigurados];
    const rutasRegistradas = new Set(
        listaFinal.map(s => (s.imagen || "").toLowerCase())
    );

    const prefijos = ["imagen", ""];
    const extensiones = ["jpg", "jpeg", "png", "webp"];
    const promesasBusqueda = [];

    for (let i = 1; i <= 20; i++) {
        for (const pref of prefijos) {
            for (const ext of extensiones) {
                const rutaCandidata = `assets/carrusel/${pref}${i}.${ext}`;
                if (!rutasRegistradas.has(rutaCandidata.toLowerCase())) {
                    promesasBusqueda.push(
                        verificarImagenExiste(rutaCandidata).then(existe => (existe ? rutaCandidata : null))
                    );
                }
            }
        }
    }

    const encontradas = (await Promise.all(promesasBusqueda)).filter(Boolean);
    encontradas.forEach((ruta, idx) => {
        listaFinal.push({
            imagen: ruta,
            alt: `Actividad escolar ${listaFinal.length + idx + 1}`,
            descripcion: textoPiePorDefecto,
            url: urlFacebookGeneral
        });
    });

    contenedorSlides.innerHTML = listaFinal.map((slide, idx) => {
        const enlaceDestino = (slide.url && slide.url.trim()) ? slide.url.trim() : urlFacebookGeneral;
        const textoPie = (slide.descripcion && slide.descripcion.trim())
            ? slide.descripcion.trim()
            : textoPiePorDefecto;
        const textoAlt = slide.alt || `Actividad del plantel ${idx + 1}`;

        return `
            <div class="slide">
                <a class="slide-link" href="${enlaceDestino}" target="_blank" rel="noopener noreferrer">
                    <img src="${slide.imagen}" alt="${textoAlt}" />
                    <div class="slide-caption">
                        <span>${textoPie}</span><br />
                        <span class="slide-caption-cta">Ver publicación en Facebook &#8599;</span>
                    </div>
                </a>
            </div>
        `;
    }).join("");

    inicializarCarrusel();
}

/* =====================================================================
   SECCIÓN 3: RENDERIZADO DE BENEFICIOS Y MODAL CON BOTÓN "ACEPTAR"
   ===================================================================== */
function renderizarBeneficios(beneficios) {
    const contenedor = document.getElementById("beneficiosContainer");
    if (!contenedor) return;

    contenedor.innerHTML = beneficios.map((item, idx) => `
        <div class="buenas">
            <div class="sectimag" role="button" tabindex="0" data-indice="${idx}" aria-label="Ver información de ${item.alt || 'beneficio'}">
                <img src="${item.imagen}" class="image" alt="${item.alt || 'Beneficio'}" />
            </div>
        </div>
    `).join("");

    contenedor.querySelectorAll(".sectimag").forEach(tarjeta => {
        const abrirDesdeTarjeta = () => {
            const idx = Number(tarjeta.getAttribute("data-indice"));
            const item = beneficios[idx];
            if (!item) return;

            contenedor.querySelectorAll(".sectimag").forEach(el => el.classList.remove("seleccionado"));
            tarjeta.classList.add("seleccionado");

            abrirModalBeneficio(
                item.alt || "Beneficio Institucional",
                item.mensaje || ""
            );
        };

        tarjeta.addEventListener("click", abrirDesdeTarjeta);
        tarjeta.addEventListener("keydown", (e) => {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                abrirDesdeTarjeta();
            }
        });
    });
}

function abrirModalBeneficio(titulo, mensaje) {
    const modal = document.getElementById("beneficioModal");
    const backdrop = document.getElementById("beneficioBackdrop");
    const elTitulo = document.getElementById("beneficioModalTitulo");
    const elTexto = document.getElementById("beneficioModalTexto");

    if (elTitulo) elTitulo.textContent = titulo;
    if (elTexto) elTexto.textContent = mensaje;
    if (backdrop) backdrop.classList.remove("hidden");
    if (modal) modal.classList.remove("hidden");
}

function cerrarModalBeneficio() {
    const modal = document.getElementById("beneficioModal");
    const backdrop = document.getElementById("beneficioBackdrop");

    if (modal) modal.classList.add("hidden");
    if (backdrop) backdrop.classList.add("hidden");
}

/* =====================================================================
   SECCIÓN 4: RENDERIZADO DE NOSOTROS, CAPACITACIONES Y RECURSOS
   ===================================================================== */
function renderizarNosotros(nosotros) {
    const contenedor = document.getElementById("nosotrosContainer");
    if (!contenedor || !nosotros) return;

    const parrafosHtml = (nosotros.parrafos || [])
        .map(p => `<p class="textonosotros">${p}</p>`)
        .join("");

    contenedor.innerHTML = `
        <h2 class="titulo-seccion">${nosotros.titulo || "Nuestra Historia"}</h2>
        ${parrafosHtml}
        <div class="grid-institucional">
            <div class="card-institucional">
                <h3>🎯 Misión</h3>
                <p>${nosotros.mision || ""}</p>
            </div>
            <div class="card-institucional">
                <h3>🔭 Visión</h3>
                <p>${nosotros.vision || ""}</p>
            </div>
            <div class="card-institucional">
                <h3>⭐ Valores y Horarios</h3>
                <p><strong>Valores:</strong> ${nosotros.valores || ""}<br><br><strong>Atención Escolar:</strong> ${nosotros.horarioAtencion || ""}</p>
            </div>
        </div>
    `;
}

function renderizarCapacitaciones(capacitaciones) {
    const contenedor = document.getElementById("capacitacionesContainer");
    if (!contenedor) return;

    contenedor.innerHTML = capacitaciones.map(cap => `
        <a target="_blank" rel="noopener noreferrer" href="${cap.pdfUrl || '#'}">
            <div class="${cap.claseCss || 'laboratorista'}">
                <div class="imagcapac">
                    <img src="${cap.imagen}" alt="${cap.nombre}" />
                    <div class="piefoto">${cap.nombre}</div>
                </div>
                <div>
                    <p class="textocapacitaciones">${cap.descripcion}</p>
                </div>
            </div>
        </a>
    `).join("");
}

function renderizarRecursos(recursos) {
    const contenedor = document.getElementById("recursosContainer");
    if (!contenedor) return;

    const clasesOrden = ["uno", "dos", "tre", "cua"];
    contenedor.innerHTML = recursos.map((rec, idx) => `
        <a target="_blank" rel="noopener noreferrer" href="${rec.url}">
            <div class="tarjeta ${clasesOrden[idx % clasesOrden.length]}">
                <div class="imgrecurso"><img src="${rec.logo}" alt="${rec.nombre || 'Recurso digital'}" /></div>
                <div class="nomrecurso"><p>${rec.descripcion}</p></div>
            </div>
        </a>
    `).join("");
}

/* =====================================================================
   SECCIÓN 5: RENDERIZADO DE INSCRIPCIONES Y PIE DE PÁGINA
   ===================================================================== */
function renderizarInscripciones(inscripciones, contacto) {
    if (!inscripciones) return;

    const boxUno = document.getElementById("infoBoxuno");
    if (boxUno) {
        boxUno.innerHTML = (inscripciones.convocatorias || []).map(conv => `
            <p class="letraconvoca">${conv.titulo}</p>
            <iframe class="convoca" src="${conv.iframeUrl}" width="100%" height="300px" frameborder="0" allowfullscreen>
                Tu navegador no soporta iframes.
            </iframe>
        `).join("");
    }

    const boxDos = document.getElementById("infoBoxdos");
    if (boxDos && inscripciones.imagenRequisitos) {
        boxDos.innerHTML = `
            <div>
                <img class="imgrequisitos" src="${inscripciones.imagenRequisitos}" alt="Requisitos de inscripción" />
            </div>
        `;
    }

    const boxFechas = document.getElementById("infoBoxFechas");
    if (boxFechas) {
        const itemsFechas = (inscripciones.fechasClave || []).map(f => `
            <div class="fecha-item">
                <span class="fecha-badge">${f.periodo}</span>
                <p>${f.descripcion}</p>
            </div>
        `).join("");

        boxFechas.innerHTML = `
            <div class="fechas-grid">${itemsFechas}</div>
            ${inscripciones.urlCalendarioOficial ? `
                <div style="text-align: center; margin-top: 15px;">
                    <a href="${inscripciones.urlCalendarioOficial}" target="_blank" rel="noopener noreferrer" class="btn-calendario">Consultar Portal Oficial COBAEM</a>
                </div>
            ` : ""}
        `;
    }

    const boxFaq = document.getElementById("infoBoxFaq");
    if (boxFaq) {
        const itemsFaq = (inscripciones.preguntasFrecuentes || []).map(faq => `
            <div class="faq-item">
                <h4>${faq.pregunta}</h4>
                <p>${faq.respuesta}</p>
            </div>
        `).join("");

        boxFaq.innerHTML = `<div class="faq-lista">${itemsFaq}</div>`;
    }

    const boxTres = document.getElementById("infoBoxtres");
    if (boxTres && contacto) {
        const waLimpio = (contacto.whatsappNumero || "").replace(/\D/g, "");
        boxTres.innerHTML = `
            <div class="redes-inscripcion">
                <a target="_blank" rel="noopener noreferrer" class="mensajered" href="https://wa.me/${waLimpio}">
                    <img class="imginsc" src="assets/img/whats.png" alt="WhatsApp" />
                    <span>WhatsApp (${contacto.whatsappNumero})</span>
                </a>
                <a target="_blank" rel="noopener noreferrer" class="mensajered" href="${contacto.facebookUrl}">
                    <img class="imginsc" src="assets/img/face.png" alt="Facebook" />
                    <span>Facebook</span>
                </a>
            </div>
        `;
    }
}

function renderizarFooterYFlotante(contacto) {
    if (!contacto) return;
    const waLimpio = (contacto.whatsappNumero || "").replace(/\D/g, "");

    const btnWa = document.getElementById("btnWhatsappFlotante");
    if (btnWa) {
        const textoEncoded = encodeURIComponent(contacto.whatsappMensajeFlotante || "Hola, solicito informes");
        btnWa.href = `https://wa.me/${waLimpio}?text=${textoEncoded}`;
    }

    const footer = document.getElementById("footerContainer");
    if (!footer) return;

    const emergenciasHtml = (contacto.emergencias || []).map(em => `
        <div class="conteme"><a href="tel:${em.telefono}">${em.nombre}: ${em.telefono}</a></div>
    `).join("");

    const apoyoHtml = (contacto.redApoyo || []).map(ap => `
        <div class="conteapo"><a target="_blank" rel="noopener noreferrer" href="${ap.url}">${ap.nombre}</a></div>
    `).join("");

    footer.innerHTML = `
        <div class="contenedor">
            <div class="contacto">
                <h4>Contacto</h4>
                <div><a target="_blank" rel="noopener noreferrer" class="contred" href="https://wa.me/${waLimpio}"><img class="imgcont" src="assets/img/whats.png" alt="WhatsApp" /><span>${contacto.whatsappNumero}</span></a></div>
                <div><a target="_blank" rel="noopener noreferrer" class="contred" href="${contacto.facebookUrl}"><img class="imgcont" src="assets/img/face.png" alt="Facebook" /><span>${contacto.facebookNombre}</span></a></div>
                <div><a target="_blank" rel="noopener noreferrer" class="contred" href="${contacto.ubicacionMapsUrl}"><img class="imgcont" src="assets/img/maps.png" alt="Ubicación" /><span>Ubicación</span></a></div>
            </div>
        </div>
        <div class="contenedor">
            <div class="emergencia">
                <h4>Contactos de emergencia</h4>
                ${emergenciasHtml}
            </div>
        </div>
        <div class="contenedorfin">
            <div class="apoyo">
                <h4>Red de apoyo</h4>
                ${apoyoHtml}
            </div>
        </div>
    `;
}

/* =====================================================================
   SECCIÓN 6: MODAL BIENVENIDA, MENÚ LATERAL IZQUIERDO Y NAVEGACIÓN
   ===================================================================== */
function cerrarMensaje() {
    const mensaje = document.getElementById("mensaje");
    const bienvenida = document.getElementById("bienvenida");
    if (mensaje) mensaje.style.display = "none";
    if (bienvenida) bienvenida.style.display = "none";
    sessionStorage.setItem("bienvenidaVista", "true");
}

function establecerEstadoMenu(abierto) {
    const navLinks = document.getElementById("menuNavegacion");
    const backdrop = document.getElementById("backdropMenu");
    const botonMenu = document.getElementById("btnMenuMovil");

    if (navLinks) navLinks.classList.toggle("active", abierto);
    if (backdrop) backdrop.classList.toggle("activo", abierto);
    if (botonMenu) botonMenu.setAttribute("aria-expanded", String(abierto));
}

function toggleMenu(event) {
    if (event) event.stopPropagation();
    const navLinks = document.getElementById("menuNavegacion");
    const estaAbierto = Boolean(navLinks && navLinks.classList.contains("active"));
    establecerEstadoMenu(!estaAbierto);
}

function cerrarMenu() {
    establecerEstadoMenu(false);
}

function inicializarCierreGlobalTecladoYFuera() {
    document.addEventListener("click", (event) => {
        const navLinks = document.getElementById("menuNavegacion");
        const botonMenu = document.getElementById("btnMenuMovil");
        if (!navLinks || !navLinks.classList.contains("active")) return;

        const clicDentroMenu = navLinks.contains(event.target);
        const clicEnBoton = botonMenu ? botonMenu.contains(event.target) : false;

        if (!clicDentroMenu && !clicEnBoton) {
            cerrarMenu();
        }
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            cerrarMenu();
            cerrarModalBeneficio();
        }
    });
}

function cambiarSeccion(nombreSeccion, elementoEnlace) {
    document.querySelectorAll(".seccion-vista").forEach(sec => sec.classList.remove("activa"));

    const seccionDestino = document.getElementById("seccion-" + nombreSeccion);
    if (seccionDestino) seccionDestino.classList.add("activa");

    document.querySelectorAll(".navigation .nav").forEach(nav => nav.classList.remove("pagina-actual"));
    if (elementoEnlace) elementoEnlace.classList.add("pagina-actual");

    if (window.location.hash !== "#" + nombreSeccion) {
        history.replaceState(null, null, "#" + nombreSeccion);
    }

    cerrarMenu();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

/* =====================================================================
   SECCIÓN 7: CARRUSEL, ACORDEONES Y BOTÓN SUBIR
   ===================================================================== */
function mostrarSlide(indice) {
    if (!slides || slides.length === 0) return;
    slides[contador].classList.remove("activa");
    contador = (indice + slides.length) % slides.length;
    slides[contador].classList.add("activa");

    const indicadores = document.querySelectorAll("#carruselIndicadores .indicador-punto");
    indicadores.forEach((punto, idx) => punto.classList.toggle("activo", idx === contador));
}

function iniciarAutoplay() {
    clearInterval(intervaloCarrusel);
    intervaloCarrusel = setInterval(() => mostrarSlide(contador + 1), 8000);
}

function inicializarCarrusel() {
    slides = Array.from(document.querySelectorAll(".slide"));
    if (slides.length === 0) return;

    contador = 0;
    slides.forEach(s => s.classList.remove("activa"));
    slides[contador].classList.add("activa");

    const btnAnterior = document.querySelector(".anterior");
    const btnSiguiente = document.querySelector(".siguiente");
    const contenedor = document.querySelector(".carrusel-container");
    const contenedorIndicadores = document.getElementById("carruselIndicadores");

    if (contenedorIndicadores) {
        contenedorIndicadores.innerHTML = "";
        slides.forEach((_, idx) => {
            const punto = document.createElement("button");
            punto.type = "button";
            punto.className = "indicador-punto" + (idx === 0 ? " activo" : "");
            punto.setAttribute("aria-label", `Ir a imagen ${idx + 1}`);
            punto.addEventListener("click", () => {
                mostrarSlide(idx);
                iniciarAutoplay();
            });
            contenedorIndicadores.appendChild(punto);
        });
    }

    if (btnAnterior) {
        btnAnterior.onclick = () => {
            mostrarSlide(contador - 1);
            iniciarAutoplay();
        };
    }

    if (btnSiguiente) {
        btnSiguiente.onclick = () => {
            mostrarSlide(contador + 1);
            iniciarAutoplay();
        };
    }

    if (contenedor) {
        contenedor.onmouseenter = () => clearInterval(intervaloCarrusel);
        contenedor.onmouseleave = iniciarAutoplay;

        let toqueInicioX = 0;
        contenedor.ontouchstart = (e) => { toqueInicioX = e.changedTouches[0].screenX; };
        contenedor.ontouchend = (e) => {
            const toqueFinX = e.changedTouches[0].screenX;
            if (toqueInicioX - toqueFinX > 50) {
                mostrarSlide(contador + 1);
                iniciarAutoplay();
            } else if (toqueFinX - toqueInicioX > 50) {
                mostrarSlide(contador - 1);
                iniciarAutoplay();
            }
        };
    }

    iniciarAutoplay();
}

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

function subirArriba() {
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function inicializarBotonSubir() {
    const btnSubir = document.getElementById("btnSubir");
    if (!btnSubir) return;

    window.addEventListener("scroll", () => {
        btnSubir.classList.toggle("visible", window.scrollY > 250);
    }, { passive: true });
}

/* =====================================================================
   SECCIÓN 8: ASISTENTE VIRTUAL CON BASE EN DATA.JSON
   ===================================================================== */
function obtenerRespuestaLocalInteligente(pregunta) {
    const q = pregunta.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const wa = datosSitio?.contactoYFooter?.whatsappNumero || "5515789219";

    const faqs = datosSitio?.inscripciones?.preguntasFrecuentes || [];
    for (const item of faqs) {
        const pregNorm = item.pregunta.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const palabrasClave = pregNorm.split(" ").filter(p => p.length > 4);
        if (palabrasClave.some(palabra => q.includes(palabra))) {
            return `<strong>${item.pregunta}</strong><br>${item.respuesta}`;
        }
    }

    if (q.includes("capacitacion") || q.includes("laboratorista") || q.includes("contabilidad") || q.includes("carrera")) {
        const caps = (datosSitio?.capacitaciones || []).map(c => `<strong>${c.nombre}</strong>`).join(" y ");
        return `Ofrecemos las siguientes capacitaciones para el trabajo: ${caps}. Puedes ver su plan de estudios en la sección <strong>Capacitaciones</strong>.`;
    }
    if (q.includes("ubicacion") || q.includes("donde") || q.includes("direccion")) {
        return `${datosSitio?.nosotros?.parrafos?.slice(-1)[0] || "Nos ubicamos en Teoloyucan, Estado de México."}`;
    }
    if (q.includes("telefono") || q.includes("whatsapp") || q.includes("contacto")) {
        return `Nuestro WhatsApp de atención es <strong>${wa}</strong> y nuestro Facebook oficial es <strong>${datosSitio?.contactoYFooter?.facebookNombre || "Cobaem Teoloyucan"}</strong>.`;
    }

    return `Gracias por tu consulta sobre el <strong>${datosSitio?.plantel?.nombrePlantel || "Plantel 54 Teoloyucan"}</strong>. Para atención personalizada comunícate al WhatsApp <strong>${wa}</strong> (${datosSitio?.nosotros?.horarioAtencion || "Lunes a Viernes"}).`;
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

function procesarPreguntaIA(textoPregunta) {
    const limpia = (textoPregunta || "").trim();
    if (!limpia) return;

    const input = document.getElementById("iaChatInput");
    const boton = document.getElementById("iaChatBtn");

    agregarMensajeChat(limpia.replace(/</g, "&lt;").replace(/>/g, "&gt;"), "usuario");
    if (input) input.value = "";
    if (boton) boton.disabled = true;

    const escribiendo = agregarMensajeChat("Escribiendo respuesta...", "bot", true);

    setTimeout(() => {
        if (escribiendo) escribiendo.remove();
        agregarMensajeChat(obtenerRespuestaLocalInteligente(limpia), "bot");
        if (boton) boton.disabled = false;
        if (input) input.focus();
    }, 220);
}

function manejarEnvioIA(event) {
    event.preventDefault();
    const input = document.getElementById("iaChatInput");
    if (input) procesarPreguntaIA(input.value);
}

function enviarSugerenciaIA(preguntaSugerida) {
    procesarPreguntaIA(preguntaSugerida);
}