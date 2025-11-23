
const user = JSON.parse(localStorage.getItem("user"));

if (!user) {
  alert("Você precisa estar logado.");
  window.location.href = "index.html";
}


document.getElementById("userName").textContent = user.username;


document.getElementById("logoutBtn").addEventListener("click", () => {
  localStorage.removeItem("user");
  window.location.href = "index.html";
});


const userMenuBtn = document.getElementById("userMenuBtn");
const userDropdown = document.getElementById("userDropdown");

userMenuBtn.addEventListener("click", () => {
  userDropdown.style.display =
    userDropdown.style.display === "block" ? "none" : "block";
});

// Fechar o menu ao clicar fora
document.addEventListener("click", (e) => {
  if (!userMenuBtn.contains(e.target)) {
    userDropdown.style.display = "none";
  }
});

window.irPerfil = function () {
  window.location.href = "perfil.htm";
}

window.irHistorico = function () {
  window.location.href = "historico.htm";
}



// novis

async function carregarHistorico() {
  try {
    const resposta = await fetch("http://localhost:3000/api/doacoes");
    if (!resposta.ok) throw new Error("Erro do servidor");

    const doacoes = await resposta.json();
    const lista = document.getElementById("listaHistorico");
    lista.innerHTML = "";

    const minhasDoacoes = doacoes.filter(d => d.nome_usuario === user.username);

    if (!minhasDoacoes || minhasDoacoes.length === 0) {
      lista.innerHTML = "<p>Nenhuma doação registrada.</p>";
      return;
    }

    minhasDoacoes.forEach((d) => {
      const item = document.createElement("div");
      item.classList.add("doacao-item");

      item.innerHTML = `
        <h3>${d.titulo}</h3>
        <p><strong>Descrição:</strong> ${d.descricao}</p>
        <p><strong>Categoria:</strong> ${d.categoria}</p>
        <p><strong>Data:</strong> ${new Date(d.data_doacao).toLocaleString("pt-BR")}</p>
        <p><strong>Status:</strong> ${d.status}</p>
      `;

      lista.appendChild(item);
    });

  } catch (erro) {
    console.error("Erro ao carregar histórico:", erro);
    alert("Erro ao carregar o histórico. Veja o console.");
  }
}

document.addEventListener("DOMContentLoaded", carregarHistorico);
