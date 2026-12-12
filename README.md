# Cap sur l’île

Un jeu coopératif pour un enfant de 6 à 10 ans et un parent. Les 73 cartes illustrées, la règle et le carnet se trouvent dans [output/pdf](output/pdf). Les deux palettes Héros regroupent chacune six choix sur une seule carte.

## Jouer sur papier

1. Imprimer la [règle](output/pdf/regle-du-jeu.pdf) et un [carnet de bord](output/pdf/carnet-de-bord.pdf).
2. Sur papier A4 portrait, imprimer les [cartes recto-verso](output/pdf/cartes-recto-verso.pdf) à **100 % / taille réelle**, avec retournement sur le **bord long**. Tester les deux premières pages avant de lancer les neuf feuilles. Un papier de 250 g/m² convient si l’imprimante le permet. Pour coller les cartes sur du carton, utiliser le [jeu en recto seul](output/pdf/cartes-recto-seul.pdf).
3. Couper suivant les traits. Le format fini est de 63 × 88 mm. Les planches prévoient 3 mm de fond perdu. Préparer un crayon et quelques coquillages ou jetons.

## Ouvrir les pages

Depuis la racine du dépôt, avec Node 22.12+ et npm :

```sh
npm ci
npm run dev
```

Ouvrir l’adresse locale affichée par Vite. L’onglet **Le jeu** regroupe la présentation en cinq écrans, les cartes, la règle et le carnet papier. L’onglet **Formulaire** (`/formulaire`) ouvre une fiche fictive préremplie. Les réponses se modifient par rubrique et se relisent avant validation. Le navigateur conserve le brouillon dans le stockage de session de l’onglet. « Valider la fiche » crée l’histoire sur le serveur local et ouvre le suivi dans **Lettres**. La page `/cartes` permet de filtrer par famille, de retourner ou d’agrandir les cartes, puis d’imprimer la sélection. Les pages `/regles` et `/carnet` ont leur propre bouton d’impression. Dans le navigateur, activer les graphiques d’arrière-plan, couper en-têtes et pieds de page et conserver l’échelle de 100 %. Les PDF fournis intègrent déjà ces réglages.

Pour ajouter un lien et son QR code sur la règle et le carnet, copier `web/.env.example` dans `web/.env`, renseigner `VITE_FORM_URL` puis relancer Vite ou reconstruire le site. Imprimer les deux pages web pour obtenir des PDF avec le nouveau lien. Les dessins SVG, polices et QR codes sont locaux.

## Modifier le jeu

[shared/cards.json](shared/cards.json) contient les familles, les cartes, les accords des Traits et les questions. Modifier le titre ou les options dans ce catalogue. Pour un nouvel objet illustré, ajouter son dessin dans `web/src/Art.tsx` et renseigner sa clé dans `art`. Régénérer les PDF depuis les pages correspondantes après une modification.

```sh
npm run gen:form
npm test
npm run build
```

[docs/formulaire-tally.md](docs/formulaire-tally.md) donne les libellés, codes et conditions à recopier dans Tally. Le formulaire numérique utilise le même catalogue.

## Générer les lettres

Le serveur de développement et la prévisualisation Vite incluent l’API du gestionnaire. Lancer une instance locale à la fois. Pour activer les générations, renseigner `OPENROUTER_API_KEY` côté serveur dans l’environnement ou dans `.env` à la racine en suivant [.env.example](.env.example). La clé locale fournie dans `.envrc` est également reconnue. Redémarrer après un changement de configuration. Garder les clés hors des variables `VITE_*`.

1. Ouvrir **Formulaire**, relire la fiche fictive de Nina et cocher les accords. **Valider la fiche** démarre la lettre. On peut fermer l’onglet et retrouver le résultat dans **Lettres**. Pour lancer la même fiche par terminal pendant que le serveur tourne, utiliser `npm run demo:nina -- http://127.0.0.1:5173` avec le port affiché.
2. Ouvrir le portrait, la lettre et **Versions et appels**. Le score, les éléments observés, les corrections et les coûts y sont consultables. **Imprimer la lettre** ouvre l’impression A4. La fin de la relecture IA rend la version retenue immédiatement disponible pour la lecture et la suite.
3. Choisir une action ou saisir une idée libre et l’avis de lecture. **Générer la suite** avance l’histoire. Chaque génération ouvre directement un seul chapitre illustré. Les corrections intermédiaires sont consignées dans **Versions et appels**. La galerie **Lettres** affiche une carte par histoire principale. Ouvrir **Essais de démo** pour comparer les branches et retrouver les essais lancés avec le script.

### Graphe et mémoire

```mermaid
flowchart LR
  A[Fiche ou choix et mémoire] --> B[Écriture et portrait en parallèle]
  B --> C[Illustration avec le portrait original]
  C --> D[Relecture du texte et des images]
  D -->|Image à corriger| C
  D -->|Texte à corriger| E[Réécriture ciblée]
  E -->|Même scène et image acceptée| D
  E -->|Scène modifiée ou image à corriger| C
  D -->|Seuil atteint ou limite de versions| F[Lettre prête à lire]
  F -->|Choix suivant| A
```

Le [graphe LangGraph](server/workflow.ts) charge les [consignes éditoriales](skills) via le [client OpenRouter](server/provider.ts). L’auteur combine trois métiers en un appel. Le relecteur reçoit le portrait et le dessin sous forme d’images. Le portrait original est réutilisé jusqu’à la fin de la saison. Seules les versions retenues alimentent la mémoire. Le douzième chapitre clôt l’histoire.

Pour chaque lettre, l’auteur propose des changements de continuité avec une clé stable, un état et une citation du récit. Le relecteur compare le récit à l’état précédent et accepte ou refuse chaque changement. Le serveur vérifie la présence de la citation et reconstruit l’état à partir des seules propositions approuvées des versions retenues. Un transfert d’objet ou la résolution d’un mystère remplace ainsi l’état antérieur sous la même clé. Les branches ont leur propre historique. Les anciennes lettres gardent leurs résumés et leurs notes datées. La vérification utilise les appels auteur et relecteur existants.

Le seuil vaut 80/100 et la limite vaut trois versions. Les deux valeurs sont réglables dans l’environnement. Un défaut bloquant déclenche une correction dans la limite des versions. À la limite, le graphe retient automatiquement la version la mieux notée et conserve les réserves dans l’historique. Le serveur stocke chaque histoire dans un fichier JSON remplacé atomiquement et ses images sur disque dans `.story-data/`, ignoré par Git. Une erreur conserve les étapes déjà terminées. Une action de reprise est disponible dans la lettre. Une interruption pendant un appel fournisseur peut nécessiter un nouvel appel.

Le journal conserve le modèle, la durée et le coût USD renvoyé par OpenRouter pour chaque appel. Le montant en euros est une conversion indicative avec `STORY_EUR_PER_USD` (0,90 par défaut). Le total signale les coûts manquants. Les secondes d’appels cumulés incluent le travail parallèle. La durée écoulée est disponible lorsque tous les appels comportent un horodatage. Chaque branche affiche le cumul de son historique partagé et de sa propre suite. Pour totaliser plusieurs branches, compter l’historique commun une seule fois.

### Vérifier et présenter

```sh
npm test
npm run build
npm run preview -w web
```

Les tests de workflow simulent le fournisseur pour imposer les corrections ciblées, le seuil, les défauts bloquants, une panne et la limite des versions. Les tests de l’API vérifient les doubles soumissions et l’indépendance des branches. Les générations lancées par le formulaire et le script de démo font de vrais appels facturés.

La [lettre de Nina en A4](output/pdf/lettre-nina.pdf) est un exemple réellement généré depuis la fiche fictive et imprimé depuis le navigateur. Les deux suites de cette démo partent du même phare. La branche du sentier a obtenu 83/100 et la branche en barque 82/100.

Pour les quatre minutes de démo, lancer une génération, ouvrir une lettre déjà calculée pendant l’attente, faire lire une réplique, puis comparer les deux suites et montrer le coût dans l’historique. Une génération peut passer dès la première version. La note d’envie de lire reste une appréciation du modèle. La démo fonctionne sur une machine locale avec un gestionnaire, sans compte utilisateur ni service d’envoi.

### Outils et provenance

- L’auteur utilise Claude Haiku 5.5 et le relecteur utilise Gemini 3.6 Flash. Le portrait et les scènes utilisent Gemini 3.1 Flash Image sur des fiches fictives. Les modèles et images générées relèvent des conditions des services utilisés. [OpenRouter](https://openrouter.ai/terms), [Anthropic](https://www.anthropic.com/legal/commercial-terms), [Google](https://ai.google.dev/gemini-api/terms).
- LangGraph JS, LangChain Core, Zod, React, React DOM, React Router, Vite, Tailwind CSS, QRCode, tsx et Vitest sont distribués sous licence MIT. TypeScript est sous licence Apache-2.0. Les versions sont fixées dans [package-lock.json](package-lock.json).
- Les polices locales Nunito et Fraunces sont distribuées sous SIL Open Font License 1.1 via Fontsource. Les SVG du jeu et les cartes sont dessinés dans le dépôt. Les illustrations des lettres sont générées et conservées avec l’histoire.
