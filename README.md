# Cardboard Gatherer

**Scanne tes cartes, suis leur cote — sans rien saisir.**

Landing page de présentation du projet **Cardboard Gatherer**, réalisée dans le cadre du module **Start-up & IT**.

🌐 **Démo en ligne (GitHub Pages)** : [https://akune122.github.io/Cardboard-Gatherer-/](https://akune122.github.io/Cardboard-Gatherer-/)

---

## Contexte & Vision

### Problématique
Lorsque l'inventaire d'un collectionneur, joueur compétitif ou investisseur TCG dépasse plusieurs centaines de pièces, gérer sa collection devient rapidement chronophage et source d'erreurs : saisie manuelle décourageante, scanners actuels imprécis sur les éditions/raretés/foils, absence de visibilité temps réel sur la valeur du portefeuille et achats redondants involontaires.

### Enseignements terrain (7 entretiens qualitatifs)
Une étude terrain menée auprès de **7 profils variés** (joueurs compétitifs, traders et collectionneurs sur *Pokémon*, *Magic: The Gathering*, *Yu-Gi-Oh!* et des TCG de niche) a fait ressortir trois douleurs majeures :

| Rang | Douleur identifiée | Fréquence | Intensité |
| :--- | :--- | :---: | :---: |
| **1** | Saisie manuelle trop longue et erreurs d'identification des outils actuels (éditions, raretés, foil) | 5 / 7 | Très forte |
| **2** | Impossibilité de valoriser sa collection en temps réel, entraînant des ventes ou opportunités ratées | 5 / 7 | Forte à Très forte |
| **3** | Achats involontaires de doublons (oubli, changements d'artwork ou rééditions) | 3 / 7 | Modérée |

### Proposition de valeur
**Cardboard Gatherer** est une application mobile tout-en-un pensée pour les **gros inventaires sur les TCG majeurs** (*Pokémon*, *Magic: The Gathering*, *Yu-Gi-Oh!*) :

- **Scan photo IA multi-cartes (zéro saisie)** : reconnaissance rapide et fiable des éditions, raretés et versions foil.
- **Valorisation & alertes en temps réel** : suivi instantané de la valeur totale de la collection et notifications lors des mouvements de cote / Meta.
- **Bouclier anti-doublon & rééditions** : alerte immédiate avant achat si une carte (ou une autre édition/artwork) est déjà en stock.
- **Checklist par extension** : suivi clair de l'avancement des collections et des cartes manquantes.
- **Migration sans friction** : import en 1 clic prévu depuis CSV/Excel et exports ManaBox.

---

## L'équipe (Start-up & IT — Groupe 3 / Équipe 4)

| Membre | Rôle |
| :--- | :--- |
| **ZAIT Reda** | Lead Clients & Marché |
| **KELLER Romain** | Lead Produit |
| **HOFMANN Théo** | Lead Technique |
| **ZAERCHER Loïc** | Lead Données & Finance |

---

## Contenu de la landing page

Ce dépôt héberge la **landing page statique** (sans outil de build) de **Cardboard Gatherer** :

- **Hero 3D interactif (`Three.js`)** : carrousel WebGL de trois boosters (*Pokémon*, *Magic*, *Yu-Gi-Oh!*) avec rotation interactive, effet de scan lumineux, adaptation dynamique des couleurs de fond et repli sur image fixe sans WebGL / en mode mouvement réduit.
- **Problèmes des collectionneurs & réponses** : mise en avant des 3 blocages majeurs rencontrés dans la gestion d'une collection (saisie manuelle, suivi de cote, doublons/rééditions) et des réponses apportées par l'application.
- **Démo interactive de scan multi-cartes** : simulation de balayage sur un tapis de cartes avec calcul en direct de la valeur totale, détection automatique d'un doublon et mise à jour de la checklist d'extension.
- **Cas d'usage clés** : *Ranger*, *Vendre*, *Vérifier*.
- **Inscription à la liste d'attente & suivi d'audience (`Firebase`)** : enregistrement des e-mails dans Firestore, suivi des visites par source UTM et suivi des interactions (démo de scan, boosters cliqués, CTA) via Firebase Analytics.

---

## Structure du projet

```text
.
├── index.html          # Structure et contenu de la landing page
├── style.css           # Styles, responsive et thème dynamique
├── .nojekyll           # Désactive le traitement Jekyll sur GitHub Pages
├── fonts/
│   ├── anybody.woff2   # Police de titres (Anybody)
│   └── figtree.woff2   # Police de texte (Figtree)
├── js/
│   ├── boosters.js     # Scène 3D WebGL des boosters (durée, couleurs, interactions)
│   ├── firebase.js     # Firebase (Firestore : waitlist & visits + Analytics + UTM)
│   ├── textures.js     # Textures embarquées des boosters
│   ├── page.js         # Données terrain, démo du scan et logique du formulaire
│   └── three.min.js    # Bibliothèque Three.js r160
└── licences/
    ├── anybody.txt     # Licence SIL OFL (Anybody)
    ├── figtree.txt     # Licence SIL OFL (Figtree)
    └── three.txt       # Licence MIT (Three.js)
```

---

## Lancer le projet en local

Aucune installation ni étape de build n'est requise :

```bash
git clone https://github.com/Akune122/Cardboard-Gatherer-.git
cd Cardboard-Gatherer-
```

Ouvrez ensuite directement `index.html` dans votre navigateur (ou utilisez un serveur statique local).

### Configuration Firebase (liste d'attente & statistiques)
1. Créez un projet gratuit (plan **Spark**) sur [console.firebase.google.com](https://console.firebase.google.com) en activant **Google Analytics**.
2. Ajoutez une **application Web** (`</>`) puis copiez l'objet `firebaseConfig` dans `FIREBASE_CONFIG` en haut de `js/firebase.js`.
3. Activez **Firestore Database** (en mode production, région `eur3` ou `europe-west1`) puis collez les règles de sécurité (création autorisée uniquement sur `waitlist` et `visits`, lecture publique bloquée).
4. Partagez la landing page avec des paramètres UTM pour mesurer chaque canal, par exemple :
   - `https://akune122.github.io/Cardboard-Gatherer-/?utm_source=discord`
   - `https://akune122.github.io/Cardboard-Gatherer-/?utm_source=reddit`
   - `https://akune122.github.io/Cardboard-Gatherer-/?utm_source=linkedin`

*(Un repli Formspree reste disponible via `FORM_ENDPOINT` dans `js/page.js` si Firebase n'est pas configuré.)*

---

## Déploiement GitHub Pages

Le site est prévu pour être publié via **GitHub Pages** :
- **Source** : Deploy from a branch
- **Branche** : `main`
- **Dossier** : `/ (root)`
- Présence de `.nojekyll` à la racine pour servir les fichiers statiques directement.

---

## Licences & Mentions

- **Three.js r160** : licence MIT (`licences/three.txt`)
- **Polices Anybody & Figtree** : licence SIL Open Font License (`licences/anybody.txt`, `licences/figtree.txt`)
- **Mention légale** : *Cardboard Gatherer* est un projet étudiant indépendant, sans lien avec The Pokémon Company, Wizards of the Coast ou Konami. Les marques et visuels des boosters appartiennent à leurs propriétaires respectifs.
