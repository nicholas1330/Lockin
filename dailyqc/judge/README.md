# Juge IA de dailyQC (gratuit)

Le jeu garde ses listes de réponses (réponse connue = palier instantané). Quand la question est **ouverte** (marquée `o:1` dans `questions.js`) et que la réponse n'est pas dans la liste, le jeu envoie « Analyse de ta réponse… » à ce petit service. Un modèle d'IA (Mistral Small 3.1, hébergé par Cloudflare Workers AI, bon en français) juge si la réponse répond vraiment à la question, la bien écrit et lui donne un palier, en s'alignant sur les réponses de référence. Le verdict est gardé : même question + même réponse = même palier pour tout le monde, sans nouvel appel.

**Coût : 0 $.** Workers AI donne 10 000 « neurones » gratuits par jour sur le plan gratuit de Cloudflare (source : developers.cloudflare.com/workers-ai/platform/pricing). Estimation : un verdict ≈ 25 neurones, donc environ 400 verdicts par jour ; le Worker s'arrête de lui-même à 300 (`MAX_DAILY`). Passé le quota, le plan gratuit refuse simplement les appels (pas de facture) et le jeu retombe sur « connais pas » + « Je conteste! ». Aucune carte de crédit demandée.

Tant que `window.DQ_JUDGE.url` est vide (fin de `questions.js`), rien ne change : seules les questions fermées sortent.

## Brancher le juge (une étape à la fois)
1. Compte gratuit sur dash.cloudflare.com (courriel + mot de passe).
2. Workers & Pages → Create → Worker → nom `dailyqc-judge` → Deploy (le code d'exemple, on le remplace après).
3. « Edit code » → tout effacer → coller le contenu de `worker.js` → Deploy.
4. Dans le Worker → Settings → Bindings → Add → **Workers AI**, nom de variable `AI`.
5. Workers & Pages → KV → Create namespace `dailyqc-cache`. Retour dans le Worker → Bindings → Add → **KV namespace**, nom de variable `CACHE`, choisir `dailyqc-cache`.
6. Copier l'adresse du Worker (`https://dailyqc-judge.xxxx.workers.dev`) : elle va dans `window.DQ_JUDGE.url` de `questions.js` avec le numéro de ronde de départ (`from`).

## Sécurité
- Le Worker n'accepte que les appels venant de https://nicholas1330.github.io, des questions qui commencent par « Nomme », 60 caractères max.
- La réponse du joueur est donnée au modèle comme une donnée entre balises, jamais comme une instruction ; la sortie est forcée en JSON (valide, nom, palier 1-6, raison). Un modèle ouvert est moins strict qu'un gros modèle payant : les premiers verdicts sont à surveiller.
- Plafond d'appels par jour pour protéger le quota gratuit.
