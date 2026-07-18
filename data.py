import json
import os
from pathlib import Path

# Chemin vers la base de données JSON
BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / 'base.Json'
if not DB_PATH.exists():
    DB_PATH = BASE_DIR / 'base.json'

def charger_donnees():
    """Charge les données depuis le fichier JSON"""
    try:
        with open(DB_PATH, 'r', encoding='utf-8') as f:
            donnees = json.load(f)
        if not isinstance(donnees, dict):
            return [], []
        return donnees.get('entreprises', []), donnees.get('institutions', [])
    except FileNotFoundError:
        print(f"Fichier {DB_PATH} non trouvé")
        return [], []
    except json.JSONDecodeError:
        print("Erreur de décodage JSON")
        return [], []

def sauvegarder_donnees(entreprises, institutions):
    """Sauvegarde les données dans le fichier JSON"""
    donnees = {
        'entreprises': entreprises,
        'institutions': institutions
    }

    try:
        if DB_PATH.exists():
            with open(DB_PATH, 'r', encoding='utf-8') as f:
                existing = json.load(f)
            if isinstance(existing, dict):
                existing['entreprises'] = entreprises
                existing['institutions'] = institutions
                donnees = existing
    except (FileNotFoundError, json.JSONDecodeError):
        donnees = {
            'entreprises': entreprises,
            'institutions': institutions
        }

    try:
        os.makedirs(DB_PATH.parent, exist_ok=True)
        with open(DB_PATH, 'w', encoding='utf-8') as f:
            json.dump(donnees, f, indent=2, ensure_ascii=False)
        return True
    except Exception as e:
        print(f"Erreur lors de la sauvegarde: {e}")
        return False

# Charger les données au démarrage
entreprises, institutions = charger_donnees()

# Anciennes données (à supprimer après migration):
# [{



def emailconnu(Email):
    if not Email:
        return False
    
    for utilisateur in entreprises :
        if utilisateur["Email"] and utilisateur["Email"].lower() == Email.lower():
            return True
    return False

def codeconnu(CodeTransdoc):
    if not CodeTransdoc:
        return False

    for utilisateur in entreprises :
        if utilisateur["CodeTransdoc"] == CodeTransdoc: 
            return True
    return False

def NumIdFconnu(NumIdF):
    for utilisateur in entreprises :
        if utilisateur["NumIdF"] == NumIdF:
            return True
    return False

def RCCMconnu(RCCM):
    for utilisateur in entreprises :
        if utilisateur["RCCM"] == RCCM:
            return True
    return False

def NTVAconnu(NTVA):
    for utilisateur in entreprises :
        if utilisateur["NTVA"] == NTVA:
            return True
    return False

def NTelconnu(NTel):
    for utilisateur in entreprises :
        if utilisateur["NTel"] == NTel:
            return True
    return False



def plusunuserE(NomE,OBSOE,CodeTransdoc,NumIdF,AdSS,DEE,RCCM,NTVA,NTel,FJE,Email):
    
    if emailconnu(Email):
        return False,"Cet email existe déjà, changez-le."
    
    if codeconnu(CodeTransdoc):
        return False," Le code inséré est affilié à un autre utilisateur."
    
    if NumIdFconnu(NumIdF):
        return False, "L'identifiant est affilié à un autre utilisateur."
    
    if RCCMconnu(RCCM):
        return False,"L'identifiant est affilié à un autre utilisateur."
    
    if NTVAconnu(NTVA):
        return False,"L'identifiant est affilié à un autre utilisateur."
    
    if NTelconnu(NTel):
        return False,"L'identifiant est affilié à un autre utilisateur."
    

    UserE = {
        "NomE": NomE,
        "OBSOE": OBSOE, 
        "CodeTransdoc": CodeTransdoc, 
        "NumIdF": NumIdF,
        "AdSS": AdSS,
        "DEE":DEE, 
        "RCCM":RCCM,
        "NTel":NTel,
        "FJE": FJE,
        "NTVA": NTVA,
        "Email":Email
    }
    
    entreprises.append(UserE)
    
    # Sauvegarder les changements dans le fichier JSON
    if sauvegarder_donnees(entreprises, institutions):
        return True, "Vos données sont enregistrées, vous pouvez entrer dans votre compte."
    else:
        # Retirer si la sauvegarde échoue
        entreprises.pop()
        return False, "Erreur lors de l'enregistrement des données."
      

      # INSTITUTIONS

def Email_connu(Email):
    if not Email:
        return False
    
    for utilisateur in institutions:
        if utilisateur.get("Email") and utilisateur["Email"].lower() == Email.lower():
            return True
    return False

def code_connu(CodeTransdoc):
    if not CodeTransdoc:
        return False

    for utilisateur in institutions:
        if utilisateur.get("CodeTransdoc") == CodeTransdoc:
            return True
    return False

def NumII_connu(NumII):
    for utilisateur in institutions:
        if utilisateur.get("NumII") == NumII:
            return True
    return False

def NumFisc_connu(NumFisc):
    for utilisateur in institutions:
        if utilisateur.get("NumFisc") == NumFisc:
            return True
    return False

def NumComTP_connu(NumComTP):
    for utilisateur in institutions:
        if utilisateur.get("NumComTP") == NumComTP:
            return True
    return False

def NumTel_institution_connu(NumTel):
    for utilisateur in institutions:
        if utilisateur.get("NumTel") == NumTel:
            return True
    return False

def plusunuserI(DOff,TYDI,CodeTransdoc,NumII,ADI,TAdm,NumComTP,NumTel,NumFisc,Email):
    
    if Email_connu(Email):
        return False,"Cet email existe déjà, changez-le."
    
    if code_connu(CodeTransdoc):
        return False," Le code inséré est affilié à un autre utilisateur."
    
    if NumII_connu(NumII):
        return False, "L'identifiant est affilié à un autre utilisateur."
    
    if NumFisc_connu(NumFisc):
        return False,"L'identifiant est affilié à un autre utilisateur."
    
    if NumComTP_connu(NumComTP):
        return False,"Le nuéro de compte du trésor publique, que vous avez saisi, est affilié à un autre utilisateur."
    
    if NumTel_institution_connu(NumTel):
        return False,"L'identifiant est affilié à un autre utilisateur."
    
    UserI = {
        "DOff": DOff,
        "TYDI": TYDI,
        "CodeTransdoc": CodeTransdoc,
        "NumII": NumII,
        "ADI": ADI,
        "TAdm": TAdm,
        "NumComTP": NumComTP,
        "NumTel": NumTel,
        "NumFisc": NumFisc,
        "Email": Email
    }

    institutions.append(UserI)

    
    # Sauvegarder les changements dans le fichier JSON
    if sauvegarder_donnees(entreprises, institutions):
        return True, "Vos données sont enregistrées, vous pouvez entrer dans votre compte."
    else:
        # Retirer si la sauvegarde échoue
        institutions.pop()
        return False, "Erreur lors de l'enregistrement des données."
