function initBrouillons() {
    const draftsList = document.getElementById("draftsList");
    const noDraftsMessage = document.getElementById("noDraftsMessage");

    if (!draftsList || !noDraftsMessage) {
        console.error("Les éléments de la page brouillons sont introuvables.");
        return;
    }

    function afficherMessage(message) {
        noDraftsMessage.textContent = message;
    }

    function renderDrafts() {
        fetch("/api/drafts")
            .then(response => response.json())
            .then(data => {
                draftsList.innerHTML = "";

                if (!data.success) {
                    afficherMessage(data.message || "Impossible de charger les brouillons.");
                    return;
                }

                const drafts = data.drafts || [];

                if (drafts.length === 0) {
                    afficherMessage("Aucun brouillon enregistré.");
                    return;
                }

                afficherMessage("");

                drafts.forEach(draft => {
                    const li = document.createElement("li");
                    li.className = "draft-item";

                    li.innerHTML = `
                        <div>
                            <strong>${draft.fileName}</strong><br>
                            Destinataire : ${draft.destinataire || "-"}<br>
                            Sauvegardé le : ${draft.savedAt || "-"}<br>
                            Objet : ${draft.message || "-"}<br>
                            Taille : ${draft.fileSizeLabel || "-"}<br>
                            <a href="${draft.fileUrl}" target="_blank" rel="noopener">
                                Ouvrir le fichier
                            </a>
                        </div>

                        <div class="draft-actions">
                            <button class="draft-send" data-id="${draft.id}">
                                Envoyer
                            </button>

                            <button class="draft-delete" data-id="${draft.id}">
                                Supprimer
                            </button>
                        </div>
                    `;

                    draftsList.appendChild(li);
                });
            })
            .catch(error => {
                console.error("Erreur brouillons :", error);
                afficherMessage("Impossible de charger les brouillons.");
            });
    }

    function supprimerBrouillon(id) {
        if (!confirm("Voulez-vous vraiment supprimer ce brouillon ?")) {
            return;
        }

        fetch(`/api/delete-draft/${id}`, {
            method: "DELETE"
        })
        .then(response => response.json())
        .then(data => {
            alert(data.message);

            if (data.success) {
                renderDrafts();
            }
        })
        .catch(error => {
            console.error("Erreur suppression brouillon :", error);
            alert("Une erreur est survenue lors de la suppression.");
        });
    }

    function envoyerBrouillon(id) {
        if (!confirm("Voulez-vous envoyer ce brouillon maintenant ?")) {
            return;
        }

        fetch(`/api/send-draft/${id}`, {
            method: "POST"
        })
        .then(response => response.json())
        .then(data => {
            alert(data.message);

            if (data.success) {
                renderDrafts();
            }
        })
        .catch(error => {
            console.error("Erreur envoi brouillon :", error);
            alert("Une erreur est survenue lors de l'envoi du brouillon.");
        });
    }

    draftsList.addEventListener("click", function (event) {
        if (event.target.matches(".draft-delete")) {
            supprimerBrouillon(event.target.dataset.id);
        }

        if (event.target.matches(".draft-send")) {
            envoyerBrouillon(event.target.dataset.id);
        }
    });

    renderDrafts();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initBrouillons);
} else {
    initBrouillons();
}