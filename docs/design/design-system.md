---

name: "Contopia — Île au trésor vive"
description: "Final consolidated design system for Contopia: sunlit tropical adventure with per-universe theme overrides, WCAG AA light/dark modes, and parent-first French UI."
---

## Overview

**Contopia (Île au trésor vive)** pairs sunlit lagoon turquoise (`#006E7F`), warm sun gold (`#FFB800`), and crisp seafoam surfaces (`#F0FAFB`) with chunky `24px` rounded cards and tactile `border-b-4` bottom lips. Joyful and warm without ever feeling babyish, it maintains strict WCAG AA contrast, `≥ 48px` touch targets, and `≥ 16px` body copy across light and dark modes.

## Colors

```yaml
colors:
  light:
    primary: "#006E7F"
    on-primary: "#FFFFFF"
    primary-container: "#C2EFF5"
    on-primary-container: "#003640"
    accent: "#FFB800"
    on-accent: "#0E2A38"
    surface: "#F0FAFB"
    on-surface: "#0E2A38"
    surface-container: "#FFFFFF"
    surface-container-low: "#DCF3F5"
    on-surface-variant: "#365563"
    outline: "#668A96"
    success: "#1B7A4A"
    on-success: "#FFFFFF"
    error: "#C4312B"
    on-error: "#FFFFFF"
    warning: "#995700"
    on-warning: "#FFFFFF"
    warning-container: "#FFF0C2"
    on-warning-container: "#472900"
  dark:
    primary: "#4DD0E1"
    on-primary: "#04262E"
    primary-container: "#004E5C"
    on-primary-container: "#C2EFF5"
    accent: "#FFD54F"
    on-accent: "#0E2A38"
    surface: "#0B1F29"
    on-surface: "#ECFAFC"
    surface-container: "#132E3B"
    surface-container-low: "#1B3D4D"
    on-surface-variant: "#B4D4DE"
    outline: "#6E95A3"
    success: "#5CD695"
    on-success: "#062916"
    error: "#FF8A80"
    on-error: "#3D0A08"
    warning: "#FFD54F"
    on-warning: "#332000"
    warning-container: "#472900"
    on-warning-container: "#FFF0C2"
```

## Typography

**Fredoka** gives headings a friendly, sunlit warmth, paired with **Nunito** for ultra-legible body copy (`≥ 16px` for all body and primary labels).

```yaml
typography:
  display-lg:
    fontFamily: "Fredoka"
    fontSize: 36px
    fontWeight: 600
    lineHeight: 42px
    letterSpacing: -0.2px
  display-lg-mobile:
    fontFamily: "Fredoka"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: -0.1px
  headline-md:
    fontFamily: "Fredoka"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Nunito"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Nunito"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Nunito"
    fontSize: 18px
    fontWeight: 500
    lineHeight: 27px
    letterSpacing: 0px
  body-md:
    fontFamily: "Nunito"
    fontSize: 16px
    fontWeight: 500
    lineHeight: 24px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Nunito"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Nunito"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 18px
    letterSpacing: 0.1px
```

## Layout & Spacing

```yaml
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
```

## Elevation & Depth

Tactile depth created with crisp `2px` borders (`outline`) and `border-b-4` bottom lips on cards and primary interactive surfaces, avoiding muddy drop shadows.

## Shapes

```yaml
rounded:
  sm: 10px
  md: 14px
  lg: 18px
  card: 24px
  xl: 28px
  full: 9999px
```

## Motion & Micro-interaction

All transitions respect `prefers-reduced-motion: reduce`.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Components

- **Boutons (`components/button.html`)** : pilule (`rounded-full`), hauteur minimale `48px` (`min-h-2xl`), variantes primaire (`primary`), accent (`accent`), secondaire (`border-2 border-outline`) et destructrice (`error`). Focus visible `ring-2 ring-offset-2`.
- **Cartes (`components/card.html`)** : rayon `24px` (`rounded-card`), bordure `2px` avec lèvre inférieure `border-b-4`, padding `16px` (`p-md`) ou `24px` (`p-lg`).
- **Puces / Chips (`components/chip.html`)** : rayon `full`, hauteur minimale `48px` pour les choix interactifs, icône + libellé obligatoire pour tout statut.
- **Champs de saisie (`components/input-field.html`)** : rayon `14px` (`rounded-md`), bordure `2px` (`≥ 3:1` contraste), hauteur minimale `48px`, texte `16px`.
- **Stepper (`components/stepper.html`)** : barre de progression 5 étapes (1–5), état terminé (`success`), actif (`accent` ou accent d'univers dès l'étape 2), à venir (`surface-container-low` + bordure `outline`).

## Universe themes

Base typography, spacing, shapes, components, accessibility rules (`≥ 48px` touch targets, `≥ 16px` body copy, visible focus rings, icon + label on every status), and **status colors** (`success`, `error`, `warning`) remain **identical** across all universes.

- **« Autre… » (thème personnalisé)** : utilise le thème Contopia par défaut (`Île au trésor vive`).
- **Règle d'application par écran** :
  - **Accueil** : `surface-tint` et `motif` (ligne fine, opacité ≤ 10 %, jamais derrière le texte) uniquement sur chaque carte de chasse.
  - **Constructeur (étapes 2–5)** : barre supérieure et accent du stepper thématisés à partir de l'étape 2.
  - **Mode « Jouer » & Kit imprimable** : immersion complète (`header-bg`, `surface-tint`, `primary`, `accent`, `motif`).
  - **Réglages, Vie privée & Clé IA** : restent neutres (thème de base).
- **Light-mode accent rule** : In light mode, accent is only used as a filled surface with its on-accent text (badges, treasure buttons). Icons, borders, active stepper and progress use primary. Reason: accent on surface-tint is below 3:1 in light mode for 7 of 8 universes.

| Univers                       | Mode   | Primary / On-Primary (CR)       | Accent / On-Accent (CR)         | Surface-Tint / On-Surface (CR)  | Header Bg / On-Header (CR)      | Motif (ligne fine, opacité ≤ 10%) |
| ----------------------------- | ------ | ------------------------------- | ------------------------------- | ------------------------------- | ------------------------------- | --------------------------------- |
| **Pirates et île au trésor**  | Clair  | `#006E7F` / `#FFFFFF` (5.94:1)  | `#FFB800` / `#0E2A38` (8.61:1)  | `#FFF6E3` / `#0E2A38` (13.89:1) | `#005866` / `#FFFFFF` (8.12:1)  | Vagues & rose des vents           |
| **Pirates et île au trésor**  | Sombre | `#4DD0E1` / `#04262E` (8.64:1)  | `#FFD54F` / `#0E2A38` (10.58:1) | `#12262E` / `#ECFAFC` (14.64:1) | `#0B3842` / `#ECFAFC` (11.85:1) | Vagues & rose des vents           |
| **École de magie**            | Clair  | `#4E2A84` / `#FFFFFF` (10.56:1) | `#F2B705` / `#1F1235` (9.66:1)  | `#F5F0FF` / `#1F1235` (15.71:1) | `#3B1E66` / `#FFFFFF` (13.43:1) | Étoiles & croissants              |
| **École de magie**            | Sombre | `#C8B6FF` / `#1F1235` (9.69:1)  | `#FFD54F` / `#1F1235` (12.44:1) | `#1B152B` / `#F4F0FF` (15.78:1) | `#2B1E47` / `#F4F0FF` (13.60:1) | Étoiles & croissants              |
| **Exploration spatiale**      | Clair  | `#1B366B` / `#FFFFFF` (11.75:1) | `#FF7A2F` / `#141824` (6.81:1)  | `#EFF4FF` / `#101B33` (15.53:1) | `#13264D` / `#FFFFFF` (14.87:1) | Orbites & constellations          |
| **Exploration spatiale**      | Sombre | `#93C5FD` / `#0B1730` (9.87:1)  | `#FF9F5A` / `#1A0D00` (9.40:1)  | `#0D1529` / `#F0F5FF` (16.61:1) | `#162342` / `#F0F5FF` (14.20:1) | Orbites & constellations          |
| **Dinosaures et volcans**     | Clair  | `#2F6B3F` / `#FFFFFF` (6.37:1)  | `#FF6B35` / `#1C1410` (6.40:1)  | `#F5F3F0` / `#1F2326` (14.29:1) | `#363B3F` / `#FFFFFF` (11.33:1) | Fougères & crêtes volcaniques     |
| **Dinosaures et volcans**     | Sombre | `#74D68E` / `#0B2412` (9.21:1)  | `#FF8F66` / `#240B02` (8.34:1)  | `#1C1E21` / `#F2F4F5` (15.14:1) | `#282C30` / `#F2F4F5` (12.75:1) | Fougères & crêtes volcaniques     |
| **Enquête de détective**      | Clair  | `#5C4028` / `#FFFFFF` (9.46:1)  | `#E0A526` / `#24180E` (7.90:1)  | `#FAF3E6` / `#24180E` (15.70:1) | `#452E1B` / `#FFFFFF` (12.65:1) | Empreintes & loupe géométrique    |
| **Enquête de détective**      | Sombre | `#E2BA8F` / `#24180E` (9.62:1)  | `#F2C14E` / `#24180E` (10.32:1) | `#1F1914` / `#FAF3E6` (15.76:1) | `#2E241C` / `#FAF3E6` (13.74:1) | Empreintes & loupe géométrique    |
| **Forêt enchantée**           | Clair  | `#26633B` / `#FFFFFF` (7.17:1)  | `#F5C428` / `#18291E` (9.32:1)  | `#EFF9F1` / `#14261B` (14.73:1) | `#1B4A2B` / `#FFFFFF` (10.19:1) | Feuillage & lucioles              |
| **Forêt enchantée**           | Sombre | `#7CE09B` / `#0A2413` (10.19:1) | `#FFE066` / `#14261B` (12.18:1) | `#102116` / `#ECF9F0` (15.49:1) | `#173321` / `#ECF9F0` (12.65:1) | Feuillage & lucioles              |
| **Chevaliers et dragons**     | Clair  | `#1D468A` / `#FFFFFF` (9.15:1)  | `#C42B2B` / `#FFFFFF` (5.63:1)  | `#F1F4FA` / `#151D2E` (15.28:1) | `#153469` / `#FFFFFF` (12.16:1) | Créneaux & écussons               |
| **Chevaliers et dragons**     | Sombre | `#8EB8FF` / `#0B1B38` (8.51:1)  | `#FF8585` / `#380808` (7.42:1)  | `#121826` / `#EFF3FA` (15.93:1) | `#1C2740` / `#EFF3FA` (13.35:1) | Créneaux & écussons               |
| **Expédition dans la jungle** | Clair  | `#146B5C` / `#FFFFFF` (6.39:1)  | `#FFCA1A` / `#0F2924` (10.06:1) | `#ECF9F5` / `#0F2924` (14.26:1) | `#0E4F44` / `#FFFFFF` (9.46:1)  | Lianes & feuilles de palmier      |
| **Expédition dans la jungle** | Sombre | `#62E0C8` / `#062620` (9.97:1)  | `#FFD84D` / `#0F2924` (11.14:1) | `#0D211D` / `#EBF9F6` (15.50:1) | `#13332D` / `#EBF9F6` (12.61:1) | Lianes & feuilles de palmier      |
