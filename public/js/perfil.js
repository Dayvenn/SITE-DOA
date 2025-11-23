
const user = JSON.parse(localStorage.getItem("user"));


if (!user) {
  window.location.href = "index.html";
}


document.getElementById("perfilNome").textContent = user.username;
document.getElementById("perfilEmail").textContent = user.email || "(não informado)";
document.getElementById("perfilId").textContent = user.id;
document.getElementById("perfilTipo").textContent = user.isAdmin ? "Administrador" : "Usuário";


document.getElementById("perfilMiniNome").textContent = user.username;


document.getElementById("perfilAvatar").textContent = user.username.charAt(0).toUpperCase();


const btn = document.getElementById("userMenuBtn");
const drop = document.getElementById("userDropdown");

btn.addEventListener("click", () => {
  drop.style.display = drop.style.display === "flex" ? "none" : "flex";
});

document.addEventListener("click", (e) => {
  if (!btn.contains(e.target)) drop.style.display = "none";
});


function logout() {
  localStorage.clear();
  window.location.href = "index.html";
}
