# Salle

Application web de suivi de sport pour 2 personnes. Elle s'installe sur l'écran d'accueil du téléphone.

- Programme de la semaine : musculation, cardio, séance maison au poids du corps, étirements.
- Les exercices changent à chaque bloc (4 semaines par défaut). Vous pouvez remplacer un exercice.
- Suivi des charges, conseil de progression, minuteur de repos, courbes.
- Images de chaque exercice, lien YouTube, vidéo personnelle possible.
- Fonctionne sans réseau. Synchronisation optionnelle entre téléphones avec Supabase.

## Lancer en local

```bash
npm install
npm run dev
```

Tests : `npm test`. Build : `npm run build`.

## Synchronisation (Supabase, offre gratuite)

1. Créez un projet sur https://supabase.com.
2. Ouvrez « SQL Editor ». Exécutez le contenu de `supabase/schema.sql`.
3. Ouvrez « Project Settings > API ». Copiez « Project URL » et la clé « anon public ».
4. Copiez `.env.example` vers `.env`. Collez les 2 valeurs.
5. Dans l'application, ouvrez « Réglages > Synchronisation ». Créez 1 compte. Utilisez ce compte sur les 2 téléphones.

Conseil : dans Supabase, « Authentication > Sign In / Providers > Email », désactivez « Confirm email » pour une connexion immédiate.

La clé « anon » est publique par conception. La règle de sécurité du script SQL protège les données : chaque compte lit seulement ses lignes.

## Mise en ligne (GitHub Pages)

1. Dans le dépôt GitHub : « Settings > Pages > Source : GitHub Actions ».
2. Dans « Settings > Secrets and variables > Actions > Variables », ajoutez `VITE_SUPABASE_URL` et `VITE_SUPABASE_ANON_KEY`.
3. Poussez sur `main`. Le workflow `.github/workflows/deploy.yml` publie le site.

Note : GitHub Pages demande un dépôt public avec un compte gratuit. Vercel ou Netlify acceptent un dépôt privé.

## Structure

- `src/data/exercises.ts` : catalogue des exercices (noms et conseils en français).
- `src/lib/plan.ts` : générateur de programme.
- `src/lib/store.ts` : données locales. `src/lib/sync.ts` : synchronisation.
- `public/ex/` : images de [free-exercise-db](https://github.com/yuhonas/free-exercise-db) (domaine public). `npm run images` les télécharge.
