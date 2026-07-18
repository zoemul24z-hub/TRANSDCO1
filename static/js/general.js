let mainElement;
let titreListe;
let listeUtilisateurs;
let messageVide;
let categorieElement;
let categorieUtilisateur;
let donneesOriginales = {};

function chargerPage(url) {
  fetch(url)
    .then(function (response) {
      return response.text();
    })
    .then(function (contenu) {
      mainElement.innerHTML = contenu;

      // Exécuter dynamiquement les scripts présents dans le fragment chargé
      try {
        const temp = document.createElement('div');
        temp.innerHTML = contenu;
        const scripts = temp.querySelectorAll('script');
        scripts.forEach(function (s) {
          if (s.src) {
            const ns = document.createElement('script');
            ns.src = s.src;
            ns.async = false;
            document.body.appendChild(ns);
          } else {
            try {
              eval(s.innerHTML);
            } catch (e) {
              console.error('Erreur script inline :', e);
            }
          }
        });
      } catch (e) {
        console.error('Erreur lors de l’exécution des scripts du fragment :', e);
      }
    })
    .catch(function (erreur) {
      console.log("Erreur lors du chargement :", erreur);
      mainElement.innerHTML = "<p>Impossible de charger cette page.</p>";
    });
}

function chargerAccueil() {
  chargerPage("/accueil");
}

function chargerEnvoyes() {
  chargerPage("/envoyes");
}

function chargerRecus() {
  chargerPage("/recus");
}

function chargerBrouillons() {
  chargerPage("/brouillons");
}

function chargerAide() {
  chargerPage("/aide");
}

function chargerProfil() {
  chargerPage("/profil");
}

document.addEventListener("DOMContentLoaded", function () {
  categorieUtilisateur = (localStorage.getItem("typeUtilisateur") || "").trim().toLowerCase();
  if (categorieUtilisateur === "undefined" || categorieUtilisateur === "null") {
    categorieUtilisateur = "";
  }
  titreListe = document.getElementById("titreListe");
  listeUtilisateurs = document.getElementById("listeUtilisateurs");
  messageVide = document.getElementById("messageVide");
  categorieElement = document.getElementById("categorieUtilisateur");
  mainElement = document.getElementById("main-content");

  function afficherListe(tableau) {
    listeUtilisateurs.innerHTML = "";
    if (tableau.length === 0) {
      messageVide.textContent = "Aucun élément disponible pour le moment.";
      return;
    }
    messageVide.textContent = "";
    tableau.forEach(function (element) {
      const li = document.createElement("li");
      li.textContent = element;
      listeUtilisateurs.appendChild(li);
    });
  }

  function afficherCategorie() {
    if (!categorieElement) {
      return;
    }
    if (categorieUtilisateur === "entreprise") {
      categorieElement.textContent = "Catégorie : Entreprise";
    } else if (categorieUtilisateur === "institution") {
      categorieElement.textContent = "Catégorie : Institution publique";
    } else if (categorieUtilisateur) {
      categorieElement.textContent = "Catégorie : " + categorieUtilisateur;
    } else {
      categorieElement.textContent = "Catégorie non définie";
    }
  }

  function mettreAJourListe(data) {
    if (categorieUtilisateur === "entreprise") {
      titreListe.textContent = "Institutions";
      const institutions = (data.institutions || []).map(function (item) {
        return item.DOff || "Institution sans nom";
      });
      afficherListe(institutions);
    } else if (categorieUtilisateur === "institution") {
      titreListe.textContent = "Entreprises";
      const entreprises = (data.entreprises || []).map(function (item) {
        return item.NomE || "Entreprise sans nom";
      });
      afficherListe(entreprises);
    } else {
      titreListe.textContent = "Utilisateurs";
      listeUtilisateurs.innerHTML = "";
      messageVide.textContent = "Type d'utilisateur non reconnu.";
    }
  }

  afficherCategorie();

  fetch("/api/liste")
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      donneesOriginales = data;
      mettreAJourListe(data);
    })
    .catch(function (erreur) {
      console.log("Erreur lors du chargement des listes :", erreur);
      titreListe.textContent = "Utilisateurs";
      messageVide.textContent = "Impossible de charger les données de la base.";
    });

  const rechercheInput = document.getElementById("recherche");
  if (rechercheInput) {
    rechercheInput.addEventListener("input", function () {
      const termeRecherche = this.value.toLowerCase().trim();
      
      if (!termeRecherche) {
        mettreAJourListe(donneesOriginales);
        return;
      }

      let donneesFiltrees = {
        entreprises: [],
        institutions: []
      };

      if (categorieUtilisateur === "entreprise") {
        donneesFiltrees.institutions = (donneesOriginales.institutions || []).filter(function (item) {
          const nom = (item.DOff || "").toLowerCase();
          return nom.includes(termeRecherche);
        });
      } else if (categorieUtilisateur === "institution") {
        donneesFiltrees.entreprises = (donneesOriginales.entreprises || []).filter(function (item) {
          const nom = (item.NomE || "").toLowerCase();
          return nom.includes(termeRecherche);
        });
      }

      mettreAJourListe(donneesFiltrees);
    });
  }


  /* Les fonctions afficherAccueil, afficherEnvoyes, etc. sont maintenant remplacees par chargerAccueil, chargerEnvoyes, etc.
  
  function afficherAccueil() {
    mainElement.innerHTML = `
      <div class="card">
        <h4>Bienvenue sur votre espace TRANSDOC</h4>
        <p>Consultez vos derniers échanges de documents.</p>
      </div>
      <div class="card">
        <h4>Document envoyé récemment</h4>
        <p>Facture envoyée récemment.</p>
      </div>
    `;
  }

  function afficherEnvoyes() {
    main.innerHTML = `
      <div class="card">
        <h4>Messages envoyés</h4>
        <p>Liste des documents envoyés.</p>
      </div>
    `;
  }

  function afficherRecus() {
    main.innerHTML = `
      <div class="card">
        <h4>Messages reçus</h4>
        <p>Liste des documents reçus.</p>
      </div>
    `;
  }

  function afficherBrouillons() {
    main.innerHTML = `
      <div class="card">
        <h4>Brouillons</h4>
        <p>Vos documents non envoyés.</p>
      </div>
    `;
  }

  */

  chargerAccueil();
});



