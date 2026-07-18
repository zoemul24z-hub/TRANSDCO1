function initAccueil() {
    const tableBody = document.getElementById("homeDocumentsTable");
    const emptyMessage = document.getElementById("homeEmptyMessage");
    const searchInput = document.getElementById("homeSearchInput");
    const tabButtons = document.querySelectorAll(".tab-btn");

    if (!tableBody || !emptyMessage || !searchInput) {
        console.error("Les éléments de la page accueil sont introuvables.");
        return;
    }

    let allDocuments = [];
    let currentFilter = "all";

    function escapeHtml(text) {
        return String(text || "")
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;")
            .replaceAll("'", "&#039;");
    }

    function getFileExtension(fileName) {
        if (!fileName || !fileName.includes(".")) {
            return "";
        }

        return fileName.split(".").pop().toLowerCase();
    }

    function getFileIcon(fileName) {
        const extension = getFileExtension(fileName);

        if (extension === "pdf") {
            return `<span class="file-icon pdf">PDF</span>`;
        }

        if (extension === "docx" || extension === "doc") {
            return `<span class="file-icon word">W</span>`;
        }

        if (extension === "xlsx" || extension === "xls") {
            return `<span class="file-icon excel">X</span>`;
        }

        if (extension === "png" || extension === "jpg" || extension === "jpeg") {
            return `<span class="file-icon image">IMG</span>`;
        }

        return `<span class="file-icon other">DOC</span>`;
    }

    function normaliserMessageEnvoye(message) {
        return {
            id: message.id || "",
            type: "sent",
            fileName: message.fileName || "-",
            fileUrl: message.fileUrl || "#",
            de: "Vous",
            a: message.destinataire || "-",
            status: "Envoyé",
            date: message.sentAt || "-",
            size: message.fileSizeLabel || "-",
            message: message.message || "",
            sortId: message.id || ""
        };
    }

    function normaliserMessageRecu(message) {
        return {
            id: message.id || "",
            type: "received",
            fileName: message.fileName || "-",
            fileUrl: message.fileUrl || "#",
            de: message.expediteur || message.sender || "-",
            a: "Vous",
            status: "Reçu",
            date: message.dateReception || message.sentAt || "-",
            size: message.fileSizeLabel || "-",
            message: message.objet || message.message || "",
            sortId: message.receivedAtSort || message.id || ""
        };
    }

    function afficherDocuments() {
        const recherche = searchInput.value.toLowerCase().trim();

        let documentsFiltres = allDocuments.filter(function (documentItem) {
            const correspondOnglet =
                currentFilter === "all" ||
                documentItem.type === currentFilter;

            const contenuRecherche = `
                ${documentItem.fileName}
                ${documentItem.de}
                ${documentItem.a}
                ${documentItem.status}
                ${documentItem.message}
            `.toLowerCase();

            const correspondRecherche = contenuRecherche.includes(recherche);

            return correspondOnglet && correspondRecherche;
        });

        documentsFiltres.sort(function (a, b) {
            return String(b.sortId).localeCompare(String(a.sortId));
        });

        tableBody.innerHTML = "";

        if (documentsFiltres.length === 0) {
            emptyMessage.textContent = "Aucun document à afficher.";
            return;
        }

        emptyMessage.textContent = "";

        documentsFiltres.forEach(function (documentItem) {
            const tr = document.createElement("tr");

            const fileName = escapeHtml(documentItem.fileName);
            const de = escapeHtml(documentItem.de);
            const a = escapeHtml(documentItem.a);
            const date = escapeHtml(documentItem.date);
            const size = escapeHtml(documentItem.size);
            const fileUrl = documentItem.fileUrl || "#";

            const statusClass = documentItem.type === "sent"
                ? "status-sent"
                : "status-received";

            tr.innerHTML = `
                <td>
                    <div class="file-cell">
                        ${getFileIcon(documentItem.fileName)}
                        <span>${fileName}</span>
                    </div>
                </td>

                <td>
                    <div class="direction-cell">
                        <strong>De :</strong> ${de}<br>
                        <strong>À :</strong> ${a}
                    </div>
                </td>

                <td>
                    <span class="status-badge ${statusClass}">
                        ${escapeHtml(documentItem.status)}
                    </span>
                </td>

                <td>${date}</td>

                <td>${size}</td>

                <td>
                    <div class="action-menu">
                        <button type="button" class="action-btn">...</button>

                        <div class="action-dropdown">
                            <a href="${fileUrl}" target="_blank" rel="noopener">
                                Ouvrir
                            </a>

                            <a href="${fileUrl}" download>
                                Télécharger
                            </a>
                        </div>
                    </div>
                </td>
            `;

            tableBody.appendChild(tr);
        });
    }

    function chargerDocumentsAccueil() {
        Promise.all([
            fetch("/api/sent-messages").then(response => response.json()),
            fetch("/api/received-messages").then(response => response.json())
        ])
        .then(function ([sentData, receivedData]) {
            const sentMessages = sentData.sent || [];
            const receivedMessages = receivedData.received || [];

            const documentsEnvoyes = sentMessages.map(normaliserMessageEnvoye);
            const documentsRecus = receivedMessages.map(normaliserMessageRecu);

            allDocuments = [
                ...documentsEnvoyes,
                ...documentsRecus
            ];

            afficherDocuments();
        })
        .catch(function (error) {
            console.error("Erreur chargement accueil :", error);
            emptyMessage.textContent = "Impossible de charger les documents.";
        });
    }

    tabButtons.forEach(function (button) {
        button.addEventListener("click", function () {
            tabButtons.forEach(btn => btn.classList.remove("active"));
            button.classList.add("active");

            currentFilter = button.dataset.filter;
            afficherDocuments();
        });
    });

    searchInput.addEventListener("input", afficherDocuments);

    document.addEventListener("click", function (event) {
        const clickedButton = event.target.closest(".action-btn");

        document.querySelectorAll(".action-menu").forEach(function (menu) {
            if (!menu.contains(event.target)) {
                menu.classList.remove("open");
            }
        });

        if (clickedButton) {
            const menu = clickedButton.closest(".action-menu");
            menu.classList.toggle("open");
        }
    });

    chargerDocumentsAccueil();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAccueil);
} else {
    initAccueil();
}