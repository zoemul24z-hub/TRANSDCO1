(function(){
  // Affiche les données complètes de l'utilisateur (lecture seule)
  function getStorage() {
    return {
      categorie: (localStorage.getItem('typeUtilisateur')|| '').trim().toLowerCase(),
      nom: localStorage.getItem('nomUtilisateur') || ''
    };
  }

  function afficherMessage(txt, type){
    const m = document.getElementById('message');
    if(!m) return;
    m.textContent = txt||'';
    m.className = type||'message';
  }

  function construireChamp(name, label, value){
    return `\n      <div class="form-group">\n        <label for="${name}">${label}</label>\n        <input id="${name}" name="${name}" type="text" value="${(value||'').replace(/\"/g,'&quot;')}">\n      </div>`;
  }

  function construireTextarea(name, label, value){
    return `\n      <div class="form-group">\n        <label for="${name}">${label}</label>\n        <textarea id="${name}" name="${name}">${value||''}</textarea>\n      </div>`;
  }

  function remplirResumeEntreprise(u){
    document.getElementById('summaryUsername').textContent = u.NomE || '-';
    document.getElementById('summaryEmail').textContent = u.Email || '-';
    document.getElementById('summaryCategory').textContent = 'Entreprise';
    document.getElementById('summaryExtra1').innerHTML = `<span class="summary-label">Code Transdoc</span><span class="summary-value">${u.CodeTransdoc||'-'}</span>`;
    document.getElementById('summaryExtra2').innerHTML = `<span class="summary-label">Téléphone</span><span class="summary-value">${u.NTel||'-'}</span>`;
  }

  function remplirResumeInstitution(u){
    document.getElementById('summaryUsername').textContent = u.DOff || '-';
    document.getElementById('summaryEmail').textContent = u.Email || '-';
    document.getElementById('summaryCategory').textContent = 'Institution publique';
    document.getElementById('summaryExtra1').innerHTML = `<span class="summary-label">Code Transdoc</span><span class="summary-value">${u.CodeTransdoc||'-'}</span>`;
    document.getElementById('summaryExtra2').innerHTML = `<span class="summary-label">Téléphone</span><span class="summary-value">${u.NumTel||'-'}</span>`;
  }

  function afficherEntreprise(u){
    const form = document.getElementById('profilForm');
    if(!form) return;
    let html = '';
    html += construireChamp('NomE', 'Nom de l\'entreprise', u.NomE);
    html += construireTextarea('OBSOE', 'Objet social ou activité', u.OBSOE);
    html += construireChamp('CodeTransdoc', 'Code Transdoc', u.CodeTransdoc);
    html += construireChamp('Email', 'Email', u.Email);
    html += construireChamp('NumIdF', 'Numéro d\'identification fiscale', u.NumIdF);
    html += construireTextarea('AdSS', 'Adresse du siège social', u.AdSS);
    html += construireChamp('DEE', 'Durée d\'existence (années)', u.DEE);
    html += construireChamp('RCCM', 'Numéro RCCM', u.RCCM);
    html += construireChamp('NTVA', 'Numéro TVA', u.NTVA);
    html += construireChamp('NTel', 'Numéro de téléphone', u.NTel);
    html += construireChamp('FJE', 'Forme juridique', u.FJE);
    form.innerHTML = html;
  }

  function afficherInstitution(u){
    const form = document.getElementById('profilForm');
    if(!form) return;
    let html = '';
    html += construireChamp('DOff', 'Dénomination officielle', u.DOff);
    html += construireChamp('TYDI', 'Type d\'institution', u.TYDI);
    html += construireChamp('CodeTransdoc', 'Code Transdoc', u.CodeTransdoc);
    html += construireChamp('NumII', 'Numéro d\'identification institutionnel', u.NumII);
    html += construireTextarea('ADI', 'Adresse de l\'institution', u.ADI);
    html += construireChamp('TAdm', 'Tutelle administrative', u.TAdm);
    html += construireChamp('NumComTP', 'Numéro de compte du Trésor public', u.NumComTP);
    html += construireChamp('NumTel', 'Numéro de téléphone', u.NumTel);
    html += construireChamp('NumFisc', 'Numéro fiscal', u.NumFisc);
    html += construireChamp('Email', 'Email', u.Email);
    form.innerHTML = html;
  }

  function setupButtons(categorie, nomUtilisateur) {
    const btnSave = document.getElementById('btnSave');
    const btnCancel = document.getElementById('btnCancel');
    if (!btnSave || !btnCancel) return;

    btnSave.onclick = function() {
      sauvegarderProfil(categorie, nomUtilisateur);
    };

    btnCancel.onclick = function() {
      rechargerProfil();
      afficherMessage('Modifications annulées.', 'success');
    };
  }

  function sauvegarderProfil(categorie, nomUtilisateur) {
    const form = document.getElementById('profilForm');
    if (!form) return;

    const formData = new FormData(form);
    const donnees = {};
    formData.forEach((value, key) => {
      donnees[key] = value.trim();
    });

    fetch('/api/sauvegarder-profil', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        categorie: categorie,
        nomUtilisateur: nomUtilisateur,
        donnees: donnees
      })
    })
      .then(response => response.json())
      .then(result => {
        if (result.success) {
          if (categorie === 'entreprise' && donnees.NomE) {
            localStorage.setItem('nomUtilisateur', donnees.NomE);
          }
          if (categorie === 'institution' && donnees.DOff) {
            localStorage.setItem('nomUtilisateur', donnees.DOff);
          }
          afficherMessage(result.message || 'Profil enregistré.', 'success');
          rechargerProfil();
        } else {
          afficherMessage(result.message || 'Échec de la sauvegarde.', 'error');
        }
      })
      .catch(err => {
        console.error(err);
        afficherMessage('Erreur lors de la sauvegarde du profil.', 'error');
      });
  }

  // Exécution principale
  function rechargerProfil(){
    const s = getStorage();
    if(!s.categorie || !s.nom){
      afficherMessage('Utilisateur non connecté. Connectez-vous d\'abord.', 'error');
      return;
    }

    fetch('/api/liste')
      .then(r=>r.json())
      .then(data=>{
        if(s.categorie === 'entreprise'){
          const u = (data.entreprises || []).find(e=>e.NomE === s.nom || e.Email === s.nom);
          if(!u){ afficherMessage('Entreprise introuvable dans la base.', 'error'); return; }
          afficherEntreprise(u);
          setupButtons(s.categorie, s.nom);
        } else if(s.categorie === 'institution'){
          const u = (data.institutions || []).find(i=>i.DOff === s.nom || i.Email === s.nom);
          if(!u){ afficherMessage('Institution introuvable dans la base.', 'error'); return; }
          afficherInstitution(u);
          setupButtons(s.categorie, s.nom);
        } else {
          afficherMessage('Catégorie utilisateur inconnue.', 'error');
        }
      })
      .catch(err=>{
        console.error(err);
        afficherMessage('Erreur lors du chargement des données.','error');
      });
  }

  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', rechargerProfil); else rechargerProfil();
})();
