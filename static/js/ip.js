document.addEventListener("DOMContentLoaded", function () {
  console.log("le chargement s'est correctement effectué.");

  const formI = document.getElementById("formI");
  const DOff  = document.getElementById("DOff");                
  const TYDI = document.getElementById("TYDI");
  const CodeTransdoc = document.getElementById("CodeTransdoc");
  const NumII = document.getElementById("NumII");
  const ADI = document.getElementById("ADI");
  const TAdm = document.getElementById("TAdm");
  const NumComTP = document.getElementById("NumComTP");
  const NumTel = document.getElementById("NumTel");
  const NumFisc = document.getElementById("NumFisc");
  const Email = document.getElementById("Email");
  const message = document.getElementById("message");

  formI.addEventListener("submit", function (event) {
    event.preventDefault();
    let data = JSON.stringify({
        DOff: DOff.value,
        TYDI: TYDI.value,
        CodeTransdoc: CodeTransdoc.value,
        NumII: NumII.value,
        ADI: ADI.value,
        TAdm: TAdm.value,
        NumComTP: NumComTP.value,
        NumTel: NumTel.value,
        NumFisc: NumFisc.value,
        Email: Email.value
      })
    console.log(data)

    fetch("/inscriptionI",{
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
        localStorage.setItem("typeUtilisateur", "institution");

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
 
