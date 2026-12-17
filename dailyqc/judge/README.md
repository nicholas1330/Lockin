# Juge IA de dailyQC

Le jeu garde ses listes de réponses (réponse connue = palier instantané, gratuit). Quand la question est **ouverte** (marquée `o:1` dans `questions.js`) et que la réponse n'est pas dans la liste, le jeu envoie « Analyse de ta réponse… » à ce petit service. Claude juge si la réponse répond vraiment à la question, la bien écrit, et lui donne un palier (en s'alignant sur les réponses de référence de la liste). Le verdict est mis en cache : même question + même réponse = même palier pour tout le monde.

Tant que `window.DQ_JUDGE.url` est vide (fin de `questions.js`), rien ne change : seules les questions fermées sortent.

## Brancher le juge (à faire par Nic, une étape à la fois)
1. **Clé Anthropic** : console.anthropic.com → API Keys → Create key. Ajouter quelques dollars de crédit (le modèle `claude-haiku-5-5` coûte très peu par réponse ; le plafond `MAX_DAILY` limite les appels non mis en cache à 400 par jour).
2. **Compte Cloudflare gratuit** : dash.cloudflare.com → Workers & Pages → Create → Worker → nom `dailyqc-judge`. Coller le contenu de `worker.js`, Deploy.
3. Dans le Worker → Settings → **Variables and Secrets** : ajouter le secret `ANTHROPIC_API_KEY` (la clé de l'étape 1) et la variable `MAX_DAILY` = `400`.
4. Dans Workers & Pages → KV → Create namespace `dailyqc-cache`, puis dans le Worker → Settings → Bindings → KV namespace, nom de variable `CACHE`.
5. Copier l'adresse du Worker (`https://dailyqc-judge.xxxx.workers.dev`) et me la donner : je la mets dans `questions.js` (`window.DQ_JUDGE={url:"…",from:<numéro de ronde>}`) et je pousse.

## Sécurité
- Le Worker n'accepte que les appels venant de https://nicholas1330.github.io, des questions qui commencent par « Nomme », 60 caractères max.
- La réponse du joueur est donnée à Claude comme une donnée entre balises, jamais comme une instruction ; la sortie est forcée dans un format fixe (valide, nom, palier 1-6, raison).
- Plafond d'appels par jour (global et par adresse IP), pour que la facture reste petite.
