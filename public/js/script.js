// CLASSE USER 
class User {
  constructor(id, username, email, isAdmin) {
    this.id = id;
    this.username = username;
    this.email = email;
    this.isAdmin = isAdmin;
  }
}



//  CADASTRO 
const formCadastro = document.getElementById("cadastroForm");

if (formCadastro) {
  formCadastro.addEventListener("submit", async (e) => {
    e.preventDefault();

    const nome = document.getElementById("nome").value;
    const email = document.getElementById("email").value;
    const senha = document.getElementById("senha").value;

    try {
      const resposta = await fetch("http://localhost:3000/api/cadastro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome, email, senha }),
      });

      const dados = await resposta.json();

      if (resposta.ok) {
        alert(dados.msg || "Conta criada com sucesso!");
        window.location.href = "index.html"; 
      } else {
        alert(dados.msg || "Erro ao criar conta.");
      }
    } catch (erro) {
      console.error("Erro:", erro);
      alert("Erro ao conectar com o servidor.");
    }
  });
}



// LOGIN 
const formLogin = document.getElementById("loginForm");

if (formLogin) {
  formLogin.addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    try {
      const response = await fetch("http://localhost:3000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (data.success) {

        
        const userObj = new User(
          data.id,
          data.username,
          data.email || null,
          data.tipo_conta 
        );

        localStorage.setItem("user", JSON.stringify(userObj));

       
        window.location.href = userObj.isAdmin ? "admin.htm" : "home.htm";

      } else {
        alert("E-mail ou senha incorretos.");
      }

    } catch (error) {
      console.error("Erro:", error);
      alert("Erro ao conectar com o servidor.");
    }
  });
}



