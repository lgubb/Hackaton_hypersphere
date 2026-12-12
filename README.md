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

Ouvrir l’adresse locale affichée par Vite. L’onglet **Le jeu** regroupe la présentation en cinq écrans, les cartes, la règle et le carnet papier. L’onglet **Formulaire** (`/formulaire`) ouvre une fiche fictive préremplie. Les réponses se modifient par rubrique et se relisent avant validation. Le navigateur conserve le brouillon dans le stockage de session de l’onglet. La validation est locale. La page `/cartes` permet de filtrer par famille, de retourner ou d’agrandir les cartes, puis d’imprimer la sélection. Les pages `/regles` et `/carnet` ont leur propre bouton d’impression. Dans le navigateur, activer les graphiques d’arrière-plan, couper en-têtes et pieds de page et conserver l’échelle de 100 %. Les PDF fournis intègrent déjà ces réglages.

Pour ajouter un lien et son QR code sur la règle et le carnet, copier `web/.env.example` dans `web/.env`, renseigner `VITE_FORM_URL` puis relancer Vite ou reconstruire le site. Imprimer les deux pages web pour obtenir des PDF avec le nouveau lien. Les dessins SVG, polices et QR codes sont locaux.

## Modifier le jeu

[shared/cards.json](shared/cards.json) contient les familles, les cartes, les accords des Traits et les questions. Modifier le titre ou les options dans ce catalogue. Pour un nouvel objet illustré, ajouter son dessin dans `web/src/Art.tsx` et renseigner sa clé dans `art`. Régénérer les PDF depuis les pages correspondantes après une modification.

```sh
npm run gen:form
npm test
npm run build
```

[docs/formulaire-tally.md](docs/formulaire-tally.md) donne les libellés, codes et conditions à recopier dans Tally. Le formulaire numérique utilise le même catalogue. Le raccordement au workflow de génération des histoires et des chapitres constitue une étape ultérieure.
