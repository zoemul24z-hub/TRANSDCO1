
  document.addEventListener("DOMContentLoaded", function () {
  console.log("JavaScript chargé correctement");

  setTimeout(function () {
    document.getElementById("page1").style.display = "none";
    document.getElementById("page2").style.display = "flex";
    document.getElementById("rectangle").style.display = "flex";
  }, 2000);

  const form = document.getElementById("form");
  const EmailNom = document.getElementById("EmailNom");
  const CodeTransdoc = document.getElementById("CodeTransdoc");
  const message = document.getElementById("message");

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    fetch("/connexion", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        EmailNom: EmailNom.value,
        CodeTransdoc: CodeTransdoc.value})
    })
    .then(function (res) {
      return res.json();
    })
    .then(function (data) {
      message.textContent = data.message;

      if (data.success === true) {
        localStorage.setItem("typeUtilisateur", data.categorie.toLowerCase());
        localStorage.setItem("nomUtilisateur", data.nom);
        console.log("typeUtilisateur", data.categorie.toLowerCase());
        console.log("nomUtilisateur", data.nom);

        window.location.href = "/general";
      }
    })
    .catch(function (error) {
      console.log("Erreur :", error);
      message.textContent = "Erreur de connexion au serveur.";
    });
  });
});