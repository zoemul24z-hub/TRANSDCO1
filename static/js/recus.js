function initRecus() {
    const searchInput = document.getElementById("searchInput");
    const dateFilter = document.getElementById("dateFilter");
    const sortFilter = document.getElementById("sortFilter");
    const receivedTableBody = document.getElementById("receivedTableBody");
    const noReceivedMessage = document.getElementById("noReceivedMessage");
    const receivedCountInfo = document.getElementById("receivedCountInfo");
    const previousPageBtn = document.getElementById("previousPageBtn");
    const nextPageBtn = document.getElementById("nextPageBtn");
    const currentPageNumber = document.getElementById("currentPageNumber");

    if (!receivedTableBody || !searchInput) {
        console.error("Les éléments de la page reçus sont introuvables.");
        return;
    }

    let allMessages = [];
    let filteredMessages = [];
    let currentPage = 1;
    const rowsPerPage = 6;

    function getFileExtension(fileName) {
        if (!fileName || !fileName.includes(".")) {
            return "";
        }

        return fileName.split(".").pop().toLowerCase();
    }

    function getIconeFichier(fileName) {
        const extension = getFileExtension(fileName);

        if (extension === "pdf") return "📕";
        if (extension === "docx") return "📘";
        if (extension === "xlsx") return "📗";
        if (extension === "png" || extension === "jpg" || extension === "jpeg") return "🖼️";

        return "📄";
    }

    function escapeHtml(text) {
        return String(text || "")
            .replaceAll("&", "&amp;")
            .replaceAll("<", "&lt;")
            .replaceAll(">", "&gt;")
            .replaceAll('"', "&quot;")
            .replaceAll("'", "&#039;");
    }

    function transformerIdEnDate(id) {
        if (!id || id.length < 12) {
            return new Date(0);
        }

        const annee = Number(id.slice(0, 4));
        const mois = Number(id.slice(4, 6)) - 1;
        const jour = Number(id.slice(6, 8));
        const heure = Number(id.slice(8, 10));
        const minute = Number(id.slice(10, 12));

        return new Date(annee, mois, jour, heure, minute);
    }

    function messageCorrespondALaDate(message) {
        const choixDate = dateFilter.value;

        if (choixDate === "all") {
            return true;
        }

        const dateMessage = transformerIdEnDate(message.receivedAtSort || message.id);
        const maintenant = new Date();

        if (choixDate === "today") {
            return dateMessage.toDateString() === maintenant.toDateString();
        }

        if (choixDate === "7days") {
            const limite = new Date();
            limite.setDate(maintenant.getDate() - 7);
            return dateMessage >= limite;
        }

        if (choixDate === "30days") {
            const limite = new Date();
            limite.setDate(maintenant.getDate() - 30);
            return dateMessage >= limite;
        }

        return true;
    }

    function appliquerFiltres() {
        const recherche = searchInput.value.toLowerCase().trim();

        filteredMessages = allMessages.filter(function (message) {
            const fileName = String(message.fileName || "").toLowerCase();
            const expediteur = String(message.expediteur || message.sender || "").toLowerCase();
            const objet = String(message.objet || message.message || "").toLowerCase();

            const correspondRecherche =
                fileName.includes(recherche) ||
                expediteur.includes(recherche) ||
                objet.includes(recherche);

            const correspondDate = messageCorrespondALaDate(message);

            return correspondRecherche && correspondDate;
        });

        if (sortFilter.value === "recent") {
            filteredMessages.sort(function (a, b) {
                return String(b.receivedAtSort || b.id || "").localeCompare(
                    String(a.receivedAtSort || a.id || "")
                );
            });
        } else {
            filteredMessages.sort(function (a, b) {
                return String(a.receivedAtSort || a.id || "").localeCompare(
                    String(b.receivedAtSort || b.id || "")
                );
            });
        }

        currentPage = 1;
        afficherPage();
    }

    function afficherPage() {
        receivedTableBody.innerHTML = "";

        if (filteredMessages.length === 0) {
            noReceivedMessage.textContent = "Aucun document reçu.";
            receivedCountInfo.textContent = "";
            currentPageNumber.textContent = "1";
            previousPageBtn.disabled = true;
            nextPageBtn.disabled = true;
            return;
        }

        noReceivedMessage.textContent = "";

        const totalPages = Math.ceil(filteredMessages.length / rowsPerPage);

        if (currentPage > totalPages) {
            currentPage = totalPages;
        }

        const startIndex = (currentPage - 1) * rowsPerPage;
        const endIndex = startIndex + rowsPerPage;
        const messagesPage = filteredMessages.slice(startIndex, endIndex);

        messagesPage.forEach(function (message) {
            const tr = document.createElement("tr");

            const fileName = escapeHtml(message.fileName || "-");
            const expediteur = escapeHtml(message.expediteur || message.sender || "-");
            const objet = escapeHtml(message.objet || message.message || "-");
            const dateReception = escapeHtml(message.dateReception || message.sentAt || "-");
            const taille = escapeHtml(message.fileSizeLabel || "-");
            const fileUrl = message.fileUrl || "#";

            tr.innerHTML = `
                <td>
                    <span class="file-icon">${getIconeFichier(message.fileName)}</span>
                    ${fileName}
                </td>

                <td>
                    <span class="sender-icon">🏛️</span>
                    ${expediteur}
                </td>

                <td>${objet}</td>

                <td>${dateReception}</td>

                <td>${taille}</td>

                <td>
                    <div class="action-buttons">
                        <a 
                            class="btn-download" 
                            href="${fileUrl}" 
                            download
                        >
                            Télécharger
                        </a>

                        <a 
                            class="btn-view" 
                            href="${fileUrl}" 
                            target="_blank" 
                            rel="noopener"
                            title="Ouvrir"
                        >
                            👁
                        </a>
                    </div>
                </td>
            `;

            receivedTableBody.appendChild(tr);
        });

        const affichageDebut = startIndex + 1;
        const affichageFin = Math.min(endIndex, filteredMessages.length);

        receivedCountInfo.textContent = 
            `Affichage de ${affichageDebut} à ${affichageFin} sur ${filteredMessages.length} document(s)`;

        currentPageNumber.textContent = currentPage;

        previousPageBtn.disabled = currentPage === 1;
        nextPageBtn.disabled = currentPage === totalPages;
    }

    function chargerMessagesRecus() {
        fetch("/api/received-messages")
            .then(function (response) {
                return response.json();
            })
            .then(function (data) {
                if (!data.success) {
                    noReceivedMessage.textContent = data.message || "Impossible de charger les documents reçus.";
                    return;
                }

                allMessages = data.received || [];
                appliquerFiltres();
            })
            .catch(function (error) {
                console.error("Erreur documents reçus :", error);
                noReceivedMessage.textContent = "Impossible de charger les documents reçus.";
            });
    }

    searchInput.addEventListener("input", appliquerFiltres);
    dateFilter.addEventListener("change", appliquerFiltres);
    sortFilter.addEventListener("change", appliquerFiltres);

    previousPageBtn.addEventListener("click", function () {
        if (currentPage > 1) {
            currentPage--;
            afficherPage();
        }
    });

    nextPageBtn.addEventListener("click", function () {
        const totalPages = Math.ceil(filteredMessages.length / rowsPerPage);

        if (currentPage < totalPages) {
            currentPage++;
            afficherPage();
        }
    });

    chargerMessagesRecus();
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initRecus);
} else {
    initRecus();
}