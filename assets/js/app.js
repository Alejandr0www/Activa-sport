const $ = id => document.getElementById(id);

const catalogo = {
    Brazo: ["Levantamiento con mancuerna", "Máquina de bíceps"],
    Pecho: ["Apertura de pecho", "Banco de pecho"],
    Pierna: ["Máquina de piernas", "Apertura en máquina"],
    Espalda: ["Máquina de espalda", "Remo en máquina"]
};

const perfiles = {
    principiantes: ["Usuarios principiantes", "Organiza tus actividades y consulta tu registro personal.", "Brazo"],
    acompanados: ["Usuarios que van acompañados", "Consulta sedes, horarios y disponibilidad para tu grupo.", "Pierna"],
    accesible: ["Usuarios con discapacidad", "Consulta opciones de acceso y perfiles de entrenadores.", "Espalda"]
};

const sedes = [
    { nombre: "Sede A", lugar: "Zona norte", tarifa: 20, acceso: true, equipo: "Equipamiento adaptable y entrada sin escalones (demo)", cupos: [8, 4, 2], maquinas: [6, 4, 2] },
    { nombre: "Sede B", lugar: "Zona centro", tarifa: 18, acceso: false, equipo: "Acceso por escalones; consultar alternativas", cupos: [5, 10, 3], maquinas: [3, 8, 2] },
    { nombre: "Sede C", lugar: "Zona sur", tarifa: 25, acceso: true, equipo: "Entrada accesible y zona de descanso (demo)", cupos: [3, 7, 9], maquinas: [2, 5, 7] }
];

const entrenadores = [
    { nombre: "Pepe", descripcion: "Perfil ilustrativo: atención adaptada", sede: "Sede A" },
    { nombre: "Vito", descripcion: "Perfil ilustrativo: acompañamiento individual", sede: "Sede C" }
];

let pagina = "";
let zona = "Brazo";
let actividad = "";
let grupo = null;
let sedeAcc = null;
let entrenador = null;
let sugerencia = "";
let registros = 0;
let tamano = 16;
let pendiente = null;

function mostrarCategoria(nuevaZona) {
    zona = nuevaZona;
    actividad = "";
    $("zona").textContent = zona;

    document.querySelectorAll("[data-zone]").forEach(boton => {
        boton.setAttribute("aria-pressed", String(boton.dataset.zone === zona));
    });

    $("ejercicios").innerHTML = catalogo[zona].map((nombre, i) =>
        '<article class="card"><img src="assets/images/' + (i === 0 ? 'actividad.svg' : 'maquina.svg') +
        '" alt="Icono ilustrativo de actividad deportiva"><div class="card-body"><h3>' + nombre +
        '</h3><details><summary>Información de actividad</summary><p>Categoría: ' + zona +
        '. Consulta al personal del establecimiento.</p></details><button class="secondary elegirActividad" data-index="' + i +
        '">Seleccionar</button></div></article>'
    ).join("");

    document.querySelectorAll(".elegirActividad").forEach(boton => {
        boton.onclick = () => {
            actividad = catalogo[zona][Number(boton.dataset.index)];
            document.querySelectorAll("#ejercicios .card").forEach(card => card.classList.remove("selected"));
            boton.closest(".card").classList.add("selected");
            document.querySelectorAll(".elegirActividad").forEach(b => b.textContent = "Seleccionar");
            boton.textContent = "Seleccionada";
            actualizarGrupo();
            actualizarAcc();
        };
    });
    actualizarGrupo();
    actualizarAcc();
}

function navegar() {
    const hash = location.hash.slice(1);
    const nueva = Object.hasOwn(perfiles, hash) ? hash : "principiantes";
    if (pagina === nueva) return;
    pagina = nueva;

    Object.keys(perfiles).forEach(id => {
        $(id).hidden = id !== pagina;
    });

    document.querySelectorAll("nav a").forEach(a => {
        if (a.dataset.page === pagina) a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
    });

    $("titulo").textContent = perfiles[pagina][0];
    $("descripcion").textContent = perfiles[pagina][1];
    mostrarCategoria(perfiles[pagina][2]);
}

document.querySelectorAll("[data-zone]").forEach(boton => {
    boton.onclick = () => mostrarCategoria(boton.dataset.zone);
});

function confirmar(mensaje, accion) {
    pendiente = accion;
    $("mensajeDialogo").textContent = mensaje;
    $("dialogo").returnValue = "cancelar";
    $("dialogo").showModal();
}

$("dialogo").addEventListener("close", () => {
    if ($("dialogo").returnValue === "confirmar" && pendiente) pendiente();
    pendiente = null;
});

$("iniciarEntrenamiento").onclick = () => {
    if (!actividad) {
        $("estadoRegistro").textContent = "Selecciona una actividad del catálogo.";
        return;
    }
    $("confirmarEntrenamiento").hidden = false;
};

$("si").onclick = () => {
    $("confirmarEntrenamiento").hidden = true;
    $("registro").hidden = false;
};

$("no").onclick = () => {
    $("confirmarEntrenamiento").hidden = true;
    $("registro").hidden = true;
    $("estadoRegistro").textContent = "Operación cancelada.";
};

$("registro").onsubmit = evento => {
    evento.preventDefault();
    if (!actividad) {
        $("estadoRegistro").textContent = "Selecciona una actividad.";
        return;
    }
    registros++;
    $("progreso").textContent = "Registros de ejemplo en esta sesión: " + registros;
    $("estadoRegistro").textContent = "Registro guardado: " + actividad + ".";
    $("registro").reset();
    $("registro").hidden = true;
};

$("borrarRegistro").onclick = () => {
    registros = 0;
    $("progreso").textContent = "Sin registros todavía.";
    $("estadoRegistro").textContent = "Registro limpiado.";
};

$("sugerir").onclick = () => {
    const zonas = Object.keys(catalogo);
    sugerencia = zonas[(zonas.indexOf(zona) + 1) % zonas.length];
    $("sugerencia").textContent = "Otra categoría del catálogo: " + sugerencia + ".";
    $("aplicar").hidden = false;
    $("descartar").hidden = false;
};

function limpiarSugerencia() {
    sugerencia = "";
    $("sugerencia").textContent = "";
    $("aplicar").hidden = true;
    $("descartar").hidden = true;
}

$("aplicar").onclick = () => {
    if (sugerencia) mostrarCategoria(sugerencia);
    limpiarSugerencia();
};

$("descartar").onclick = limpiarSugerencia;

function indiceHorario(valor) {
    return ["manana", "tarde", "noche"].indexOf(valor);
}

function tarjetaSede(sede, i, disponible) {
    return '<article class="card"><img src="assets/images/sede.svg" alt="Ilustración de establecimiento">' +
        '<div class="card-body"><h3>' + sede.nombre + '</h3><p>' + sede.lugar + ' · S/ ' + sede.tarifa +
        ' (demo)</p><p>Cupos: ' + sede.cupos[i] + ' · Máquinas libres: ' + sede.maquinas[i] +
        '</p><p>' + (disponible ? 'Disponible' : 'Sin disponibilidad suficiente') +
        '</p><details><summary>Ver condiciones</summary><p>' + sede.equipo +
        '</p></details><button class="secondary elegirSede" data-sede="' + sede.nombre + '"' +
        (disponible ? '' : ' disabled') + '>Seleccionar sede</button></div></article>';
}

function mostrarGrupo() {
    grupo = null;
    const i = indiceHorario($("horario").value);
    const cantidad = Number($("cantidad").value) + 1;
    const valido = $("cantidad").checkValidity() && $("cantidad").value !== "";
    $("sedesGrupo").innerHTML = valido ? sedes.map(s => tarjetaSede(s, i, s.cupos[i] >= cantidad && s.maquinas[i] >= cantidad)).join("") : "";
    $("estadoGrupo").textContent = valido ? "Disponibilidad ficticia para " + cantidad + " persona(s), " + $("dia").value + "." : "Ingresa una cantidad válida.";
    $("sedesGrupo").querySelectorAll(".elegirSede").forEach(b => {
        b.onclick = () => {
            grupo = b.dataset.sede;
            $("sedesGrupo").querySelectorAll(".card").forEach(c => c.classList.remove("selected"));
            b.closest(".card").classList.add("selected");
            actualizarGrupo();
        };
    });
    actualizarGrupo();
}

function actualizarGrupo() {
    const listo = Boolean(grupo && actividad);
    $("resumenGrupo").textContent = grupo ? grupo + " · " + $("dia").value + " · " + $("horario").selectedOptions[0].text + " · " + (actividad || "Selecciona actividad") : "Selecciona una sede para continuar.";
    $("compartir").disabled = !listo;
    $("iniciarGrupo").disabled = !listo;
}

$("buscarSedes").onclick = mostrarGrupo;
["cantidad", "dia", "horario"].forEach(id => $(id).addEventListener("input", mostrarGrupo));

$("compartir").onclick = async () => {
    const resumen = $("resumenGrupo").textContent;
    try {
        await navigator.clipboard.writeText(resumen);
        $("estadoGrupo").textContent = "Resumen copiado.";
    } catch {
        $("estadoGrupo").textContent = "No se pudo copiar. Puedes copiar manualmente el resumen.";
    }
};

$("iniciarGrupo").onclick = () => confirmar("¿Confirmar la selección de " + grupo + "? No se realizará ninguna reserva.", () => {
    $("estadoGrupo").textContent = "Selección de grupo confirmada en la demostración.";
});

function mostrarAcc() {
    sedeAcc = null;
    entrenador = null;
    const i = indiceHorario($("horaAcc").value);
    const opciones = sedes.filter(s => !$("soloAcc").checked || s.acceso);
    $("sedesAcc").innerHTML = opciones.map(s => tarjetaSede(s, i, s.cupos[i] > 0 && s.maquinas[i] > 0)).join("");
    $("estadoAcc").textContent = opciones.length + " sedes de ejemplo encontradas para " + $("diaAcc").value + ".";
    $("sedesAcc").querySelectorAll(".elegirSede").forEach(b => {
        b.onclick = () => {
            sedeAcc = b.dataset.sede;
            entrenador = null;
            $("sedesAcc").querySelectorAll(".card").forEach(c => c.classList.remove("selected"));
            b.closest(".card").classList.add("selected");
            mostrarEntrenadores();
            actualizarAcc();
        };
    });
    mostrarEntrenadores();
    actualizarAcc();
}

function mostrarEntrenadores() {
    const opciones = entrenadores.filter(t => !sedeAcc || t.sede === sedeAcc);
    $("entrenadores").innerHTML = opciones.length ? opciones.map(t =>
        '<article class="card"><img src="assets/images/entrenador.svg" alt="Icono de perfil">' +
        '<div class="card-body"><h3>' + t.nombre + '</h3><p>' + t.descripcion +
        '</p><p>' + t.sede + '</p><button class="secondary elegirEntrenador" data-nombre="' + t.nombre +
        '"' + (!sedeAcc ? ' disabled' : '') + '>Seleccionar</button></div></article>'
    ).join("") : "<p>No hay perfiles disponibles para esta sede. Puedes elegir otra sede.</p>";
    $("entrenadores").querySelectorAll(".elegirEntrenador").forEach(b => {
        b.onclick = () => {
            entrenador = b.dataset.nombre;
            $("entrenadores").querySelectorAll(".card").forEach(c => c.classList.remove("selected"));
            b.closest(".card").classList.add("selected");
            actualizarAcc();
        };
    });
}

function actualizarAcc() {
    $("seleccionAcc").textContent = (sedeAcc || "Sin sede seleccionada") + " · " + (entrenador || "Sin entrenador seleccionado") + " · " + (actividad || "Sin actividad seleccionada");
    $("iniciarAcc").disabled = !(sedeAcc && entrenador && actividad);
}

["soloAcc", "diaAcc", "horaAcc"].forEach(id => $(id).addEventListener("change", mostrarAcc));
$("verSedes").onclick = mostrarAcc;

$("iniciarAcc").onclick = () => confirmar("¿Confirmar la selección con " + entrenador + " en " + sedeAcc + "? No se hará una reserva real.", () => {
    $("estadoAcc").textContent = "Selección confirmada en la demostración.";
});

function cambiarTexto(delta) {
    tamano = Math.max(16, Math.min(24, tamano + delta));
    document.documentElement.style.fontSize = tamano + "px";
}

$("menos").onclick = () => cambiarTexto(-2);
$("mas").onclick = () => cambiarTexto(2);
$("contraste").onclick = () => {
    const activo = document.body.classList.toggle("high");
    $("contraste").setAttribute("aria-pressed", String(activo));
};

window.addEventListener("hashchange", navegar);
mostrarGrupo();
mostrarAcc();
navegar();
