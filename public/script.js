const lista = document.getElementById("listaTareas");
const input = document.getElementById("tareaInput");
const categoria = document.getElementById("categoriaInput");
const filtro = document.getElementById("filtroCategoria");

let tareas = [];

async function cargarTareas() {
  const res = await fetch("/tareas");
  tareas = await res.json();

  if (filtro.value !== "todas") {
    tareas = tareas.filter(t => t.categoria === filtro.value);
  }

  mostrarTareas();
}

async function agregarTarea() {
  const texto = input.value.trim();
  const regex = /^[a-zA-Z0-9]{1,25}$/;

  if (!regex.test(texto)) {
    alertify.error("❌ Solo letras y números, máx 25 caracteres.");
    return;
  }

  const nueva = { 
    texto: texto, 
    categoria: categoria.value, 
    completada: false, 
    favorita: false 
  };

  await fetch("/tareas", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(nueva)
  });

  input.value = "";
  alertify.success("✅ Tarea añadida correctamente");
  cargarTareas();
}


async function editarTarea(id) {
  const tarea = tareas.find(t => t.id === id);
  if (!tarea) return;

  const nuevoTexto = prompt("Editá la tarea:", tarea.texto);
  if (nuevoTexto === null) return;

  /*ahora también permite editar la categoría */
  let nuevaCategoria = prompt(
    `Categoría actual: ${tarea.categoria}\nEscribí nueva categoría (o dejá vacío para mantener la actual):`
  );

  if (!nuevaCategoria || nuevaCategoria.trim() === "") {
    nuevaCategoria = tarea.categoria;
  }

  await fetch(`/tareas/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ texto: nuevoTexto.trim(), categoria: nuevaCategoria.trim() })
  });

  alertify.success("✏️ Tarea editada con éxito");
  cargarTareas();
}

async function toggleCompletar(id) {
  await fetch(`/tareas/${id}/toggle`, { method: "PUT" });
  alertify.message("✔️ Estado cambiado");
  cargarTareas();
}

async function toggleFavorito(id) {
  await fetch(`/tareas/${id}/favorito`, { method: "PUT" });
  alertify.message("⭐ Favorito actualizado");
  cargarTareas();
}

async function borrarTarea(id, texto) {
  alertify.confirm(
    "Eliminar tarea",
    `¿Seguro que quieres borrar la tarea: "${texto}"?`,
    async function() {
      await fetch(`/tareas/${id}`, { method: "DELETE" });
      alertify.success("🗑️ Tarea eliminada");
      cargarTareas();
    },
    function() {
      alertify.message("❎ Cancelado");
    }
  );
}

async function borrarTodas() {
  const categoriaFiltro = filtro.value;
  const mensaje = categoriaFiltro === "todas"
    ? "¿Borrar TODAS las tareas?"
    : `¿Borrar todas las tareas de la categoría "${categoriaFiltro}"?`;

  alertify.confirm(
    "Eliminar todas las tareas",
    mensaje,
    async function() {
      if (categoriaFiltro === "todas") {
        await fetch("/tareas", { method: "DELETE" });
      } else {
        await fetch(`/tareas/categoria/${categoriaFiltro}`, { method: "DELETE" });
      }
      alertify.success("🧹 Tareas eliminadas");
      cargarTareas();
    },
    function() {
      alertify.message("❎ Cancelado");
    }
  );
}


function mostrarTareas() {
  lista.innerHTML = "";

  /*  los favoritos aparecen arriba */
  const tareasOrdenadas = [...tareas].sort((a, b) => {
    if (a.favorita === b.favorita) return 0;
    return a.favorita ? -1 : 1;
  });

  tareasOrdenadas.forEach((t) => {
    const li = document.createElement("li");
    li.className = (t.completada ? "completada " : "") + (t.favorita ? "favorita" : "");

    li.innerHTML = `
      <span>${t.texto}</span>
      <span class="categoria">${t.categoria}</span>
      <div>
        <button onclick="toggleCompletar(${t.id})">${t.completada ? "✅ Destachar" : "✔️ Tachar"}</button>
        <button onclick="editarTarea(${t.id})">✏️</button>
        <button onclick="toggleFavorito(${t.id})">${t.favorita ? "⭐ Quitar" : "⭐ Fav"}</button>
        <button onclick="borrarTarea(${t.id}, '${t.texto}')">❌</button>
      </div>
    `;
    lista.appendChild(li);
  });
}

cargarTareas();

/*Agregar tareas presionando Enter*/
input.addEventListener("keypress", function(event) {
  if (event.key === "Enter") {
    event.preventDefault();
    agregarTarea();
  }
});
