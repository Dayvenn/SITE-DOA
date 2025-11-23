
const user = JSON.parse(localStorage.getItem("user"));


if (!user || !user.isAdmin) {
  alert("Acesso negado. Você precisa ser um administrador.");
  window.location.href = "index.html";
}


document.getElementById("userName").textContent = user.username;

const userMenuBtn = document.getElementById("userMenuBtn");
const userDropdown = document.getElementById("userDropdown");

userMenuBtn.addEventListener("click", () => {
  userDropdown.style.display =
    userDropdown.style.display === "block" ? "none" : "block";
});

document.addEventListener("click", (e) => {
  if (!userMenuBtn.contains(e.target)) userDropdown.style.display = "none";
});


document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("user");
  window.location.href = "index.html";
});


window.irPerfil = () => window.location.href = "perfil.htm";
window.irHistorico = () => window.location.href = "historico.htm";




// chama

const lista = document.getElementById("listaHistorico");


let historicoAprovadas = [];
let historicoRecusadas = [];


async function carregarDoacoes() {
  lista.innerHTML = "<p>Carregando doações...</p>";

  try {
    const resposta = await fetch("http://localhost:3000/api/doacoes");
    if (!resposta.ok) throw new Error("Erro ao buscar doações");

    const doacoes = await resposta.json();
    lista.innerHTML = "";

    if (!doacoes || doacoes.length === 0) {
      lista.innerHTML = "<p>Nenhuma doação registrada.</p>";
      return;
    }

    doacoes.forEach(d => criarDoacaoItem(d));

    atualizarHistorico(); // Atualiza histórico existente
  } catch (erro) {
    console.error("Erro ao carregar doações:", erro);
    lista.innerHTML = "<p>Erro ao carregar doações. Veja o console.</p>";
  }
}


function criarDoacaoItem(d) {
  const item = document.createElement("div");
  item.classList.add("doacao-item");
  item.dataset.id = d.id;

  item.innerHTML = `
    <h3>${d.titulo}</h3>
    <p><strong>Doador:</strong> ${d.nome_usuario}</p>
    <p><strong>Descrição:</strong> ${d.descricao}</p>
    <p><strong>Categoria:</strong> ${d.categoria}</p>
    ${d.imagem ? `<img src="${d.imagem}" alt="Imagem da doação" class="doacao-img">` : ""}
    <p><strong>Data:</strong> ${new Date(d.data_doacao).toLocaleString("pt-BR")}</p>
    <p><strong>Status:</strong> ${d.status}</p>
    <div class="botoes">
      <button class="aprovar">✅ Aprovar</button>
      <button class="recusar">❌ Recusar</button>
    </div>
  `;


  const btnAprovar = item.querySelector(".aprovar");
  const btnRecusar = item.querySelector(".recusar");

  btnAprovar.addEventListener("click", () => atualizarStatus(d.id, "aprovada", item, d));
  btnRecusar.addEventListener("click", () => atualizarStatus(d.id, "recusada", item, d));

  lista.appendChild(item);
}


async function atualizarStatus(id, status, itemElement, doacao) {
  try {
    const resposta = await fetch(`http://localhost:3000/api/doacoes/${id}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });

    const dados = await resposta.json();

    if (resposta.ok) {
      alert(dados.msg || "Status atualizado!");

      
      itemElement.remove();

      
      if (status === "aprovada") historicoAprovadas.push(doacao);
      else historicoRecusadas.push(doacao);

      atualizarHistorico();
    } else {
      alert(dados.msg || "Erro ao atualizar status");
    }
  } catch (erro) {
    console.error("Erro ao atualizar status:", erro);
    alert("Erro ao atualizar status da doação.");
  }
}

function atualizarHistorico() {
  const historicoDiv = document.getElementById("historicoSecao");

  if (!historicoDiv) {
    const div = document.createElement("div");
    div.id = "historicoSecao";
    div.innerHTML = "<h2>Histórico de Doações</h2>";
    lista.parentNode.insertBefore(div, lista.nextSibling);
  }

  const div = document.getElementById("historicoSecao");
  div.innerHTML = "<h2>Histórico de Doações</h2>";

  if (historicoAprovadas.length > 0) {
    div.innerHTML += "<h3>Aprovadas</h3>";
    historicoAprovadas.forEach(d => {
      div.innerHTML += `
        <div class="doacao-item historico">
          <h4>${d.titulo}</h4>
          <p><strong>Doador:</strong> ${d.nome_usuario}</p>
          ${d.imagem ? `<img src="${d.imagem}" alt="Imagem" class="doacao-img">` : ""}
        </div>
      `;
    });
  }

  if (historicoRecusadas.length > 0) {
    div.innerHTML += "<h3>Recusadas</h3>";
    historicoRecusadas.forEach(d => {
      div.innerHTML += `
        <div class="doacao-item historico">
          <h4>${d.titulo}</h4>
          <p><strong>Doador:</strong> ${d.nome_usuario}</p>
          ${d.imagem ? `<img src="${d.imagem}" alt="Imagem" class="doacao-img">` : ""}
        </div>
      `;
    });
  }
}


document.addEventListener("DOMContentLoaded", carregarDoacoes);
