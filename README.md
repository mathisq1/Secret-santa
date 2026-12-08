# Secret Santa 🎅

Tirage au sort de Secret Santa (perso), hébergé sur Vercel : https://mathis-secret-santa.vercel.app — sans base de données.

- `/admin` : mode administrateur. Saisir les participants (et des exclusions éventuelles), lancer le tirage animé en musique, puis envoyer à chacun son lien secret (message à copier ou QR code).
- `/r#…` : page personnelle. Le participant ouvre son cadeau et découvre la personne à qui il offre un cadeau.
- `/` : accueil pour ceux qui arrivent sans lien.

La paire de chaque participant voyage dans la partie `#…` de son lien (jamais envoyée au serveur), brouillée.
Le tirage est enregistré dans le navigateur de l'administrateur (localStorage).
