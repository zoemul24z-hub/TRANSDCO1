document.addEventListener("DOMContentLoaded", function () {
  console.log("le chargement s'est correctement effectué.");

  const formE = document.getElementById("formE");
  const NomE  = document.getElementById("NomE");                
  const OBSOE = document.getElementById("OBSOE");
  const CodeTransdoc = document.getElementById("CodeTransdoc");
  const NumIdF = document.getElementById("NumIdF");
  const AdSS = document.getElementById("AdSS");
  const DEE = document.getElementById("DEE");
  const RCCM = document.getElementById("RCCM");
  const NTVA = document.getElementById("NTVA");
  const NTel = document.getElementById("NTel");
  const FJE = document.getElementById("FJE");
  const Email = document.getElementById("Email");
  const message = document.getElementById("message");

  formE.addEventListener("submit", function (event) {
    event.preventDefault();
    let data = JSON.stringify({
        NomE:  NomE.value,
        OBSOE: OBSOE.value,
        CodeTransdoc: CodeTransdoc.value,
        NumIdF: NumIdF.value,
        AdSS: AdSS.value, 
        DEE: DEE.value,
        RCCM: RCCM.value,
        NTVA: NTVA.value,
        NTel: NTel.value,
        FJE: FJE.value,
        Email: Email.value
      })
    console.log(data)

    fetch("/inscriptionE",{
      method:"POST",
      headers:{"Content-Type": "application/json"
      },
      body: data
    })
    .then(function (res) {
      return res.json();
    })
    .then(function(data){
      message.textContent = data.message;

      if(data.success === true){
        message.style.color = "green";
        localStorage.setItem("typeUtilisateur", "entreprise");

        setTimeout(function () {
          window.location.href="/general";
        }, 1500);
      } else {
        message.style.color = "red";
      }
    })
    .catch(function(erreur){
      console.log("Erreur :", erreur);
      message.textContent = "Il y a eu un problème pendant l'inscription. Veuillez réessayer";
      message.style.color = "red";
    });

    });
});
 
