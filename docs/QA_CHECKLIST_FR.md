# Checklist QA DailyFit7 France

## Onboarding

- Sélectionner Français, English et, si activé, Japonais développeur.
- Vérifier le parcours : langue -> accueil onboarding -> sécurité -> RGPD -> consentement publicitaire -> connexion email -> configuration profil -> accueil.
- Confirmer qu'après la configuration du profil, le retour par geste ne ramène pas à la connexion email ou à l'onboarding.
- Vérifier qu'aucun écran utilisateur ne montre les mots : mock, placeholder, TODO, Camera Bonus ou future phase.

## Profil Et Revue

- Remplir la configuration profil étape par étape sans long formulaire.
- Tester les champs optionnels : âge, poids en kg, taille en cm.
- Vérifier les erreurs de validation : âge, poids, taille hors limites.
- Sur l'écran de revue, vérifier que la carte IMC est au-dessus des détails du profil.
- Terminer la configuration et vérifier que l'accueil devient la racine.
- Depuis l'onglet Profil, modifier le profil et vérifier que les données changent sans relancer l'onboarding.

## Accueil

- Vérifier l'ordre : Recommandé aujourd'hui, radar, légende compacte, catégories, bannière si autorisée.
- Vérifier que la carte recommandée affiche illustration, titre, 3 min et bouton Commencer.
- Terminer la séance recommandée puis vérifier que la recommandation change si possible.
- Vérifier la carte Pro : les utilisateurs gratuits voient un aperçu verrouillé et un bouton vers le Paywall.
- Vérifier qu'un utilisateur Pro voit le plan personnalisé sur 7 jours.

## Séances

- Ouvrir une catégorie puis une séance.
- Vérifier l'ordre du détail : titre, badges, bouton Commencer, illustration, exercices, sécurité, retour accueil.
- Vérifier que les images d'exercice s'affichent ou utilisent un fallback visuel.
- Démarrer une séance, vérifier exercice, repos, prochain mouvement et fin de séance.
- Vérifier que le score augmente selon la règle normale : débutant +5, intermédiaire +6.

## Audio

- Dans Réglages, activer/désactiver le guidage vocal.
- Dans le minuteur, activer/désactiver la voix et vérifier que la parole s'arrête immédiatement si désactivée.
- Dans Réglages, activer/désactiver la musique de fond.
- Tester la musique depuis Réglages avec le volume appareil audible.
- Pendant une séance, vérifier que la musique reste basse et que la voix reste compréhensible.
- Quitter ou terminer la séance et vérifier que la musique s'arrête.

## Pro, Paywall Et Hub

- Ouvrir le Paywall depuis Accueil, Pro Hub, Progrès et Réglages.
- Vérifier les prix : 6,99 EUR par semaine, 14,99 EUR par mois, 69,99 EUR par an.
- Vérifier qu'il n'y a pas d'essai gratuit et pas d'achat à vie.
- Faire un achat local et vérifier que le Pro Hub affiche les cartes déverrouillées.
- Depuis Pro Hub, ouvrir le plan 7 jours, Progrès, Réglages audio et Accueil.

## Plan 7 Jours

- En gratuit, vérifier que seuls 1 ou 2 jours sont visibles en aperçu verrouillé.
- En Pro, vérifier que 7 jours sont affichés.
- Vérifier que les catégories évitent les répétitions directes si possible.
- Vérifier que les profils assis reçoivent des séances assises ou avec chaise quand disponibles.
- Appuyer sur Commencer depuis un jour du plan et vérifier l'ouverture du détail de séance.

## Progrès, Badges Et Partage

- En gratuit, vérifier le radar de base et les aperçus verrouillés d'analyse et badges.
- En Pro, vérifier : catégorie la plus forte, catégorie à renforcer, séances terminées, série actuelle et résumé hebdomadaire.
- Vérifier que les barres hebdomadaires restent dans leur carte.
- Terminer des séances et vérifier le déverrouillage progressif des badges.
- Partager les progrès et confirmer que le texte ne contient pas âge, sexe, poids, taille, IMC ou données détaillées de santé.

## Caméra Et Confidentialité

- Vérifier qu'aucun bouton Camera Bonus / Bonus caméra / カメラボーナス n'apparaît.
- Vérifier qu'aucun écran ne demande l'autorisation caméra dans les parcours normaux.
- Vérifier que l'IMC apparaît seulement dans Profil et Revue du profil.
- Vérifier que les clés Supabase, RevenueCat et AdMob restent absentes du code et des écrans.

## Réglages

- Changer de langue et vérifier les libellés principaux.
- Vérifier le lien Mes fonctions Pro.
- Vérifier les préférences publicitaires.
- Vérifier la préparation suppression de compte sans suppression réelle.
- Vérifier les crédits audio si une piste activée existe.

## Vérifications Visuelles iPhone

- Aucun texte important ne doit être coupé sur petit écran.
- Les boutons doivent rester éloignés des bords et assez grands.
- Le Paywall ne doit pas avoir de prix qui déborde.
- Les graphiques radar et barres hebdomadaires ne doivent pas sortir des cartes.
- Les images doivent rester contenues dans leurs cartes arrondies.
- Les onglets du bas ne doivent pas couvrir le contenu final.
- La bannière publicitaire ne doit pas couvrir les cartes ni les onglets.
