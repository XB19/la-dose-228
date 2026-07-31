# La Dose 228

Site vitrine du restaurant et espace de service, réunis dans une seule
application React servie sur une seule adresse.

| Adresse | Contenu |
|---|---|
| `/` | Site vitrine, public |
| `/service` | Espace serveuses et patron (connexion requise) |
| `/service/patron` | Tableau de bord, réservé au rôle `patron` |

Les commandes sont partagées en temps réel entre tous les appareils via
Supabase.

## Développement

```bash
npm install
npm run dev          # http://localhost:5173
```

Copie `.env.example` en `.env.local` et renseigne `VITE_SUPABASE_URL` et
`VITE_SUPABASE_ANON_KEY` (Settings → API du projet Supabase).
`.env.local` n'est jamais commité.

## Base de données

Le schéma cible est dans [`supabase/schema.sql`](supabase/schema.sql), à
exécuter dans l'éditeur SQL sur un projet neuf. Un projet existant applique
plutôt [`supabase/migration-01-securite.sql`](supabase/migration-01-securite.sql).

Les comptes se créent dans Authentication → Users (cocher *Auto Confirm
User*), puis leur profil dans `profiles` avec le rôle `serveuse` ou `patron`.

Aucune règle ne permet la suppression d'une facture : une facture encaissée
ne peut pas disparaître.

## Mise en ligne

L'hébergement est configuré pour Vercel ([`vercel.json`](../vercel.json)) et
pour Netlify ([`netlify.toml`](../netlify.toml)) — les deux fichiers sont à la
racine du dépôt, un seul sert selon l'hébergeur choisi.

1. Importer le dépôt GitHub dans l'hébergeur.
2. Déclarer les deux variables d'environnement `VITE_SUPABASE_URL` et
   `VITE_SUPABASE_ANON_KEY`. Sans elles, le build échoue volontairement.
3. Déployer. Chaque `git push` sur `main` redéploie ensuite tout seul.

La configuration renvoie `index.html` sur toute adresse inconnue : sans cela,
recharger la page sur `/service/home` renverrait une erreur 404.

## Installation sur téléphone

L'application est une PWA : elle s'installe depuis le navigateur, sans
magasin d'applications. HTTPS est obligatoire, donc l'installation ne
fonctionne qu'une fois le site en ligne.

- **Android / Chrome** — une bannière d'installation apparaît ; sinon menu ⋮ →
  *Ajouter à l'écran d'accueil*.
- **iPhone / Safari** — bouton Partager → *Sur l'écran d'accueil*.

L'app installée ouvre directement `/service`. La session reste ouverte : une
serveuse ne se connecte qu'une fois par appareil.

Les mises à jour sont automatiques (`registerType: 'autoUpdate'`) : après un
déploiement, l'app récupère la nouvelle version et l'applique au prochain
lancement. Aucune réinstallation.

## Limites connues

- L'impression du ticket passe par la fonction d'impression du navigateur.
  Une imprimante thermique Bluetooth demanderait l'API Web Bluetooth, absente
  sur iPhone.
- Une connexion Internet est nécessaire pour envoyer une commande : le cache
  hors-ligne ne couvre que l'interface.
- Les photos du projet plafonnent à 678 px de large, d'où des compositions de
  vignettes plutôt que des photos plein cadre.
