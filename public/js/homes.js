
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


const cardDoar = document.getElementById("cardDoar");
const doacaoModal = document.getElementById("doacaoModal");
const closeDoacao = document.getElementById("closeDoacao");
const doacaoForm = document.getElementById("doacaoForm");

cardDoar.addEventListener("click", () => {
  doacaoModal.style.display = "flex";
});

closeDoacao.addEventListener("click", () => {
  doacaoModal.style.display = "none";
});

doacaoForm.addEventListener("submit", async (e) => {
  e.preventDefault();

  const titulo = document.getElementById("titulo").value;
  const descricao = document.getElementById("descricao").value;
  const categoria = document.getElementById("categoria").value;
  const imagem = document.getElementById("imagem").files[0];

  if (!imagem) {
    alert("É obrigatório enviar uma imagem da doação!");
    return;
  }

  const formData = new FormData();
  formData.append("usuario_id", user.id);
  formData.append("titulo", titulo);
  formData.append("descricao", descricao);
  formData.append("categoria", categoria);
  formData.append("imagem", imagem);

  try {
    const response = await fetch("http://localhost:3000/api/doacao", {
      method: "POST",
      body: formData
    });

    const result = await response.json();
    if (response.ok) {
      alert(result.msg);
      doacaoForm.reset();
      doacaoModal.style.display = "none";
    } else {
      alert(result.msg || "Erro ao enviar doação");
    }

  } catch (err) {
    console.error(err);
    alert("Erro ao enviar doação");
  }
});
