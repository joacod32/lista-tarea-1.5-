const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");

const app = express();
const PORT = 3000;


app.use(cors());
app.use(express.json());


app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});


const tareasPath = path.join(__dirname, "tareas.json");


function leerTareas() {
  if (!fs.existsSync(tareasPath)) {
    fs.writeFileSync(tareasPath, "[]");
  }
  return JSON.parse(fs.readFileSync(tareasPath, "utf8"));
}

function guardarTareas(tareas) {
  fs.writeFileSync(tareasPath, JSON.stringify(tareas, null, 2));
}


app.get("/tareas", (req, res) => {
  res.json(leerTareas());
});


app.post("/tareas", (req, res) => {
  const tareas = leerTareas();
  const nueva = {
    id: Date.now(),
    texto: req.body.texto,
    categoria: req.body.categoria || "otro",
    completada: req.body.completada || false,
    favorita: req.body.favorita || false
  };
  tareas.push(nueva);
  guardarTareas(tareas);
  res.json(nueva);
});


app.put("/tareas/:id", (req, res) => {
  let tareas = leerTareas();
  const id = parseInt(req.params.id);
  tareas = tareas.map(t =>
    t.id === id ? { ...t, ...req.body } : t
  );
  guardarTareas(tareas);
  res.json({ ok: true });
});


app.put("/tareas/:id/toggle", (req, res) => {
  let tareas = leerTareas();
  const id = parseInt(req.params.id);
  tareas = tareas.map(t =>
    t.id === id ? { ...t, completada: !t.completada } : t
  );
  guardarTareas(tareas);
  res.json({ ok: true });
});


app.put("/tareas/:id/favorito", (req, res) => {
  let tareas = leerTareas();
  const id = parseInt(req.params.id);
  tareas = tareas.map(t =>
    t.id === id ? { ...t, favorita: !t.favorita } : t
  );
  guardarTareas(tareas);
  res.json({ ok: true });
});


app.delete("/tareas/:id", (req, res) => {
  let tareas = leerTareas();
  const id = parseInt(req.params.id);
  tareas = tareas.filter(t => t.id !== id);
  guardarTareas(tareas);
  res.json({ ok: true });
});


app.delete("/tareas", (req, res) => {
  guardarTareas([]);
  res.json({ ok: true });
});


app.delete("/tareas/categoria/:cat", (req, res) => {
  let tareas = leerTareas();
  const categoria = req.params.cat;
  tareas = tareas.filter(t => t.categoria !== categoria);
  guardarTareas(tareas);
  res.json({ ok: true });
});


app.listen(PORT, () => {
  console.log(` Servidor corriendo en http://localhost:${PORT}`);
});
