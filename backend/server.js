const express = require("express");
const fs = require("fs");
const path = require("path");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

// Caminhos
const DATA_PATH = path.join(__dirname, "data.json");
const PUBLIC_PATH = path.join(__dirname, "..", "public");

// Middlewares
app.use(cors());
app.use(express.json());

// Util: carregar/salvar JSON (sincrono simples p/ evento pequeno)
function loadData() {
  try {
    const raw = fs.readFileSync(DATA_PATH, "utf-8");
    const obj = JSON.parse(raw);
    if (!obj || !Array.isArray(obj.projects)) throw new Error("data inválido");
    return obj;
  } catch (e) {
    console.error("Erro ao carregar data.json:", e.message);
    return { projects: [] };
  }
}

function saveData(data) {
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2), "utf-8");
}

// API: listar projetos e votos
app.get("/api/projects", (req, res) => {
  const data = loadData();
  res.json(data.projects);
});

// API: votar em um projeto
app.post("/api/vote", (req, res) => {
  const { id } = req.body || {};
  if (typeof id !== "number") {
    return res.status(400).json({ error: "Campo 'id' numérico é obrigatório." });
  }

  const data = loadData();
  const idx = data.projects.findIndex(p => p.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: "Projeto não encontrado." });
  }

  data.projects[idx].votes = Number(data.projects[idx].votes || 0) + 1;
  saveData(data);
  return res.json({ ok: true, project: data.projects[idx] });
});

// (Opcional) reset local — útil para organizar ambiente entre dias de feira
app.post("/api/reset", (req, res) => {
  const initial = {
    projects: [
      { id: 1, name: "Robô Seguidor de Linha", votes: 0 },
      { id: 2, name: "Estufa Automatizada com IoT", votes: 0 },
      { id: 3, name: "App de RA para Educação", votes: 0 },
      { id: 4, name: "Sistema de Irrigação Inteligente", votes: 0 },
      { id: 5, name: "Gerador de Energia Eólica Caseiro", votes: 0 },
      { id: 6, name: "Plataforma E-learning Gamificada", votes: 0 }
    ]
  };
  saveData(initial);
  res.json({ ok: true });
});

// Servir frontend estático
// Servir arquivos estáticos do frontend
app.use(express.static(PUBLIC_PATH));

// Fallback para SPA (qualquer rota que NÃO comece com /api)
app.get(/^\/(?!api\/).*/, (req, res) => {
  res.sendFile(path.join(PUBLIC_PATH, "index.html"));
});



app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});
