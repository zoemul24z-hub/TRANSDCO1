function initEnvoyes() {
    const documentInput = document.getElementById("documentInput");
    const chooseFileBtn = document.getElementById("chooseFileBtn");
    const dropZone = document.getElementById("dropZone");
    const fileSummary = document.getElementById("fileSummary");
    const destinataireSelect = document.getElementById("destinataireSelect");
    const optionalMessage = document.getElementById("optionalMessage");
    const charCount = document.getElementById("charCount");
    const saveDraftBtn = document.getElementById("saveDraftBtn");
    const sendBtn = document.getElementById("sendBtn");
    const statusMessage = document.getElementById("statusMessage");
    const sentMessagesTable = document.getElementById("sentMessagesTable");
    const noSentMessages = document.getElementById("noSentMessages");

    if (!documentInput || !chooseFileBtn || !sendBtn || !saveDraftBtn) {
        console.error("Les éléments de la page envoyés sont introuvables.");
        return;
    }

    if (sendBtn.dataset.initialized === "true") {
        return;
    }

    sendBtn.dataset.initialized = "true";

    const MAX_FILE_SIZE = 8 * 1024 * 1024;
    const ALLOWED_EXTENSIONS = ["pdf", "docx", "xlsx", "png", "jpg", "jpeg"];

    function getFileExtension(filename) {
        return filename.split(".").pop().toLowerCase();
    }

    function formatFileSize(size) {
        if (size >= 1024 * 1024) {
            return (size / (1024 * 1024)).toFixed(2) + " Mo";
        }

        return Math.round(size / 1024) + " Ko";
    }

    function showStatus(message, type) {
        statusMessage.textContent = message;
        statusMessage.className = type === "success" ? "success" : "error";
    }

    function verifierFichier(file) {
        const extension = getFileExtension(file.name);

        if (!ALLOWED_EXTENSIONS.includes(extension)) {
            showStatus("Format non autorisé. Formats acceptés : PDF, DOCX, XLSX, PNG, JPG.", "error");
            documentInput.value = "";
            fileSummary.textContent = "Aucun fichier sélectionné.";
            return false;
        }

        if (file.size > MAX_FILE_SIZE) {
            showStatus("Le fichier dépasse la limite de 8 Mo.", "error");
            documentInput.value = "";
            fileSummary.textContent = "Aucun fichier sélectionné.";
            return false;
        }

        fileSummary.textContent = `${file.name} — ${formatFileSize(file.size)}`;
        statusMessage.textContent = "";
        return true;
    }

    function verifierFormulaireAvantEnvoi() {
        const file = documentInput.files[0];
        const destinataire = destinataireSelect.value.trim();
        const message = optionalMessage.value.trim();

        if (!file) {
            showStatus("Veuillez choisir un fichier.", "error");
            documentInput.focus();
            return false;
        }

        if (!verifierFichier(file)) {
            return false;
        }

        if (!destinataire) {
            showStatus("Veuillez choisir un destinataire avant d'envoyer ou d'enregistrer le brouillon.", "error");
            destinataireSelect.focus();
            return false;
        }

        if (!message) {
            showStatus("Veuillez écrire un message détaillant l'objet de l'envoi.", "error");
            optionalMessage.focus();
            return false;
        }

        if (message.length < 10) {
            showStatus("Le message est trop court. Veuillez préciser l'objet de l'envoi.", "error");
            optionalMessage.focus();
            return false;
        }

        return true;
    }

    chooseFileBtn.addEventListener("click", function () {
        documentInput.click();
    });

    documentInput.addEventListener("change", function () {
        const file = documentInput.files[0];

        if (file) {
            verifierFichier(file);
        }
    });

    dropZone.addEventListener("dragover", function (event) {
        event.preventDefault();
        dropZone.classList.add("drag-over");
    });

    dropZone.addEventListener("dragleave", function () {
        dropZone.classList.remove("drag-over");
    });

    dropZone.addEventListener("drop", function (event) {
        event.preventDefault();
        dropZone.classList.remove("drag-over");

        const file = event.dataTransfer.files[0];

        if (file) {
            documentInput.files = event.dataTransfer.files;
            verifierFichier(file);
        }
    });

    optionalMessage.addEventListener("input", function () {
        charCount.textContent = `${optionalMessage.value.length}/250`;
    });

    function chargerDestinataires() {
        fetch("/api/destinataires")
            .then(response => response.json())
            .then(data => {
                destinataireSelect.innerHTML = `
                    <option value="">Sélectionnez une institution ou une entreprise</option>
                `;

                const destinataires = data.destinataires || [];

                destinataires.forEach(destinataire => {
                    const option = document.createElement("option");
                    option.value = destinataire;
                    option.textContent = destinataire;
                    destinataireSelect.appendChild(option);
                });
            })
            .catch(error => {
                console.error("Erreur destinataires :", error);
                showStatus("Impossible de charger les destinataires.", "error");
            });
    }

    function envoyerDocument(url) {
        if (!verifierFormulaireAvantEnvoi()) {
            return;
        }

        const file = documentInput.files[0];
        const destinataire = destinataireSelect.value.trim();
        const message = optionalMessage.value.trim();

        const formData = new FormData();

        formData.append("document", file);
        formData.append("destinataire", destinataire);
        formData.append("message", message);

        formData.append("sender", localStorage.getItem("nomUtilisateur") || "");
        formData.append("senderType", localStorage.getItem("typeUtilisateur") || "");

        fetch(url, {
            method: "POST",
            body: formData
        })
        .then(response => response.json())
        .then(data => {
            showStatus(data.message, data.success ? "success" : "error");

            if (data.success) {
                documentInput.value = "";
                destinataireSelect.value = "";
                optionalMessage.value = "";
                charCount.textContent = "0/250";
                fileSummary.textContent = "Aucun fichier sélectionné.";

                chargerMessagesEnvoyes();
            }
        })
        .catch(error => {
            console.error("Erreur :", error);
            showStatus("Une erreur est survenue.", "error");
        });
    }

    sendBtn.addEventListener("click", function () {
        envoyerDocument("/api/send-document");
    });

    saveDraftBtn.addEventListener("click", function () {
        envoyerDocument("/api/save-draft");
    });

    function getIconeFichier(fileName) {
        const extension = getFileExtension(fileName);

        if (extension === "pdf") return "📕";
        if (extension === "docx") return "📘";
        if (extension === "xlsx") return "📗";
        if (extension === "png" || extension === "jpg" || extension === "jpeg") return "🖼️";

        return "📄";
    }

    function chargerMessagesEnvoyes() {
        fetch("/api/sent-messages")
            .then(response => response.json())
            .then(data => {
                const messages = data.sent || [];
                sentMessagesTable.innerHTML = "";

                if (messages.length === 0) {
                    noSentMessages.textContent = "Aucun document envoyé.";
                    return;
                }

                noSentMessages.textContent = "";

                messages.forEach(message => {
                    const tr = document.createElement("tr");

                    tr.innerHTML = `
                        <td>
                            <span class="file-icon">${getIconeFichier(message.fileName)}</span>
                            ${message.fileName}
                        </td>
                        <td>${message.destinataire || "-"}</td>
                        <td>${message.sentAt || "-"}</td>
                        <td>${message.fileSizeLabel || formatFileSize(message.fileSize || 0)}</td>
                        <td><span class="badge-envoye">${message.status || "Envoyé"}</span></td>
                        <td>
                            <a href="${message.fileUrl}" target="_blank" rel="noopener">
                                Ouvrir
                            </a>
                        </td>
                    `;

                    sentMessagesTable.appendChild(tr);
                });
            })
            .catch(error => {
                console.error("Erreur messages envoyés :", error);
                noSentMessages.textContent = "Impossible de charger les anciens envois.";
            });
    }

    chargerDestinataires();
    chargerMessagesEnvoyes();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initEnvoyes);
} else {
    initEnvoyes();
}