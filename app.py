import os
import json
from pathlib import Path
from datetime import datetime
from flask import Flask, render_template, request, jsonify, session, redirect
from werkzeug.utils import secure_filename
from data import plusunuserE, plusunuserI

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "base.Json"
if not DB_PATH.exists():
    DB_PATH = BASE_DIR / "base.json"

app = Flask(__name__)
app.secret_key = "transdoc_key"
UPLOAD_FOLDER = os.path.join(BASE_DIR, "static", "uploads")
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

MAX_FILE_SIZE = 8 * 1024 * 1024  # 8 Mo
ALLOWED_EXTENSIONS = {"pdf"}


def fichier_autorise(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


def format_taille(size):
    if size >= 1024 * 1024:
        return f"{size / (1024 * 1024):.2f} Mo"
    return f"{size / 1024:.0f} Ko"

def ChargerBase():
    if not DB_PATH.exists():
        return {"entreprises": [], "institutions": [], "sent": [], "drafts": []}

    try:
        with open(DB_PATH, "r", encoding="utf-8") as fichier:
            data = json.load(fichier)
    except json.JSONDecodeError:
        return {"entreprises": [], "institutions": [], "sent": [], "drafts": []}

    if isinstance(data, dict):
        return {
            "entreprises": data.get("entreprises", []),
            "institutions": data.get("institutions", []),
            "sent": data.get("sent", []),
            "drafts": data.get("drafts", []),
        }

    return {"entreprises": [], "institutions": [], "sent": [], "drafts": []}


def SauvegarderBase(data):
    if not isinstance(data, dict):
        data = {"entreprises": [], "institutions": [], "sent": [], "drafts": []}

    os.makedirs(DB_PATH.parent, exist_ok=True)
    with open(DB_PATH, "w", encoding="utf-8") as fichier:
        json.dump(data, fichier, indent=2, ensure_ascii=False)

@app.route("/")
def home():
    return render_template('index.html')

@app.route("/connexion", methods=["POST"])
def connexion():

    payload = request.get_json(silent=True) or {}
    EmailNom = str(payload.get("EmailNom", "")).strip()
    CodeTransdoc = str(payload.get("CodeTransdoc", "")).strip()

    data = ChargerBase()
   
    for ENTREPRISE in data["entreprises"]:
        if(
           (ENTREPRISE["NomE"] == EmailNom or ENTREPRISE["Email"] == EmailNom) 
             and ENTREPRISE["CodeTransdoc"] == CodeTransdoc):
            
            session["categorie"] = "entreprise"
            session["nom"] = ENTREPRISE["NomE"]

            return jsonify({
            "success": True,
            "categorie": "entreprise",
            "nom": ENTREPRISE["NomE"],
            "message":"Vous êtes connecté à votre compte d'entreprise."
        })

    for INSTITUTION in data["institutions"]:
        if(
            INSTITUTION["DOff"] == EmailNom or INSTITUTION["Email"] == EmailNom 
            ) and INSTITUTION["CodeTransdoc"] == CodeTransdoc:

            session["categorie"] = "institution"
            session["nom"] = INSTITUTION["DOff"]

            return jsonify({
            "success": True,
            "categorie": "institution",
            "nom": INSTITUTION.get("DOff"),
            "message":"Vous etes connecté à votre compte d'institution publique."
        })   

    return jsonify({
        "success": False,
        "message" : "Les identifiants placés sont incorrects."
    })

@app.route("/inscriptionE")
def InscriptionEntreprise():
    return render_template('entreprise.html') 

@app.route("/inscriptionE", methods=["POST"])
def inscriptionentreprise():   


    data = request.get_json()
    print(data)

    NomE = data.get("NomE")
    OBSOE = data.get("OBSOE")
    CodeTransdoc = data.get("CodeTransdoc")
    NumIdF = data.get("NumIdF")
    AdSS = data.get("AdSS")    
    DEE = data.get("DEE")   
    RCCM = data.get("RCCM")  
    NTVA = data.get("NTVA") 
    NTel = data.get("NTel")
    FJE = data.get("FJE")
    Email = data.get("Email")    

    InscriptionSucces, message = plusunuserE( 
        NomE,
        OBSOE,
        CodeTransdoc,
        NumIdF,
        AdSS,
        DEE,
        RCCM,
        NTVA,
        NTel,
        FJE,
        Email
    )

    print(InscriptionSucces)

    return jsonify({
        "success": InscriptionSucces,
        "categorie": "entreprise",
        "message": message
   })


@app.route("/inscriptionI")
def InscriptionInstitution():
    return render_template('institutionpublique.html') 

@app.route("/inscriptionI", methods=["POST"])
def inscriptioninstitution():   


    data = request.get_json()
    print(data)

    DOff = data.get("DOff")
    TYDI = data.get("TYDI")
    CodeTransdoc = data.get("CodeTransdoc")
    NumII = data.get("NumII")
    ADI = data.get("ADI")
    TAdm = data.get("TAdm")
    NumComTP = data.get("NumComTP")
    NumTel  = data.get("NumTel")
    NumFisc = data.get("NumFisc")
    Email = data.get("Email")    

    InscriptionSucces, message = plusunuserI( 
        DOff,
        TYDI,
        CodeTransdoc,
        NumII,
        ADI,
        TAdm,
        NumComTP,
        NumTel,
        NumFisc,
        Email
    )

    print(InscriptionSucces)

    return jsonify({
        "success": InscriptionSucces,
        "categorie": "institution",
        "message": message
   })


@app.route("/general")
def general():
    return render_template("general.html")

@app.route("/api/liste")
def api_liste():
    database = ChargerBase()
    return jsonify({
        "entreprises": database.get("entreprises", []),
        "institutions": database.get("institutions", [])
    })

@app.route("/api/sauvegarder-profil", methods=["POST"])
def sauvegarder_profil():
    data = request.get_json()
    categorie = data.get("categorie")
    nomUtilisateur = data.get("nomUtilisateur")
    donnees = data.get("donnees")

    try:
        database = ChargerBase()

        if categorie == "entreprise":
            for i, entreprise in enumerate(database["entreprises"]):
                if entreprise["NomE"] == nomUtilisateur:
                    # Mettre à jour les données
                    database["entreprises"][i].update(donnees)
                    break
            else:
                return jsonify({
                    "success": False,
                    "message": "Entreprise non trouvée."
                })

        elif categorie == "institution":
            for i, institution in enumerate(database["institutions"]):
                if institution["DOff"] == nomUtilisateur:
                    # Mettre à jour les données
                    database["institutions"][i].update(donnees)
                    break
            else:
                return jsonify({
                    "success": False,
                    "message": "Institution non trouvée."
                })
        else:
            return jsonify({
                "success": False,
                "message": "Catégorie invalide."
            })

        # Sauvegarder dans le fichier JSON
        with open("base.Json", "w", encoding="utf-8") as fichier:
            json.dump(database, fichier, indent=2, ensure_ascii=False)

        return jsonify({
            "success": True,
            "message": "Profil mis à jour avec succès."
        })

    except Exception as e:
        print(f"Erreur lors de la sauvegarde du profil : {e}")
        return jsonify({
            "success": False,
            "message": f"Erreur : {str(e)}"
        })

@app.route("/api/destinataires")
def api_destinataires():
    database = ChargerBase()
    categorie = session.get("categorie")

    if categorie == "entreprise":
        destinataires = [
            institution.get("DOff")
            for institution in database.get("institutions", [])
            if institution.get("DOff")
        ]

    elif categorie == "institution":
        destinataires = [
            entreprise.get("NomE")
            for entreprise in database.get("entreprises", [])
            if entreprise.get("NomE")
        ]

    else:
        destinataires = []

    return jsonify({
        "success": True,
        "destinataires": destinataires
    })

@app.route("/accueil")
def accueil():
    return render_template("accueil.html")

@app.route("/aide")
def aide():
    return render_template("aide.html")

@app.route("/envoyes")
def envoyes():
    return render_template('envoyes.html')

@app.route("/recus")
def recus():
    return render_template('recus.html')

@app.route("/brouillons")
def brouillons():
    return render_template('brouillons.html')

@app.route("/profil")
def profil():
    return render_template('profil.html')

@app.route("/api/send-document", methods=["POST"])
def api_send_document():
    if "document" not in request.files:
        return jsonify({
            "success": False,
            "message": "Aucun fichier envoyé."
        }), 400

    document = request.files["document"]
    destinataire = request.form.get("destinataire", "").strip()
    message_text = request.form.get("message", "").strip()

    sender = session.get("nom") or request.form.get("sender")
    senderType = session.get("categorie") or request.form.get("senderType")

    if not sender or not senderType:
        return jsonify({
            "success": False,
            "message": "Utilisateur non connecté."
        }), 400

    if not destinataire:
        return jsonify({
            "success": False,
            "message": "Veuillez choisir un destinataire."
        }), 400

    if not message_text:
        return jsonify({
            "success": False,
            "message": "Veuillez écrire un message détaillant l'objet de l'envoi."
        }), 400

    if len(message_text) < 10:
        return jsonify({
            "success": False,
            "message": "Le message est trop court. Veuillez préciser l'objet de l'envoi."
        }), 400

    if document.filename == "":
        return jsonify({
            "success": False,
            "message": "Nom de fichier invalide."
        }), 400

    if not fichier_autorise(document.filename):
        return jsonify({
            "success": False,
            "message": "Format non autorisé. Le format autorisé est PDF."
        }), 400

    document.seek(0, os.SEEK_END)
    file_size = document.tell()
    document.seek(0)

    if file_size > MAX_FILE_SIZE:
        return jsonify({
            "success": False,
            "message": "Le fichier dépasse la limite de 8 Mo."
        }), 400

    filename = secure_filename(document.filename)
    timestamp = datetime.now().strftime("%Y%m%d%H%M%S%f")
    upload_filename = f"{timestamp}_{filename}"

    save_path = os.path.join(UPLOAD_FOLDER, upload_filename)
    document.save(save_path)

    file_url = f"/static/uploads/{upload_filename}"

    base_data = ChargerBase()
    sent_list = base_data.setdefault("sent", [])

    sent_message = {
        "id": timestamp,
        "sender": sender,
        "senderType": senderType,
        "destinataire": destinataire,
        "message": message_text,
        "fileName": document.filename,
        "fileSize": file_size,
        "fileSizeLabel": format_taille(file_size),
        "fileUrl": file_url,
        "sentAt": datetime.now().strftime("%d/%m/%Y à %H:%M"),
        "status": "Envoyé"
    }

    sent_list.append(sent_message)
    SauvegarderBase(base_data)

    return jsonify({
        "success": True,
        "message": "Document envoyé avec succès."
    })

@app.route("/api/save-draft", methods=["POST"])
def api_save_draft():
    document = request.files.get("document")
    destinataire = request.form.get("destinataire")
    message_text = request.form.get("message", "")

    sender = session.get("nom") or request.form.get("sender")
    senderType = session.get("categorie") or request.form.get("senderType")

    if not sender or not senderType:
        return jsonify({
            "success": False,
            "message": "Utilisateur non connecté."
        }), 400

    if not document or document.filename == "":
        return jsonify({
            "success": False,
            "message": "Veuillez choisir un fichier avant d'enregistrer le brouillon."
        }), 400

    if not fichier_autorise(document.filename):
        return jsonify({
            "success": False,
            "message": "Format non autorisé."
        }), 400

    document.seek(0, os.SEEK_END)
    file_size = document.tell()
    document.seek(0)

    if file_size > MAX_FILE_SIZE:
        return jsonify({
            "success": False,
            "message": "Le fichier dépasse la limite de 8 Mo."
        }), 400

    filename = secure_filename(document.filename)
    timestamp = datetime.now().strftime("%Y%m%d%H%M%S%f")
    upload_filename = f"draft_{timestamp}_{filename}"

    save_path = os.path.join(UPLOAD_FOLDER, upload_filename)
    document.save(save_path)

    file_url = f"/static/uploads/{upload_filename}"

    base_data = ChargerBase()
    drafts_list = base_data.setdefault("drafts", [])

    draft = {
        "id": timestamp,
        "sender": sender,
        "senderType": senderType,
        "destinataire": destinataire,
        "message": message_text,
        "fileName": document.filename,
        "fileSize": file_size,
        "fileSizeLabel": format_taille(file_size),
        "fileUrl": file_url,
        "savedAt": datetime.now().strftime("%d/%m/%Y à %H:%M"),
        "status": "Brouillon"
    }

    drafts_list.append(draft)
    SauvegarderBase(base_data)

    return jsonify({
        "success": True,
        "message": "Brouillon enregistré avec succès."
    })

@app.route("/api/drafts")
def api_drafts():
    try:
        base_data = ChargerBase()
    except FileNotFoundError:
        return jsonify({
            "success": True,
            "drafts": []
        })

    sender = session.get("nom")

    if not sender:
        return jsonify({
            "success": False,
            "message": "Utilisateur non connecté.",
            "drafts": []
        }), 400

    drafts = base_data.get("drafts", [])

    drafts = [
        draft for draft in drafts
        if draft.get("sender") == sender
    ]

    drafts.reverse()

    return jsonify({
        "success": True,
        "drafts": drafts
    })


@app.route("/api/delete-draft/<draft_id>", methods=["DELETE"])
def api_delete_draft(draft_id):
    sender = session.get("nom")

    if not sender:
        return jsonify({
            "success": False,
            "message": "Utilisateur non connecté."
        }), 400

    base_data = ChargerBase()
    drafts = base_data.get("drafts", [])

    draft_to_delete = None

    for draft in drafts:
        if str(draft.get("id")) == str(draft_id) and draft.get("sender") == sender:
            draft_to_delete = draft
            break

    if not draft_to_delete:
        return jsonify({
            "success": False,
            "message": "Brouillon introuvable."
        }), 404

    drafts.remove(draft_to_delete)
    base_data["drafts"] = drafts
    SauvegarderBase(base_data)

    return jsonify({
        "success": True,
        "message": "Brouillon supprimé avec succès."
    })


@app.route("/api/send-draft/<draft_id>", methods=["POST"])
def api_send_draft(draft_id):
    sender = session.get("nom")

    if not sender:
        return jsonify({
            "success": False,
            "message": "Utilisateur non connecté."
        }), 400

    base_data = ChargerBase()
    drafts = base_data.get("drafts", [])
    sent_list = base_data.setdefault("sent", [])

    draft_to_send = None

    for draft in drafts:
        if str(draft.get("id")) == str(draft_id) and draft.get("sender") == sender:
            draft_to_send = draft
            break

    if not draft_to_send:
        return jsonify({
            "success": False,
            "message": "Brouillon introuvable."
        }), 404

    sent_message = {
        "id": datetime.now().strftime("%Y%m%d%H%M%S%f"),
        "sender": draft_to_send.get("sender"),
        "senderType": draft_to_send.get("senderType"),
        "destinataire": draft_to_send.get("destinataire"),
        "message": draft_to_send.get("message"),
        "fileName": draft_to_send.get("fileName"),
        "fileSize": draft_to_send.get("fileSize"),
        "fileSizeLabel": draft_to_send.get("fileSizeLabel"),
        "fileUrl": draft_to_send.get("fileUrl"),
        "sentAt": datetime.now().strftime("%d/%m/%Y à %H:%M"),
        "status": "Envoyé"
    }

    sent_list.append(sent_message)
    drafts.remove(draft_to_send)

    base_data["drafts"] = drafts
    base_data["sent"] = sent_list

    SauvegarderBase(base_data)

    return jsonify({
        "success": True,
        "message": "Brouillon envoyé avec succès."
    })


@app.route("/api/sent-messages")
def api_sent_messages():
    try:
        base_data = ChargerBase()
    except FileNotFoundError:
        return jsonify({
            "success": True,
            "sent": []
        })

    sender = session.get("nom")
    messages = base_data.get("sent", [])

    if sender:
        messages = [
            message for message in messages
            if message.get("sender") == sender
        ]

    messages.reverse()

    return jsonify({
        "success": True,
        "sent": messages
    })

@app.route("/api/received-messages")
def api_received_messages():
    try:
        base_data = ChargerBase()
    except FileNotFoundError:
        return jsonify({
            "success": True,
            "received": []
        })

    receiver = session.get("nom")

    if not receiver:
        return jsonify({
            "success": False,
            "message": "Utilisateur non connecté.",
            "received": []
        }), 400

    messages = base_data.get("sent", [])

    received_messages = []

    for message in messages:
        destinataire = message.get("destinataire", "")

        if destinataire.strip().lower() == receiver.strip().lower():
            received_message = message.copy()

            received_message["expediteur"] = message.get("sender", "")
            received_message["objet"] = message.get("message", "")
            received_message["dateReception"] = message.get("sentAt", "")
            received_message["receivedAtSort"] = message.get("id", "")

            received_messages.append(received_message)

    received_messages.sort(
        key=lambda message: message.get("receivedAtSort", ""),
        reverse=True
    )

    return jsonify({
        "success": True,
        "received": received_messages
    })

if __name__ == '__main__' :
    app.run(debug=True) 