# Prompt d’implémentation — Cap sur l’île

Tu travailles dans le dépôt existant de **Cap sur l’île**, un jeu papier qui permet à une famille d’inventer son héros. Implémente le parcours qui commence au clic sur **« Valider la fiche »** et produit la première lettre illustrée. Implémente aussi la génération de la lettre suivante à partir du choix de l’enfant. La saison compte douze lettres, créées à la demande. Le public est francophone, du CP au CM2. Utilise exclusivement des personnages et des données fictifs.

**Le test produit décisif** est le suivant. Depuis la même lettre de Nina, deux choix différents produisent deux aventures dont on comprend la différence dès la première scène. On reconnaît Nina dans les deux dessins. Un adulte peut imprimer chaque lettre, lire sa partie à voix haute et laisser l’enfant prendre la parole aux endroits indiqués.

## 1. Partir de l’application existante

Lis le [README](../README.md), le [formulaire React](../web/src/DigitalForm.tsx), sa [logique de validation](../web/src/form-data.ts) et le [catalogue des cartes](../shared/cards.json). Vérifie leur état actuel avant de modifier le dépôt. Annonce brièvement tes hypothèses, les étapes et leurs vérifications, puis implémente le parcours de bout en bout.

- Conserve le jeu, ses supports papier, la navigation et la saisie existante. Branche l’appel serveur après la validation finale de toutes les rubriques. Un double clic ou un nouvel essai après une réponse réseau perdue doit retrouver la même génération.
- Côté serveur, valide la fiche et construis le portrait narratif à partir des entrées visibles et des valeurs du catalogue. Résous les codes, les accords, les proches et les réponses libres. Les décisions du jeu de cartes renseignent la personnalité. Le choix de la prochaine lettre provient de la famille après lecture. Exclus l’email du parent et les champs administratifs des appels aux modèles.
- Ajoute un backend Node/TypeScript adapté au projet npm/Vite. Garde la clé OpenRouter côté serveur dans `OPENROUTER_API_KEY`. Vérifie que le fichier local qui la contient est ignoré par Git. Fournis un exemple de configuration sans secret.

## 2. Implémenter le graphe LangGraph JS

Utilise **LangGraph JS** pour rendre le parcours et les transitions explicites. Le serveur lit les `SKILL.md` depuis le dépôt et transmet leur contenu aux appels concernés. OpenRouter fournit les modèles. Épingle les identifiants par défaut et vérifie leur disponibilité et le format des appels lors de l’intégration.

| Étape | Responsabilité | Modèle par défaut |
|---|---|---|
| Auteur | Un appel produit la scène, le texte à plusieurs voix, les choix et la description de l’illustration. Il reçoit les skills scénario, rédaction et niveau de lecture. | `anthropic/claude-haiku-5.5` |
| Dessinateur | Le skill illustration définit les traits visuels stables, le style et la composition. Le modèle crée le portrait initial, puis les illustrations avec le portrait original joint en entrée. | `google/gemini-3.1-flash-image` |
| Relecteur | Un appel indépendant reçoit la fiche pertinente, la mémoire de l’histoire, le choix, l’avis, le texte, le portrait et l’image réellement produite. Le skill relecture fixe les critères et exige des remarques vérifiables. | `google/gemini-3.6-flash` |

1. **Préparer.** Charger la fiche et le numéro du chapitre. Pour la première lettre, partir du jeu. Pour les suivantes, charger la dernière lettre retenue, les faits acquis, les fils ouverts, le portrait d’origine, le choix et l’éventuel avis de lecture.
2. **Écrire et préparer le portrait.** Au premier chapitre, lancer en parallèle l’écriture et la création du portrait. Ensuite, réutiliser le portrait enregistré. Conserver une référence visuelle stable pour les deux branches de la démo.
3. **Illustrer.** Attendre le texte et le portrait. Fournir l’image du portrait et la scène exacte à représenter. Conserver le fichier image obtenu. La mise en page de la lettre s’occupe de la typographie.
4. **Relire.** Évaluer une version complète, puis enregistrer le verdict. Le backend calcule le total et décide de la transition.
5. **Corriger.** Si le texte seul change, garder l’image tant que l’action représentée reste juste. Si l’image seule change, garder le texte à l’identique. Si la scène change ou si les deux éléments sont concernés, corriger le texte puis illustrer la nouvelle scène. Soumettre l’ensemble à une nouvelle relecture.
6. **Rendre la lettre disponible.** À partir de 80/100 sans défaut bloquant, retenir automatiquement la version. Après trois versions évaluées, première comprise, retenir la meilleure et conserver les remarques restantes. Rendre ces deux réglages configurables. Afficher la lettre dès la fin du graphe et utiliser la version retenue pour la mémoire du chapitre suivant.

## 3. Écrire les cinq skills éditoriaux

Chaque skill doit contenir des décisions concrètes que l’on peut vérifier sur la lettre. Les cinq fichiers correspondent aux cinq métiers du pitch et s’exécutent dans les trois rôles ci-dessus.

- **Scénario.** Ouvrir sur un événement concret. Donner au héros une raison d’agir. Utiliser un ou deux détails de sa fiche qui changent réellement la scène. Dès le chapitre 2, faire apparaître une conséquence du choix précédent. Terminer par deux actions compréhensibles aux conséquences distinctes. Au chapitre 12, résoudre l’enjeu de la saison et clore l’histoire.
- **Rédaction.** Écrire une lettre adressée au héros, en français naturel, faite pour la lecture à voix haute. Distinguer chaque narrateur et chaque lecteur. Donner au héros une réplique qui fait avancer l’action. Livrer une accroche courte, des passages identifiés par voix, les choix et une description visuelle exploitable.
- **Niveau.** Partir de la carte réellement choisie, de P0 « quelqu’un me lit l’histoire » à P3 « autonome ». En P0, le parent peut tout lire et inviter l’enfant à répéter un mot. Pour les autres profils, adapter la longueur des répliques, le vocabulaire et la part lue par l’enfant. « Trop dure » allège sa prochaine intervention, « parfaite » conserve l’effort, « trop facile » permet de l’augmenter progressivement. Garder l’intrigue intéressante même quand la réplique tient en trois mots.
- **Illustration.** Fixer l’apparence, l’objet fétiche et le style de la saison. Décrire ce que l’on doit reconnaître et ce qui peut varier avec la scène. Pour une correction ciblée, préciser le défaut et joindre les références utiles.
- **Relecture.** Pour chaque critère, demander une note et un indice observable, par exemple une réplique citée ou un détail visible dans l’image. Pour chaque défaut, exiger une cible de correction et une consigne exploitable. L’envie de lire est une appréciation éditoriale du modèle, à confronter à la lecture de la lettre en démo.

**Barème initial sur 100** : envie de lire la suite 30, respect du choix et continuité 25, cohérence du héros et du style 20, adéquation de la part enfant au niveau 15, lecture à plusieurs voix et accord texte-image 10. Pour le chapitre 1, évaluer l’ancrage dans la fiche et l’univers à la place du choix précédent. Le contenu inadapté à l’âge, une contradiction majeure avec le choix ou un héros méconnaissable bloquent l’acceptation automatique quel que soit le total.

## 4. Conserver les données utiles et rendre le résultat visible

Utilise un stockage local persistant simple, par exemple SQLite pour les données et le disque pour les images. Distingue la fiche de l’histoire, la génération en cours, les versions évaluées et la version retenue. Un rafraîchissement doit retrouver l’avancement et les images. Une erreur de fournisseur doit apparaître avec l’étape concernée et permettre une reprise en conservant les résultats déjà obtenus.

- Après le clic, afficher la confirmation et la progression réelle. Dans une vue gestionnaire minimale, montrer la lettre imprimable en A4, le portrait, l’illustration, le score, les corrections et la version retenue. Rendre les voix repérables même en impression noir et blanc. L’enfant lit la lettre sur papier.
- Conserver pour chaque appel le rôle, l’identifiant du modèle, la durée et le coût disponible auprès d’OpenRouter. Distinguer le coût communiqué par le fournisseur d’une estimation, documenter la conversion en euros et signaler toute valeur indisponible. Totaliser tous les appels, y compris les corrections, par version, par chapitre et par histoire. Compter la création du portrait une seule fois.
- Permettre au gestionnaire de saisir le choix communiqué par la famille et son avis de difficulté, puis de lancer la suite. Conserver un résumé court, les faits établis et les fils ouverts issus de la version retenue. Pour montrer les deux choix au jury, repartir deux fois du même chapitre terminé dans des copies de démonstration indépendantes.
- Garder le périmètre sur la génération, la validation et la lecture papier. Les comptes, paiements, relances et envois réels sont hors du prototype.

## 5. Vérifier et livrer la démo

1. **Parcours nominal.** Valider la fiche fictive de Nina depuis le navigateur. Vérifier l’apparition d’un chapitre, d’une illustration et de choix lisibles. Recharger la page, vérifier la persistance et inspecter l’aperçu A4.
2. **Boucle ciblée.** Avec des réponses de modèle simulées en test, provoquer une correction image seule puis une correction de réplique seule. Vérifier les appels effectués et la conservation des éléments acceptés. Couvrir aussi le seuil, la limite de trois versions, la sélection de la meilleure version et l’absence de double génération sur double soumission.
3. **Continuité réelle.** Avec OpenRouter et la fiche fictive, produire deux suites depuis la même lettre retenue. Comparer les premières scènes, la cohérence du héros et la part enfant après un avis « trop dure ». Montrer les images côte à côte. Conserver les sorties et les coûts constatés utilisables pendant la démo.
4. **Démonstration de quatre minutes.** Lancer une génération en direct, faire lire une réplique de Nina, montrer les deux branches et ouvrir l’historique d’une génération réellement effectuée. Si une version a été corrigée, montrer le défaut avant/après et son coût. Identifier clairement les générations sauvegardées et les simulations de test.
5. **Remise.** Exécuter les tests et le build du dépôt. Mettre à jour le README avec la commande de lancement, les variables sans leur valeur secrète, le graphe, les modèles, les bibliothèques, la provenance des polices et images, les licences ou conditions d’usage applicables et les limites observées. Dans le bilan final, distinguer ce qui a été vérifié en simulation, dans le navigateur et par de vrais appels OpenRouter.
