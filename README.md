# BESTO & BESTA — Surprise d'anniversaire pour Aminatou Cheou

Site web interactif et animé Next.js (App Router, TypeScript) en français, conçu pour célébrer l'anniversaire d'Aminatou Cheou le **31 décembre 2026**.

## Fonctionnalités incluses

- **Palette lumineuse & féminine** : émeraude joyau, rose pétale, lavande douce, or champagne et ivoire perle.
- **Introduction magique en 4 scènes** : portes animées en 3D, coffret cadeau, portrait d'Aminatou, transition entre les photos souvenirs et grand dévoilement festif avec pétales, confettis et feux d'artifice.
- **Lecteur musical persistant + mini-lecteur** : intègre la chanson officielle sélectionnée (*« Joyeux anniversaire | chanson original - version officielle »*, ID YouTube `Aq4FhB2SSws`) via l'API YouTube IFrame avec disque vinyle animé, lecture/pause et volume, ou fichier local optionnel `public/birthday-music.mp3`.
- **Galerie photo & Lightbox natif avec Diaporama** : les 5 photographies fournies (`souvenir-groupe-01.jpg`, `souvenir-groupe-02.jpg`, `aminatou-portrait-01.jpg`, `aminatou-portrait-02.jpg`, `aminatou-portrait-03.jpg`) avec filtres, cadrage soigné, navigation tactile/clavier et mode diaporama.
- **Double célébration & Compliments pour BESTA** : compte à rebours vers le 31 décembre 2026, cartes de vœux 2027 et générateur d'appréciations amicales.
- **Gâteau couture à 3 étages interactif** : 5 bougies soufflables individuellement, d'un seul clic, ou par **détection du souffle au microphone** (`Souffler avec le micro 🎤`).
- **Lettre d'amitié scellée avec voix parlée synchronisée** : dès l'ouverture de l'enveloppe, une voix française lit la lettre à voix haute phrase par phrase avec surbrillance en direct et baisse automatique du volume musical (ou lecture d'un enregistrement personnel `public/voice-letter.mp3` s'il est présent).
- **Dédicace BESTO & BESTA et Final pyrotechnique** : feux d'artifice animés, cœurs flottants, partage et réouverture de l'introduction.

## Installation et lancement en local

Prérequis : **Node.js 20.9+** et **npm**.

```bash
npm install
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

Pour vérifier le build de production :

```bash
npm run build
npm start
```

## Audio & Voix personnalisée (optionnel)

- **Chanson** : le lecteur utilise l'intégration YouTube officielle de la chanson sélectionnée (`Aq4FhB2SSws`) dès le clic sur **Ouvrir ma surprise**. Pour une lecture 100 % locale sans dépendance externe, ajoutez un fichier audio autorisé sous `public/birthday-music.mp3`.
- **Voix de la lettre** : par défaut, la synthèse vocale française du navigateur lit la lettre ligne par ligne. Si vous souhaitez utiliser **votre propre voix enregistrée**, déposez votre fichier audio sous `public/voice-letter.mp3` — il sera détecté automatiquement sans aucune erreur 404.

## Déploiement sur Vercel

1. Décompresser `BESTO_BESTA_Birthday_Complete_Final.zip` et pousser le dossier sur un dépôt GitHub.
2. Dans Vercel, cliquer sur **Add New → Project** et importer le dépôt.
3. Conserver le preset **Next.js** et les commandes par défaut (`npm run build`).
4. Déployer puis tester l'URL HTTPS obtenue sur téléphone et ordinateur.

Aucune variable d'environnement n'est requise.
