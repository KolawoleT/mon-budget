# Mon Budget — Guide d'installation

Application PWA de suivi budgétaire. Suis ces étapes pour l'installer sur ton téléphone.

---

## Étape 1 — Créer un compte GitHub (si tu n'en as pas)
1. Va sur https://github.com
2. Clique sur **Sign up**
3. Crée ton compte (gratuit)

---

## Étape 2 — Mettre le projet sur GitHub

### Option A — Via le site (plus simple)
1. Connecte-toi sur https://github.com
2. Clique sur le **+** en haut à droite → **New repository**
3. Nom : `mon-budget`
4. Laisse tout le reste par défaut → **Create repository**
5. Clique sur **uploading an existing file**
6. Glisse-dépose **tous les fichiers** du dossier `money-tracker` (conserve la structure des dossiers)
7. Clique sur **Commit changes**

### Option B — Via terminal (si tu as Git installé)
```bash
cd money-tracker
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/TON_USERNAME/mon-budget.git
git push -u origin main
```

---

## Étape 3 — Déployer sur Vercel (gratuit, rapide)

1. Va sur https://vercel.com
2. Clique **Sign up** → connecte-toi avec ton compte GitHub
3. Clique **Add New Project**
4. Sélectionne ton repository `mon-budget`
5. Vercel détecte automatiquement Vite → clique **Deploy**
6. Attends 1-2 minutes → tu obtiens une URL du type `mon-budget.vercel.app`

---

## Étape 4 — Installer l'app sur ton téléphone

### Sur Android (Chrome)
1. Ouvre l'URL de ton app dans Chrome
2. Appuie sur les **3 points** en haut à droite
3. **Ajouter à l'écran d'accueil**
4. Confirme → l'icône apparaît sur ton téléphone 🎉

### Sur iPhone (Safari)
1. Ouvre l'URL dans **Safari** (pas Chrome)
2. Appuie sur le bouton **Partager** (carré avec flèche)
3. **Sur l'écran d'accueil**
4. Confirme → l'icône apparaît 🎉

---

## Résultat
- L'app fonctionne **hors ligne** (PWA)
- Les données sont sauvegardées **sur ton téléphone** (localStorage)
- Elle se comporte comme une vraie application native

---

## Mise à jour future
Si tu veux modifier les charges fixes ou ajouter des fonctionnalités,
modifie le fichier `src/App.jsx` et pousse les changements sur GitHub.
Vercel redéploie automatiquement en quelques secondes.
