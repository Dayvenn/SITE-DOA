
import Fastify from "fastify";
import cors from "@fastify/cors";
import fastifyStatic from "@fastify/static";
import fastifyMultipart from "@fastify/multipart";
import path from "path";
import fs from "fs";
import mysql from "mysql2/promise";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const fastify = Fastify({ logger: true });


fastify.register(fastifyStatic, {
  root: path.join(__dirname, "public"),
  prefix: "/",
});


fastify.register(cors, {
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
});


fastify.register(fastifyMultipart, {
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});


// SGBD

const db = await mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "57325124",
  database: "Doa",
  port: 3306,
});



// CADASTRO

fastify.post("/api/cadastro", async (request, reply) => {
  const { nome, email, senha } = request.body;
  try {
    await db.execute(
      "INSERT INTO usuarios (nome, email, senha, tipoConta, criado_em) VALUES (?, ?, ?, false, NOW())",
      [nome, email, senha]
    );
    return reply.send({ msg: "Cadastrado com sucesso!" });
  } catch (err) {
    console.error("Erro no cadastro:", err);
    return reply.status(500).send({ msg: "Erro ao cadastrar" });
  }
});


// LOGIN

fastify.post("/login", async (request, reply) => {
  const { username, password } = request.body;
  try {
    const [rows] = await db.execute(
      "SELECT id, nome, email, tipoConta FROM usuarios WHERE email = ? AND senha = ?",
      [username, password]
    );

    if (rows.length > 0) {
      const usuario = rows[0];
      return reply.send({
        success: true,
        id: usuario.id,
        username: usuario.nome,
        email: usuario.email,
        tipo_conta: usuario.tipoConta,
      });
    } else {
      return reply.status(401).send({
        success: false,
        message: " Usuario não encontrado ",
      });
    }
  } catch (err) {
    console.error("Erro no login:", err);
    return reply.status(500).send({ success: false, message: "Erro no servidor." });
  }
});


// FOTO DOAÇÃO 

fastify.post("/api/doacao", async (request, reply) => {
  try {
    const data = await request.file(); 
    const fields = data.fields;

    const usuario_id = fields.usuario_id.value;
    const titulo = fields.titulo.value;
    const descricao = fields.descricao.value;
    const categoria = fields.categoria.value;

    if (!data) {
      return reply.status(400).send({ msg: "Imagem obrigatória!" });
    }

   
    const uploadDir = path.join(__dirname, "public/uploads");
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

   
    const fileExt = path.extname(data.filename);
    const fileName = `doacao_${Date.now()}${fileExt}`;
    const filePath = path.join(uploadDir, fileName);

    
    const fileStream = fs.createWriteStream(filePath);
    await new Promise((resolve, reject) => {
      data.file.pipe(fileStream);
      data.file.on("end", resolve);
      data.file.on("error", reject);
    });

    
    await db.execute(
      "INSERT INTO doacoes (usuario_id, titulo, descricao, categoria, imagem) VALUES (?, ?, ?, ?, ?)",
      [usuario_id, titulo, descricao, categoria, `/uploads/${fileName}`]
    );

    return reply.send({ msg: "Doação registrada com sucesso!" });
  } catch (err) {
    console.error("Erro ao registrar doação:", err);
    return reply.status(500).send({ msg: "Erro ao registrar doação." });
  }
});


// LISTAR DOAÇÕES

fastify.get("/api/doacoes", async (request, reply) => {
  try {
    const [rows] = await db.execute(`
      SELECT d.id, d.titulo, d.descricao, d.categoria, d.status, d.data_doacao, d.imagem, u.nome AS nome_usuario
      FROM doacoes d
      JOIN usuarios u ON d.usuario_id = u.id
      ORDER BY d.data_doacao DESC
    `);
    return reply.send(rows);
  } catch (err) {
    console.error("Erro ao listar doações:", err);
    return reply.status(500).send({ msg: "Erro ao listar doações" });
  }
});


// ALTERAR STATUS

fastify.put("/api/doacoes/:id/status", async (request, reply) => {
  const { id } = request.params;
  const { status } = request.body;

  try {
    await db.execute("UPDATE doacoes SET status = ? WHERE id = ?", [status, id]);
    reply.send({ msg: `Doação ${status.toLowerCase()} com sucesso!` });
  } catch (err) {
    console.error("Erro ao atualizar status:", err);
    reply.status(500).send({ msg: "Erro ao atualizar status" });
  }
});


// HISTÓRICO USUÁRIO

fastify.get("/api/doacoes/usuario/:id", async (request, reply) => {
  const { id } = request.params;
  try {
    const [rows] = await db.execute(`
      SELECT d.id, d.titulo, d.descricao, d.categoria, d.status, d.data_doacao, d.imagem
      FROM doacoes d
      WHERE d.usuario_id = ?
      ORDER BY d.data_doacao DESC
    `, [id]);
    return reply.send(rows);
  } catch (err) {
    console.error("Erro ao buscar histórico:", err);
    return reply.status(500).send({ msg: "Erro ao buscar histórico" });
  }
});


// SERVIDOR

const start = async () => {
  try {
    await fastify.listen({ port: 3000 });
    console.log("Servidor rodando em http://localhost:3000");
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
