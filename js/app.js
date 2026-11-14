import { APP_VERSION, POR_PAGINA, SECCIONES, TEXT } from "./config.js";
import { publicarMeta } from "./meta.js";

const OCULTOS = {
  atoms: true,
  params: true,
  engine_mapping: true,
  godot_data_mapping: true,
  engine_contract: true,
  skill_flow: true,
  atom_types: true,
  skill_flow_syntax: true,
  memory_file: true,
  controller: true,
  input_device_schema: true,
  position: true,
  rotation: true,
  environment: true
};

const SALTAR = {
  atoms: true,
  bindings: true,
  instances: true,
  combo_triggers: true,
  schema: true,
  memory_schema: true,
  stats: true,
  visual: true,
  state: true,
  controls: true,
  skill_allocations: true,
  narrative_state: true,
  default_gamepad: true,
  default_keyboard_mouse: true,
  trigger_sensitivity: true,
  formulas: true,
  elemental_matrix: true
};

const ETIQUETA = {
  premise: "Premisa",
  description: "Descripción",
  setting: "Escenario",
  the_guide: "El Guía",
  player_origin: "Origen",
  genre: "Género",
  name: "Nombre",
  title: "Título",
  nature: "Naturaleza",
  role: "Papel",
  personality: "Carácter",
  visual_hint: "Presencia",
  mechanical_role: "En el sistema",
  rules_of_reality: "Reglas de la realidad",
  era: "Época",
  previous_life: "Vida anterior",
  rebirth_moment: "El despertar",
  initial_state: "Al nacer",
  design_principles: "Principios",
  structure: "Partes",
  elements: "Elementos",
  attributes: "Atributos",
  elemental_statuses: "Estados elementales",
  classic_statuses: "Estados",
  world_physics: "Gravedad",
  movement_rules: "Movimiento",
  combat_rules: "Combate",
  time_scale: "Tiempo",
  display_name: "Nombre",
  behavior: "Conducta",
  stats: "Cifras",
  visual: "Aspecto",
  innate_skills: "Skills de nacimiento",
  learned_skills: "Skills aprendidas",
  examples: "Ejemplos",
  base_properties: "Propiedades",
  rule: "Regla",
  formula: "Fórmula",
  formulas: "Fórmulas",
  bindings: "Controles",
  default_gamepad: "Mando",
  default_keyboard: "Teclado"
};

function texto(valor) {
  if (valor == null) return "";
  if (typeof valor === "string") return valor.trim();
  if (typeof valor === "number" || typeof valor === "boolean") return String(valor);
  return "";
}

function etiqueta(clave) {
  return ETIQUETA[clave] || clave.replace(/_/g, " ");
}

function el(tag, clase, contenido) {
  const n = document.createElement(tag);
  if (clase) n.className = clase;
  if (contenido) n.textContent = contenido;
  return n;
}

function plano(valor) {
  return texto(valor).normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function palabras(valor) {
  return plano(valor).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
}

function claveAncla(valor) {
  return plano(valor).replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "");
}

function tienePrefijo(campos, consulta) {
  const terminos = palabras(consulta);
  if (!terminos.length) return false;
  const bolsa = [];
  campos.forEach(function (campo) {
    palabras(campo).forEach(function (w) { bolsa.push(w); });
  });
  return terminos.every(function (t) {
    return bolsa.some(function (w) { return w.startsWith(t); });
  });
}

function esSkill(item) {
  return !!(item && typeof item === "object" && !Array.isArray(item) && typeof item.name === "string" && typeof item.id === "string");
}

function anclaDe(obj, titulo) {
  return texto(obj.id) || texto(obj.entity_id) || (titulo ? claveAncla(titulo) : "");
}

function tarjetaSkill(skill) {
  const art = el("article", "ficha");
  const ancla = anclaDe(skill, skill.name);
  if (ancla) art.id = "e-" + ancla;
  art.appendChild(el("h3", "", skill.name));
  if (texto(skill.description)) art.appendChild(el("p", "", skill.description));
  if (texto(skill.lore)) art.appendChild(el("p", "lore", skill.lore));
  const datos = [];
  if (typeof skill.stamina_cost === "number") datos.push("aguante " + skill.stamina_cost);
  if (typeof skill.cooldown === "number" && skill.cooldown > 0) datos.push("espera " + skill.cooldown);
  if (skill.is_innate === true) datos.push("innata");
  if (datos.length) art.appendChild(el("p", "meta", datos.join(" · ")));
  return art;
}

const YA = { premise: true, description: true, lore: true, rule: true, name: true, title: true, display_name: true, system: true, concept: true, strong_vs: true, weak_vs: true };

function filas(obj) {
  const dl = el("dl", "pares");
  Object.keys(obj).forEach(function (clave) {
    if (OCULTOS[clave] || YA[clave]) return;
    const valor = obj[clave];
    const planoValor = texto(valor);
    if (!planoValor) return;
    dl.appendChild(el("dt", "", etiqueta(clave)));
    const dd = el("dd");
    if (clave === "color" && /^#[0-9a-fA-F]{6}$/.test(planoValor)) {
      const m = el("span", "muestra");
      m.style.background = planoValor;
      dd.appendChild(m);
    }
    dd.appendChild(document.createTextNode(planoValor));
    dl.appendChild(dd);
  });
  return dl.childNodes.length ? dl : null;
}

function pintar(dato, profundidad) {
  const caja = document.createDocumentFragment();
  if (dato == null || profundidad > 5) return caja;
  if (typeof dato === "string" || typeof dato === "number" || typeof dato === "boolean") {
    const t = texto(dato);
    if (t) caja.appendChild(el("p", "", t));
    return caja;
  }
  if (Array.isArray(dato)) {
    if (dato.every(esSkill)) {
      dato.forEach(function (skill) { caja.appendChild(tarjetaSkill(skill)); });
      return caja;
    }
    if (dato.every(function (item) { return typeof item === "string" || typeof item === "number"; })) {
      const ul = el("ul");
      dato.forEach(function (item) { ul.appendChild(el("li", "", texto(item))); });
      caja.appendChild(ul);
      return caja;
    }
    dato.forEach(function (item) { caja.appendChild(pintar(item, profundidad + 1)); });
    return caja;
  }
  if (typeof dato !== "object") return caja;
  const titulo = texto(dato.display_name) || texto(dato.name) || texto(dato.title) || texto(dato.system) || texto(dato.concept);
  const ancla = anclaDe(dato, titulo);
  let destino = caja;
  if (ancla && titulo && profundidad > 0) {
    const wrap = el("div", "entrada");
    wrap.id = "e-" + ancla;
    caja.appendChild(wrap);
    destino = wrap;
  }
  if (titulo && profundidad > 0) destino.appendChild(el("h3", "", titulo));
  ["premise", "description", "lore", "rule"].forEach(function (clave) {
    const t = texto(dato[clave]);
    if (t) destino.appendChild(el("p", clave === "lore" ? "lore" : "", t));
  });
  if (Array.isArray(dato.strong_vs) || Array.isArray(dato.weak_vs)) {
    const p = el("p", "meta");
    if (dato.strong_vs && dato.strong_vs.length) p.appendChild(document.createTextNode(TEXT.fuerte + " " + dato.strong_vs.join(", ") + ". "));
    if (dato.weak_vs && dato.weak_vs.length) p.appendChild(document.createTextNode(TEXT.debil + " " + dato.weak_vs.join(", ") + "."));
    if (p.textContent) destino.appendChild(p);
  }
  const planos = filas(dato);
  if (planos) destino.appendChild(planos);
  Object.keys(dato).forEach(function (clave) {
    if (OCULTOS[clave]) return;
    const valor = dato[clave];
    if (valor == null || typeof valor === "string" || typeof valor === "number" || typeof valor === "boolean") return;
    if (clave === "premise" || clave === "description" || clave === "lore" || clave === "rule") return;
    if (clave === "strong_vs" || clave === "weak_vs") return;
    const bloque = el("section", "bloque");
    bloque.appendChild(el("h3", "", etiqueta(clave)));
    bloque.appendChild(pintar(valor, profundidad + 1));
    if (bloque.childNodes.length > 1) destino.appendChild(bloque);
  });
  return caja;
}

function nav(activa) {
  const barra = document.getElementById("secciones");
  barra.replaceChildren();
  SECCIONES.forEach(function (sec) {
    const b = el("button", activa === sec.id ? "on" : "", sec.titulo);
    b.type = "button";
    b.setAttribute("aria-pressed", activa === sec.id ? "true" : "false");
    b.addEventListener("click", function () { abrir(sec.id); });
    barra.appendChild(b);
  });
}

function abrir(id, ancla) {
  const sec = SECCIONES.find(function (item) { return item.id === id; }) || SECCIONES[0];
  nav(sec.id);
  const hoja = document.getElementById("hoja");
  hoja.replaceChildren(el("h2", "", sec.titulo), el("p", "cargando", "…"));
  location.hash = sec.id;
  Promise.all(sec.archivos.map(function (ruta) {
    return fetch(ruta).then(function (res) {
      if (!res.ok) throw new Error(ruta);
      return res.json();
    });
  })).then(function (datos) {
    hoja.replaceChildren(el("h2", "", sec.titulo));
    datos.forEach(function (dato) { hoja.appendChild(pintar(dato, 0)); });
    if (hoja.childNodes.length < 2) hoja.appendChild(el("p", "", TEXT.vacio));
    if (ancla) {
      const destino = document.getElementById("e-" + ancla);
      if (destino) {
        destino.classList.add("visto");
        destino.scrollIntoView({ block: "start" });
      } else {
        hoja.scrollTop = 0;
      }
    } else {
      hoja.scrollTop = 0;
    }
  }).catch(function () {
    hoja.replaceChildren(el("h2", "", sec.titulo), el("p", "", TEXT.error));
  });
}

function nombreDe(obj) {
  return texto(obj.display_name) || texto(obj.name) || texto(obj.title) || texto(obj.system) || texto(obj.concept);
}

function recoger(dato, seccion, lista, enLista) {
  if (dato == null) return;
  if (Array.isArray(dato)) {
    dato.forEach(function (item) { recoger(item, seccion, lista, true); });
    return;
  }
  if (typeof dato !== "object") return;
  const titulo = nombreDe(dato);
  const nombre = titulo || (enLista ? texto(dato.id) : "");
  if (nombre) {
    const tipo = texto(dato.type) || texto(dato.category) || texto(dato.archetype) || seccion.titulo;
    const descripcion = texto(dato.description) || texto(dato.lore) || texto(dato.premise) || texto(dato.rule) || texto(dato.note);
    lista.push({
      seccion: seccion.id,
      parte: seccion.titulo,
      ancla: anclaDe(dato, nombre),
      nombre: nombre,
      tipo: tipo,
      descripcion: descripcion
    });
  }
  Object.keys(dato).forEach(function (clave) {
    if (OCULTOS[clave] || SALTAR[clave]) return;
    const valor = dato[clave];
    if (valor && typeof valor === "object") recoger(valor, seccion, lista, Array.isArray(valor));
  });
}

let indice = null;
let carga = null;
let pagina = 0;
let visibles = [];

function cargarIndice() {
  if (carga) return carga;
  const pedidos = [];
  SECCIONES.forEach(function (sec) {
    sec.archivos.forEach(function (ruta) {
      pedidos.push({ sec: sec, ruta: ruta });
    });
  });
  carga = Promise.all(pedidos.map(function (p) {
    return fetch(p.ruta).then(function (res) {
      if (!res.ok) throw new Error(p.ruta);
      return res.json().then(function (dato) { return { sec: p.sec, dato: dato }; });
    });
  })).then(function (partes) {
    const lista = [];
    SECCIONES.forEach(function (sec) {
      lista.push({
        seccion: sec.id,
        parte: sec.titulo,
        ancla: "",
        nombre: sec.titulo,
        tipo: sec.titulo,
        descripcion: ""
      });
    });
    partes.forEach(function (p) { recoger(p.dato, p.sec, lista, Array.isArray(p.dato)); });
    indice = lista;
    return lista;
  }).catch(function () {
    carga = null;
    throw new Error("indice");
  });
  return carga;
}

function cerrarBusca() {
  document.querySelector(".app").classList.remove("con-busca");
  const caja = document.getElementById("hallazgos");
  caja.hidden = true;
  caja.replaceChildren();
  pagina = 0;
  visibles = [];
}

function irA(item) {
  const caja = document.getElementById("q");
  caja.value = "";
  cerrarBusca();
  caja.blur();
  abrir(item.seccion, item.ancla);
}

function pintarPagina() {
  const caja = document.getElementById("hallazgos");
  caja.replaceChildren();
  if (!visibles.length) {
    caja.appendChild(el("p", "aviso", TEXT.nada));
    return;
  }
  const total = Math.ceil(visibles.length / POR_PAGINA);
  if (pagina >= total) pagina = total - 1;
  if (pagina < 0) pagina = 0;
  const desde = pagina * POR_PAGINA;
  const hoja = visibles.slice(desde, desde + POR_PAGINA);
  const lista = el("div", "lista");
  hoja.forEach(function (item) {
    const b = el("button", "resultado");
    b.type = "button";
    b.appendChild(el("span", "nombre", item.nombre));
    const tipo = item.tipo && item.tipo !== item.parte ? item.parte + " · " + item.tipo : item.parte;
    b.appendChild(el("span", "tipo", tipo));
    b.addEventListener("click", function () { irA(item); });
    lista.appendChild(b);
  });
  caja.appendChild(lista);
  if (total > 1) {
    const bar = el("div", "paginas");
    const ant = el("button", "", TEXT.anterior);
    ant.type = "button";
    ant.disabled = pagina === 0;
    ant.addEventListener("click", function () { pagina -= 1; pintarPagina(); });
    const sig = el("button", "", TEXT.siguiente);
    sig.type = "button";
    sig.disabled = pagina >= total - 1;
    sig.addEventListener("click", function () { pagina += 1; pintarPagina(); });
    bar.appendChild(ant);
    bar.appendChild(el("span", "cuenta", (pagina + 1) + " / " + total));
    bar.appendChild(sig);
    caja.appendChild(bar);
  }
}

function mostrarBusca() {
  document.querySelector(".app").classList.add("con-busca");
  const caja = document.getElementById("hallazgos");
  caja.hidden = false;
}

function buscar() {
  const consulta = document.getElementById("q").value;
  if (!palabras(consulta).length) {
    cerrarBusca();
    return;
  }
  mostrarBusca();
  const caja = document.getElementById("hallazgos");
  caja.replaceChildren(el("p", "aviso cargando", "…"));
  cargarIndice().then(function (lista) {
    if (!palabras(document.getElementById("q").value).length) return;
    visibles = lista.filter(function (item) {
      return tienePrefijo([item.nombre, item.tipo, item.descripcion, item.parte], document.getElementById("q").value);
    });
    pagina = 0;
    pintarPagina();
  }).catch(function () {
    caja.replaceChildren(el("p", "aviso", TEXT.error));
  });
}

function inicio() {
  document.getElementById("version").textContent = TEXT.marca + " v" + APP_VERSION;
  publicarMeta();
  const caja = document.getElementById("q");
  caja.addEventListener("focus", function () { cargarIndice(); });
  caja.addEventListener("input", buscar);
  caja.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") {
      caja.value = "";
      buscar();
      caja.blur();
    } else if (ev.key === "Enter") {
      ev.preventDefault();
      const primero = document.querySelector("#hallazgos .resultado");
      if (primero) primero.click();
    }
  });
  const pedido = (location.hash || "").replace(/^#/, "");
  abrir(SECCIONES.some(function (sec) { return sec.id === pedido; }) ? pedido : SECCIONES[0].id);
}

inicio();

if (!new URLSearchParams(location.search).has("nosw") && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(function () {});
}
