[English](README.md) · [한국어](README.ko.md) · [简体中文](README.zh-CN.md) · **Français** · [Deutsch](README.de.md)

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/taste-skill-wordmark-dark.png" />
    <img src="assets/taste-skill-wordmark.png" alt="Taste Skill" width="340" />
  </picture>
</p>

<p align="center">
  <a href="https://tasteskill.dev" title="Visiter tasteskill.dev"><img src="https://img.shields.io/badge/website-tasteskill.dev-24292f?style=flat" alt="Visiter tasteskill.dev" /></a>
  &nbsp;
  <a href="https://tastecode.dev" title="Visiter tastecode.dev"><img src="https://img.shields.io/badge/new-TasteCode-ff6b00?style=flat" alt="Nouveau : TasteCode" /></a>
  &nbsp;
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-24292f?style=flat&amp;logo=github&amp;logoColor=white" alt="Licence MIT" /></a>
  &nbsp;
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/changelog-view-24292f?style=flat" alt="Journal des modifications" /></a>
</p>

<p align="center">
  <a href="https://tastecode.dev">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="assets/readme-tastecode-dark.webp" />
      <img src="assets/readme-tastecode.webp" alt="TasteCode est là. Taste Skill en application de bureau, avec un agent de design intégré. Gratuit et open source. À télécharger sur tastecode.dev" width="100%" />
    </picture>
  </a>
</p>

<h3 align="center">Sponsors</h3>

<table align="center">
  <tr>
    <td align="center" width="104">
      <a href="https://interfaces.dev/?utm_source=tasteskill&utm_medium=sponsorship">
        <img src="assets/sponsors/interfaces-dev-icon.webp" alt="Interfaces" width="52" height="52" />
      </a>
    </td>
    <td><sub><a href="https://interfaces.dev/?utm_source=tasteskill&utm_medium=sponsorship"><strong>interfaces.dev</strong></a> · Un magazine de design engineering par <a href="https://github.com/jakubkrehel"><strong>Jakub Krehel</strong></a></sub></td>
  </tr>
  <tr>
    <td align="center" width="104">
      <a href="https://reactbits.dev">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="assets/sponsors/reactbits-icon-dark.svg" />
          <img src="assets/sponsors/reactbits-icon-light.svg" alt="React Bits" width="52" height="52" />
        </picture>
      </a>
    </td>
    <td><sub><a href="https://reactbits.dev"><strong>React Bits</strong></a> · composants React animés pour des interfaces créatives</sub></td>
  </tr>
  <tr>
    <td align="center" width="104"><a href="https://img.ly/"><img src="assets/sponsors/imgly-logo.svg" alt="IMG.LY" width="52" height="52" /></a></td>
    <td><sub><a href="https://img.ly/"><strong>IMG.LY</strong></a> · CreativeEditor SDK</sub></td>
  </tr>
  <tr>
    <td align="center" width="104"><a href="https://www.sent.dm"><img src="assets/sponsors/sentdm.png" alt="Sent.dm" width="52" height="52" /></a></td>
    <td><sub><a href="https://www.sent.dm"><strong>Sent.dm</strong></a> · API de messagerie pour SMS, WhatsApp et RCS</sub></td>
  </tr>
</table>

<p align="center"><sub><a href="https://github.com/sponsors/Leonxlnx">Devenir sponsor</a></sub></p>

**Taste Skill 2.6** est une version expérimentale pour les sites web, les pages de destination, les fiches produit, les portfolios et les tableaux de bord. L’agent part du brief pour proposer une direction visuelle, la réalise avec les outils du projet et vérifie le résultat dans un navigateur. [Instructions pour l’agent](skills/taste-skill/SKILL.md)

**Essayez l’atelier d’impression et le calendrier de bureau.** Dans les [exemples de la version 2.6](examples/v2.6/README.md), alignez les deux couleurs de l’affiche ou tournez les disques pour choisir une date. Les quatre captures montrent des sites fonctionnels réalisés pendant les essais.

<table>
  <tr>
    <td width="50%"><img src="examples/v2.6/ink.jpg" alt="Atelier d’impression avec deux poissons et un curseur de réglage du décalage" /></td>
    <td width="50%"><img src="examples/v2.6/exit.jpg" alt="Portfolio de signalétique avec un panneau au-dessus de l’escalier de la bibliothèque" /></td>
  </tr>
  <tr>
    <td width="50%"><img src="examples/v2.6/rail.jpg" alt="Portemanteau en hêtre avec un crochet rabattable et une écharpe bleue" /></td>
    <td width="50%"><img src="examples/v2.6/audio.jpg" alt="Tableau de bord des écoutes commencées et terminées dans un musée" /></td>
  </tr>
</table>

<details>
<summary>Exemples des versions précédentes de la série 2</summary>

<table>
  <tr>
    <td width="50%"><img src="examples/v2/coffee-storefront.webp" alt="Page d'un café avec une devanture dessinée en guise de hero" /></td>
    <td width="50%"><img src="examples/v2/night-dates.webp" alt="Page d'une soirée techno dont les dates sont intégrées à une photographie d'archives" /></td>
  </tr>
  <tr>
    <td width="50%"><img src="examples/v2/coffee-roast.webp" alt="Section de la page du café montrant la torréfaction en quatre photographies" /></td>
    <td width="50%"><img src="examples/v2/coffee-questions.webp" alt="Questions de la page du café présentées comme des fiches bristol empilées" /></td>
  </tr>
</table>

Les photographies sont réelles, trouvées dans des archives ouvertes et créditées par la skill ([crédits](examples/v2/CREDITS.md)). Regardez le [film de lancement](https://github.com/Leonxlnx/taste-skill/releases/tag/v2.0.0).

</details>

## Essayer la version 2.6

Dans votre projet, lancez cette commande et choisissez votre agent. Elle installe le skill de design de la branche `v2.6` avec son guide de rédaction.

```bash
npx skills add https://github.com/Leonxlnx/taste-skill/tree/v2.6/skills/taste-skill
```

Pour installer uniquement [Taste Copywriting](skills/taste-copywriting/SKILL.md), remplacez la fin de l’URL par `/skills/taste-copywriting`.

Pour créer les deux archives ZIP compactes, utilisez Git et Node 22 ou une version ultérieure.

```bash
git clone --depth 1 --branch v2.6 --single-branch https://github.com/Leonxlnx/taste-skill.git taste-26
cd taste-26
node tools/pack.mjs
```

Décompressez `.taste-skill/design-taste-frontend-2.6.0.zip` et indiquez à votre agent où trouver le fichier `SKILL.md` extrait. Ce paquet suffit pour un nouveau projet. Pour poursuivre un projet commencé avec le kit 2.5, utilisez le dépôt complet et le [guide du kit](skills/taste-skill/references/kit.md).

Pour la rédaction seule, décompressez `.taste-skill/taste-copywriting-2.6.0.zip` et indiquez à votre agent le fichier `SKILL.md` extrait. [Taste Copywriting](skills/taste-copywriting/SKILL.md) fonctionne sans navigateur ni script. Le paquet de design contient déjà les mêmes conseils de rédaction.

## Installation

Les commandes d’installation habituelles concernent la version publiée. Pour tester la version 2.6, utilisez la branche `v2.6` comme indiqué ci-dessus.

```bash
npx skills add https://github.com/Leonxlnx/taste-skill --skill "design-taste-frontend"
```

Cette commande installe la skill avec la CLI [`npx skills`](https://github.com/vercel-labs/agent-skills).

Les scripts nécessitent **Node 22 ou plus récent** et **Chrome, Edge ou Chromium**. Définissez `CHROME_PATH` si besoin. Le navigateur exécute les scripts de la page et peut charger des ressources externes. Testez uniquement des projets locaux de confiance et gardez les captures confidentielles. [Sécurité](SECURITY.md)

<details>
<summary>Plugin Claude Code</summary>

Exécutez ces commandes dans Claude Code. La skill est placée sous l'espace de noms `taste-skill:`, elle n'entre donc pas en conflit avec vos autres skills.

```
/plugin marketplace add Leonxlnx/taste-skill
/plugin install taste-skill@taste-skill
```

`/plugin update` la met à jour par la suite. Sur claude.ai, ajoutez le dépôt comme marketplace dans **Customize > Plugins > Manage marketplaces** (`https://github.com/Leonxlnx/taste-skill`), puis installez taste-skill depuis celle-ci. Le zip du dépôt ne peut pas y être téléversé : claude.ai accepte au plus 30 Mo et 200 fichiers, et la skill pèse environ 40 Mo répartis sur plus de 2 000 fichiers.

</details>

<details>
<summary>Plugin Codex</summary>

```bash
codex plugin marketplace add Leonxlnx/taste-skill
codex plugin add taste-skill@taste-skill
```

Démarrez ensuite une nouvelle session Codex pour que la skill soit chargée.

</details>

<details>
<summary>Pi Agent</summary>

Installez la skill avec le gestionnaire de paquets de Pi :

```bash
pi install git:github.com/Leonxlnx/taste-skill
```

Démarrez une nouvelle session Pi ou lancez `/reload` dans une session ouverte. Utilisez `/skill:design-taste-frontend` pour appeler la skill explicitement.

Pour la version expérimentale, exécutez directement `scripts/look.mjs`. Le hook Stop de Claude Code concerne le kit complet.

</details>

<details>
<summary>Depuis un clone, en lien plutôt qu'en copie</summary>

`./install.sh` crée un lien symbolique de la skill vers Claude Code (`--codex` pour Codex, `--all-agents` pour les deux), de sorte qu'un `git pull` la met à jour sur place. Sous Windows (Git Bash), il crée un vrai lien, ou une jonction de répertoire lorsque les liens symboliques ne sont pas autorisés, et il signale un ancien dossier copié au lieu de l'ignorer en silence.

</details>

Vous avez déjà la skill ? Relancez la commande d'installation ; le nom d'installation n'a pas changé. Vous cherchez l'une des anciennes skills ? Voir [Skills déplacées](#skills-déplacées).

## Fonctionnement de la version 2.6

Décrivez ce que la personne doit pouvoir faire. Pour un studio de musique, la gestion des réservations relève de `dashboard` et la présentation des salles à louer de `place`. Les autres types sont `product`, `software`, `portfolio` et `site`. Exécutez les commandes utiles depuis le projet en remplaçant `<skill>` par le chemin du dossier de la skill.

```bash
node "<skill>/scripts/look.mjs" --assets images
node "<skill>/scripts/direct.mjs" dashboard "Studio room bookings and schedule conflicts" --media data
node "<skill>/scripts/look.mjs" index.html --kind dashboard
```

`direct.mjs` propose une idée pour la première vue. Résumez les faits en anglais ou en allemand et omettez les informations privées. Ajoutez `--media work` pour des œuvres fournies ou `--media data` pour un jeu de données. Utilisez `--variant 1` pour explorer une autre piste. L’option `--seed 17` permet de reproduire la proposition dans un autre dossier. Pour plusieurs projets dans un même dossier parent, utilisez `--series 1`, puis `--series 2` et ainsi de suite.

Pour étudier le cadrage de la première image, indiquez les bords gauche, haut, droit et bas du sujet en pourcentage avec `--cover 1:15,10,75,90`. L’option `--full` produit une vue d’ensemble dans `page.jpg`. Utilisez `--edges` pour vérifier la mise en page autour des points de rupture CSS et `--against chemin/vers/report.json` pour comparer deux compositions.

Avant de composer la page, ouvrez `sources.jpg` dans `.taste-skill/look/`. Après la réalisation, consultez `story.jpg`, `desktop.jpg`, `phone.jpg` et `report.json` au même endroit. `--quick` vérifie les vues ordinateur et téléphone. `--strip` ajoute des étapes du défilement. Sur un prototype HTML hors ligne sans opération réelle, utilisez `--task steps.json` pour chaque parcours, jusqu’à trois par lancement. Ajoutez `--motion task` pour enregistrer un seul parcours sans `reopen` au format WebP. [Exemple de parcours](README.md#try-a-local-interaction) · [Résultats des essais](tests/field/pilot.md)

## Outils facultatifs du kit complet

Ces outils font partie de l’ancien processus. Le paquet compact utilise `direct.mjs` et `look.mjs`.

[Comment fonctionne la version 2.5](skills/taste-skill/references/kit.md) · [Changelog](CHANGELOG.md)

| Outil | Ce qu'il fait |
| --- | --- |
| `scripts/start.mjs` | Tire une palette et un couple de polices Google Fonts pour le type de page, et affiche les liens `<head>` et les tokens `:root`. |
| `assets/layout/deal.mjs` | Tire l'une des onze mises en page de hero testées ; `assets/layout/check.mjs` la vérifie avec des tests de résistance sur de longs titres. |
| `scripts/photos.mjs` | Tire des photographies validées selon le métier, impose le poids des images et écrit l'unique ligne de crédits du pied de page. |
| `scripts/icons.mjs` | Résout de vraies icônes de marque et d'interface en fichiers SVG locaux. |
| `scripts/effects.mjs`, `scripts/moments.mjs` | Tirent des fonds shader pour les pages tech, gaming et logiciel, et les temps forts pour tous les types de pages. |
| `scripts/gate.mjs`, `scripts/copy-lint.mjs` | La porte de finition (aussi un hook Stop) et le linter de texte qu'elle exécute. |
| `scripts/consistency.mjs` | Le vérificateur : affiche la page dans Chrome headless en HTTP à `1440`, `1024`, `820`, `768` et `390` et indique PASS, WARN ou FAIL pour chaque règle. |
| `scripts/perf.mjs`, `scripts/shoot.mjs` | Poids et vitesse de la page, et captures d'écran de la page entière et de chaque section. |

Premier lancement, depuis le dossier du projet (un tirage arme aussi la porte de finition à cet endroit) : `node scripts/start.mjs deal --page software` (types : `software`, `gaming`, `tech`, `product`, `service`, `place`). Vérifiez une page construite avec `node scripts/consistency.mjs <url or file> --page <kind>`.

## Skills déplacées

Ce dépôt contient une seule skill, `design-taste-frontend`. Les autres ont déménagé dans des dépôts à part et ont gardé leur nom d'installation :

| Nom d'installation | Où elle se trouve maintenant |
| --- | --- |
| `high-end-visual-design`, `minimalist-ui`, `industrial-brutalist-ui`, `gpt-taste`, `stitch-design-taste`, `design-taste-frontend-v1`, `design-taste-frontend-v2-experimental` | **[Leonxlnx/taste-skill-classics](https://github.com/Leonxlnx/taste-skill-classics)** |
| `imagegen-frontend-web`, `imagegen-frontend-mobile`, `brandkit`, `image-to-code` | **[Leonxlnx/imagegen-skills](https://github.com/Leonxlnx/imagegen-skills)** |
| `redesign-existing-projects` | Intégrée à `design-taste-frontend`, qui audite une page existante dans un vrai navigateur avant de rien modifier |
| `full-output-enforcement` | Supprimée. Pour le même problème, voir **[Leonxlnx/unlazy](https://github.com/Leonxlnx/unlazy)** |

Installez une skill déplacée depuis son nouveau dépôt, sous le même nom :

```bash
npx skills add https://github.com/Leonxlnx/taste-skill-classics --skill "high-end-visual-design"
```

## Questions fréquentes

**De quoi la skill a-t-elle besoin ?**
Les scripts nécessitent **Node 22 ou plus récent** et **Chrome, Edge ou Chromium**. Définissez `CHROME_PATH` si besoin. Le navigateur exécute les scripts de la page et peut charger des ressources externes. Testez uniquement des projets locaux de confiance et gardez les captures confidentielles. [Sécurité](SECURITY.md)

**D'où viennent les images, et puis-je les utiliser ?**
Privilégiez les images du client ou des ressources dont la licence convient à l’usage prévu. Identifiez les images provisoires. Le kit complet propose un [guide photo](skills/taste-skill/references/photos.md) et des outils de gestion des crédits.

**Est-ce que ça fonctionne avec React, Vue, Svelte, du HTML simple ?**
Oui. Conservez les outils du projet et vérifiez l’adresse de développement locale ou un export statique. Un projet vide peut démarrer en HTML, CSS et JavaScript.

**Quand une page reçoit-elle des shaders ou des effets de défilement ?**
Quand le mouvement permet de comprendre une transformation du sujet. Vérifiez les vues au repos et le rendu avec les animations réduites. Dans un tableau de bord, la priorité va généralement au retour immédiat après une action.

## Soutenir le projet

Si Taste Skill vous est utile, pensez à le sponsoriser :

[Sponsoriser sur GitHub](https://github.com/sponsors/Leonxlnx)

### Soutiens open source

<table align="center">
  <tr>
    <td align="center" width="104"><a href="https://www.kimi.com"><img src="assets/sponsors/kimi-icon.png" alt="Kimi" width="52" height="52" /></a></td>
    <td><a href="https://www.kimi.com"><picture><source media="(prefers-color-scheme: dark)" srcset="https://kimi-file.moonshot.cn/prod-chat-kimi/kfs/4/1/2026-06-05/1d8h69mt3v89kkekg24gg" /><img alt="Kimi Open Source Friends" src="https://kimi-file.moonshot.cn/prod-chat-kimi/kfs/4/1/2026-06-05/1d8h69fudcmosb3pipls0" height="42" /></picture></a><br /><sub><a href="https://platform.kimi.ai?track_id=track-20f0d64bcaba419bb425a3e8c306f65d&aff=taste-skill"><strong>Obtenir une clé d'API Kimi</strong></a> : les utilisateurs de taste-skill reçoivent 10 % de crédits d'API supplémentaires sur leur premier achat.</sub></td>
  </tr>
  <tr>
    <td align="center" width="104"><a href="https://vercel.com/open-source-program"><img src="assets/sponsors/vercel-logo.svg" alt="Vercel" width="52" height="52" /></a></td>
    <td><a href="https://vercel.com/open-source-program"><img src="assets/vercel-oss-program-badge.svg" alt="Vercel Open Source Program" height="28" /></a></td>
  </tr>
</table>

### Sponsors de la communauté

<p>
<a href="https://github.com/dnakov"><img src="https://github.com/dnakov.png" width="40" height="40" style="border-radius:50%" alt="dnakov" title="dnakov" /></a>
<a href="https://github.com/AkramReshad"><img src="https://github.com/AkramReshad.png" width="40" height="40" style="border-radius:50%" alt="AkramReshad" title="AkramReshad" /></a>
<a href="https://github.com/ajmalaksar25"><img src="https://github.com/ajmalaksar25.png" width="40" height="40" style="border-radius:50%" alt="ajmalaksar25" title="ajmalaksar25" /></a>
<a href="https://github.com/krikkkk"><img src="https://github.com/krikkkk.png" width="40" height="40" style="border-radius:50%" alt="krikkkk" title="krikkkk" /></a>
<a href="https://github.com/navanchauhan"><img src="https://github.com/navanchauhan.png" width="40" height="40" style="border-radius:50%" alt="navanchauhan" title="navanchauhan" /></a>
<a href="https://github.com/robinebers"><img src="https://github.com/robinebers.png" width="40" height="40" style="border-radius:50%" alt="robinebers" title="robinebers" /></a>
<a href="https://github.com/JKc66"><img src="https://github.com/JKc66.png" width="40" height="40" style="border-radius:50%" alt="JKc66" title="JKc66" /></a>
<a href="https://github.com/u2393696078-rgb"><img src="https://github.com/u2393696078-rgb.png" width="40" height="40" style="border-radius:50%" alt="u2393696078-rgb" title="u2393696078-rgb" /></a>
<a href="https://github.com/a-human-created-this"><img src="https://github.com/a-human-created-this.png" width="40" height="40" style="border-radius:50%" alt="a-human-created-this" title="a-human-created-this" /></a>
<a href="https://github.com/AtharvaJaiswal005"><img src="https://github.com/AtharvaJaiswal005.png" width="40" height="40" style="border-radius:50%" alt="AtharvaJaiswal005" title="AtharvaJaiswal005" /></a>
<a href="https://github.com/ghughes7"><img src="https://github.com/ghughes7.png" width="40" height="40" style="border-radius:50%" alt="ghughes7" title="ghughes7" /></a>
<a href="https://github.com/mccun934"><img src="https://github.com/mccun934.png" width="40" height="40" style="border-radius:50%" alt="mccun934" title="mccun934" /></a>
<a href="https://github.com/techmedic5"><img src="https://github.com/techmedic5.png" width="40" height="40" style="border-radius:50%" alt="techmedic5" title="techmedic5" /></a>
<a href="https://github.com/bytewerk-dev"><img src="https://github.com/bytewerk-dev.png" width="40" height="40" style="border-radius:50%" alt="bytewerk-dev" title="bytewerk-dev" /></a>
<a href="https://github.com/LuisGot"><img src="https://github.com/LuisGot.png" width="40" height="40" style="border-radius:50%" alt="LuisGot" title="LuisGot" /></a>
<a href="https://github.com/oskar-collab"><img src="https://github.com/oskar-collab.png" width="40" height="40" style="border-radius:50%" alt="oskar-collab" title="oskar-collab" /></a>
<a href="https://github.com/denvit"><img src="https://github.com/denvit.png" width="40" height="40" style="border-radius:50%" alt="denvit" title="denvit" /></a>
<a href="https://github.com/onedollarstock"><img src="https://github.com/onedollarstock.png" width="40" height="40" style="border-radius:50%" alt="onedollarstock" title="onedollarstock" /></a>
<a href="https://github.com/KANA-33"><img src="https://github.com/KANA-33.png" width="40" height="40" style="border-radius:50%" alt="KANA-33" title="KANA-33" /></a>
<a href="https://github.com/emilkowalski"><img src="https://github.com/emilkowalski.png" width="40" height="40" style="border-radius:50%" alt="emilkowalski" title="emilkowalski" /></a>
<a href="https://github.com/AnthonyLiuVa"><img src="https://github.com/AnthonyLiuVa.png" width="40" height="40" style="border-radius:50%" alt="AnthonyLiuVa" title="AnthonyLiuVa" /></a>
<a href="https://github.com/Wolfy18"><img src="https://github.com/Wolfy18.png" width="40" height="40" style="border-radius:50%" alt="Wolfy18" title="Wolfy18" /></a>
<a href="https://github.com/Gigslol"><img src="https://github.com/Gigslol.png" width="40" height="40" style="border-radius:50%" alt="Gigslol" title="Gigslol" /></a>
</p>

<p align="center">
 <a href="https://www.star-history.com/leonxlnx/taste-skill">
  <picture>
   <source media="(prefers-color-scheme: dark)" srcset="https://api.star-history.com/badge?repo=Leonxlnx/taste-skill&theme=dark" />
   <source media="(prefers-color-scheme: light)" srcset="https://api.star-history.com/badge?repo=Leonxlnx/taste-skill" />
   <img alt="Star History Rank" src="https://api.star-history.com/badge?repo=Leonxlnx/taste-skill" />
  </picture>
 </a>
</p>

<sub>Retours : ouvrez une issue ou une pull request, écrivez en message privé à [@lexnlin](https://x.com/lexnlin) ou [@blueemi99](https://x.com/blueemi99), ou envoyez un e-mail à [hello@tasteskill.dev](mailto:hello@tasteskill.dev).</sub>

<sub>Taste Skill n'a aucun token, coin ou projet crypto officiel. Tout token utilisant mon nom, mon image ou mon projet n'a aucun lien avec moi et n'est pas approuvé par moi.</sub>

## Licence

[Licence MIT](LICENSE) · Copyright (c) 2026 Leonxlnx
