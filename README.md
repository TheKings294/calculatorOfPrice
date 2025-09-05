# 🍽️ Calculateur de Prix — Chef Privé (Micro-entreprise)  
# 🍽️ Pricing Calculator — Private Chef (Micro-entrepreneur)

Un site web statique (HTML/JS/CSS) pour calculer automatiquement :  
A static web app (HTML/JS/CSS) that automatically calculates:  
- ✅ Prix HT et TTC d’une prestation (HT & VAT-inclusive price of a service)  
- ✅ Cotisations sociales (Social contributions)  
- ✅ Impôt (versement libératoire ou classique) (Tax: simplified or regular)  
- ✅ Prix par convive (Price per guest)  
- ✅ Export **PDF** du calcul (PDF export of the breakdown)  

Le projet est **dockerisé** avec Nginx pour un déploiement simple.  
The project is **dockerized** with Nginx for easy deployment.  

---

## 📂 Structure du projet | Project Structure

calculateur/
│── index.html # Page principale | Main page
│── script.js # Logique de calcul | Calculation logic
│── style.css # Styles (optionnel) | Styles (optional)
│── Dockerfile # Image Docker personnalisée | Custom Docker image
│── nginx.conf # Configuration Nginx | Nginx config
│── docker-compose.yml
│── README.md 

--

# 🚀 Lancer en local sans Docker | Run locally without Docker

  Ouvre simplement `index.html` dans ton navigateur.  
  Simply open `index.html` in your browser.  

--

# 🐳 Utilisation avec Docker | Usage with Docker

## 1. Construire et lancer | Build & run

``bash
ocker-compose up -d --build

### 2.Accéder à l’application | Access the application

👉 http://localhost:9000

### 3. Arrêter le conteneur | Stop the container

### ⚙️ Options de calcul | Calculation Options
Charges sociales (%) / Social contributions (%): default 23
Impôt / Tax:
- Versement libératoire (2.2%) / Simplified tax (2.2%)
- Classique (abattement 34%) / Regular (34% allowance)
- TVA / VAT: activated if annual revenue > threshold (33,200 € by default)
- Marge (%) / Margin (%): applied on total cost (materials + labor)
- Convives / Guests: calculates TTC price per guest

### 📄 Export PDF

🇫🇷 Clique sur Exporter en PDF pour obtenir un récapitulatif.
🇬🇧 Click Export to PDF to get a detailed summary.

### 🛠️ Personnalisation | Customization

- Modifier styles dans style.css | Change styles in style.css
- Adapter Nginx via nginx.conf | Adjust Nginx with nginx.conf
- Étendre les calculs dans script.js | Extend calculations in script.js

### 📜 Licence | License

🇫🇷 Projet éducatif libre d’utilisation.
🇬🇧 Educational project, free to use.
