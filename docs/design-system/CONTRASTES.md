# Rapport de contraste des jetons

> Fichier généré par `npm run tokens` (app/scripts/build-tokens.mjs). Ne pas éditer à la main.

Seuils WCAG 2.2 : 4,5:1 pour le texte courant, 3:1 pour le texte large et les éléments graphiques (1.4.11), 7:1 visé pour le texte principal (AAA). Les fonds semi-transparents sont composés sur `surface-1` avant le calcul.

**Résultat : 156 paires conformes sur 156.**

## Identité « olb », thème sombre

| Usage | Premier plan | Fond | Ratio | Seuil | Niveau |
|---|---|---|---:|---:|---|
| Texte principal sur le fond | `text-primary` #F4F2F0 | `bg-canvas` #0E0C0B | 17.48 | 7 | AAA |
| Texte principal sur un panneau | `text-primary` #F4F2F0 | `surface-1` #151210 | 16.70 | 7 | AAA |
| Texte principal sur une surface élevée | `text-primary` #F4F2F0 | `surface-3` #221F1D | 14.67 | 7 | AAA |
| Texte secondaire | `text-secondary` #B9B2AD | `surface-1` #151210 | 8.91 | 4.5 | AAA |
| Texte secondaire sur surface élevée | `text-secondary` #B9B2AD | `surface-3` #221F1D | 7.83 | 4.5 | AAA |
| Légendes, en-têtes de colonnes | `text-tertiary` #958D88 | `surface-1` #151210 | 5.72 | 4.5 | AA |
| Légendes sur surface 2 | `text-tertiary` #958D88 | `surface-2` #1A1715 | 5.47 | 4.5 | AA |
| Liens | `text-link` #FFCF3D | `surface-1` #151210 | 12.65 | 4.5 | AAA |
| Libellé de bouton principal | `on-accent` #521222 | `accent` #E8AD00 | 7.09 | 4.5 | AAA |
| Bouton principal survolé | `on-accent` #521222 | `accent-hover` #F5BC12 | 8.23 | 4.5 | AAA |
| Texte d'accent | `accent-text` #FFCF3D | `surface-1` #151210 | 12.65 | 4.5 | AAA |
| Accent comme élément graphique | `accent` #E8AD00 | `surface-1` #151210 | 9.24 | 3 | AAA |
| Texte sur bandeau de marque | `on-brand` #FFFFFF | `brand` #6A192D | 11.73 | 4.5 | AAA |
| Texte de marque | `brand-text` #D98097 | `surface-1` #151210 | 6.65 | 4.5 | AA |
| Statut succès (texte) | `success` #3DD68C | `surface-1` #151210 | 9.94 | 4.5 | AAA |
| Statut danger (texte) | `danger` #FF6369 | `surface-1` #151210 | 6.43 | 4.5 | AA |
| Statut alerte (texte) | `warning` #FF9F45 | `surface-1` #151210 | 9.15 | 4.5 | AAA |
| Statut information (texte) | `info` #70B8FF | `surface-1` #151210 | 8.87 | 4.5 | AAA |
| Badge succès | `success` #3DD68C | `success-subtle` rgba(61, 214, 140, 0.13) | 7.94 | 4.5 | AAA |
| Badge danger | `danger` #FF6369 | `danger-subtle` rgba(255, 99, 105, 0.13) | 5.43 | 4.5 | AA |
| Badge alerte | `warning` #FF9F45 | `warning-subtle` rgba(255, 159, 69, 0.14) | 7.12 | 4.5 | AAA |
| Badge information | `info` #70B8FF | `info-subtle` rgba(112, 184, 255, 0.13) | 7.09 | 4.5 | AAA |
| Badge d'accent | `accent-text` #FFCF3D | `accent-subtle` rgba(232, 173, 0, 0.14) | 9.82 | 4.5 | AAA |
| Ligne sélectionnée | `text-primary` #F4F2F0 | `selection` rgba(158, 53, 80, 0.30) | 13.39 | 7 | AAA |
| Anneau de focus | `focus-ring` #FFCF3D | `surface-1` #151210 | 12.65 | 3 | AAA |
| Bordure de champ (élément d'interface) | `border-strong` #736C67 | `surface-1` #151210 | 3.61 | 3 | AA large |
| Couleur d'équipe « nous » (graphique) | `team-us` #E8AD00 | `surface-1` #151210 | 9.24 | 3 | AAA |
| Couleur d'équipe adverse (graphique) | `team-them` #5AA9E6 | `surface-1` #151210 | 7.33 | 3 | AAA |
| Numéro sur marqueur, équipe suivie | `on-team-us` #151210 | `team-us` #E8AD00 | 9.24 | 4.5 | AAA |
| Numéro sur marqueur, adversaire | `on-team-them` #151210 | `team-them` #5AA9E6 | 7.33 | 4.5 | AAA |
| Tir réussi sur le terrain 2D | `shot-made` #3DD68C | `court-floor` #1C1714 | 9.47 | 3 | AAA |
| Tir manqué sur le terrain 2D | `shot-missed` #FF6369 | `court-floor` #1C1714 | 6.13 | 3 | AA |
| Lignes du terrain 2D | `court-line` rgba(244, 242, 240, 0.55) | `court-floor` #1C1714 | 5.56 | 3 | AA |
| Texte sur le pourtour vidéo | `text-on-video` #F4F2F0 | `bg-video` #0A0A0A | 17.73 | 7 | AAA |
| Numéro sur marqueur vidéo, équipe suivie | `video-ink` #151210 | `video-team-us` #E8AD00 | 9.24 | 4.5 | AAA |
| Numéro sur marqueur vidéo, adversaire | `video-ink` #151210 | `video-team-them` #5AA9E6 | 7.33 | 4.5 | AAA |
| Numéro sur marqueur vidéo, arbitre | `video-ink` #151210 | `video-ref` #D6D1CD | 12.31 | 4.5 | AAA |
| Marqueur équipe suivie sur la vidéo | `video-team-us` #E8AD00 | `bg-video` #0A0A0A | 9.81 | 3 | AAA |
| Marqueur adversaire sur la vidéo | `video-team-them` #5AA9E6 | `bg-video` #0A0A0A | 7.78 | 3 | AAA |

## Identité « olb », thème clair

| Usage | Premier plan | Fond | Ratio | Seuil | Niveau |
|---|---|---|---:|---:|---|
| Texte principal sur le fond | `text-primary` #151210 | `bg-canvas` #F4F2F0 | 16.70 | 7 | AAA |
| Texte principal sur un panneau | `text-primary` #151210 | `surface-1` #FFFFFF | 18.65 | 7 | AAA |
| Texte principal sur une surface élevée | `text-primary` #151210 | `surface-3` #E9E6E3 | 15.00 | 7 | AAA |
| Texte secondaire | `text-secondary` #57514D | `surface-1` #FFFFFF | 7.81 | 4.5 | AAA |
| Texte secondaire sur surface élevée | `text-secondary` #57514D | `surface-3` #E9E6E3 | 6.28 | 4.5 | AA |
| Légendes, en-têtes de colonnes | `text-tertiary` #736C67 | `surface-1` #FFFFFF | 5.16 | 4.5 | AA |
| Légendes sur surface 2 | `text-tertiary` #736C67 | `surface-2` #FAF9F8 | 4.91 | 4.5 | AA |
| Liens | `text-link` #6A192D | `surface-1` #FFFFFF | 11.73 | 4.5 | AAA |
| Libellé de bouton principal | `on-accent` #FFFFFF | `accent` #6A192D | 11.73 | 4.5 | AAA |
| Bouton principal survolé | `on-accent` #FFFFFF | `accent-hover` #83243C | 9.20 | 4.5 | AAA |
| Texte d'accent | `accent-text` #6A192D | `surface-1` #FFFFFF | 11.73 | 4.5 | AAA |
| Accent comme élément graphique | `accent` #6A192D | `surface-1` #FFFFFF | 11.73 | 3 | AAA |
| Texte sur bandeau de marque | `on-brand` #521222 | `brand` #E8AD00 | 7.09 | 4.5 | AAA |
| Texte de marque | `brand-text` #735400 | `surface-1` #FFFFFF | 7.01 | 4.5 | AAA |
| Statut succès (texte) | `success` #18794E | `surface-1` #FFFFFF | 5.41 | 4.5 | AA |
| Statut danger (texte) | `danger` #CE2C31 | `surface-1` #FFFFFF | 5.21 | 4.5 | AA |
| Statut alerte (texte) | `warning` #B54708 | `surface-1` #FFFFFF | 5.43 | 4.5 | AA |
| Statut information (texte) | `info` #0D6EC2 | `surface-1` #FFFFFF | 5.22 | 4.5 | AA |
| Badge succès | `success` #18794E | `success-subtle` rgba(24, 121, 78, 0.10) | 4.73 | 4.5 | AA |
| Badge danger | `danger` #CE2C31 | `danger-subtle` rgba(206, 44, 49, 0.09) | 4.54 | 4.5 | AA |
| Badge alerte | `warning` #B54708 | `warning-subtle` rgba(181, 71, 8, 0.10) | 4.72 | 4.5 | AA |
| Badge information | `info` #0D6EC2 | `info-subtle` rgba(13, 110, 194, 0.09) | 4.61 | 4.5 | AA |
| Badge d'accent | `accent-text` #6A192D | `accent-subtle` rgba(106, 25, 45, 0.08) | 10.15 | 4.5 | AAA |
| Ligne sélectionnée | `text-primary` #151210 | `selection` rgba(106, 25, 45, 0.10) | 15.49 | 7 | AAA |
| Anneau de focus | `focus-ring` #9E3550 | `surface-1` #FFFFFF | 6.82 | 3 | AA |
| Bordure de champ (élément d'interface) | `border-strong` #958D88 | `surface-1` #FFFFFF | 3.26 | 3 | AA large |
| Couleur d'équipe « nous » (graphique) | `team-us` #6A192D | `surface-1` #FFFFFF | 11.73 | 3 | AAA |
| Couleur d'équipe adverse (graphique) | `team-them` #1F6FB2 | `surface-1` #FFFFFF | 5.28 | 3 | AA |
| Numéro sur marqueur, équipe suivie | `on-team-us` #FFFFFF | `team-us` #6A192D | 11.73 | 4.5 | AAA |
| Numéro sur marqueur, adversaire | `on-team-them` #FFFFFF | `team-them` #1F6FB2 | 5.28 | 4.5 | AA |
| Tir réussi sur le terrain 2D | `shot-made` #18794E | `court-floor` #F3E7D3 | 4.42 | 3 | AA large |
| Tir manqué sur le terrain 2D | `shot-missed` #CE2C31 | `court-floor` #F3E7D3 | 4.26 | 3 | AA large |
| Lignes du terrain 2D | `court-line` rgba(21, 18, 16, 0.55) | `court-floor` #F3E7D3 | 3.90 | 3 | AA large |
| Texte sur le pourtour vidéo | `text-on-video` #F4F2F0 | `bg-video` #0A0A0A | 17.73 | 7 | AAA |
| Numéro sur marqueur vidéo, équipe suivie | `video-ink` #151210 | `video-team-us` #E8AD00 | 9.24 | 4.5 | AAA |
| Numéro sur marqueur vidéo, adversaire | `video-ink` #151210 | `video-team-them` #5AA9E6 | 7.33 | 4.5 | AAA |
| Numéro sur marqueur vidéo, arbitre | `video-ink` #151210 | `video-ref` #D6D1CD | 12.31 | 4.5 | AAA |
| Marqueur équipe suivie sur la vidéo | `video-team-us` #E8AD00 | `bg-video` #0A0A0A | 9.81 | 3 | AAA |
| Marqueur adversaire sur la vidéo | `video-team-them` #5AA9E6 | `bg-video` #0A0A0A | 7.78 | 3 | AAA |

## Identité « neutre », thème sombre

| Usage | Premier plan | Fond | Ratio | Seuil | Niveau |
|---|---|---|---:|---:|---|
| Texte principal sur le fond | `text-primary` #F4F2F0 | `bg-canvas` #0E0C0B | 17.48 | 7 | AAA |
| Texte principal sur un panneau | `text-primary` #F4F2F0 | `surface-1` #151210 | 16.70 | 7 | AAA |
| Texte principal sur une surface élevée | `text-primary` #F4F2F0 | `surface-3` #221F1D | 14.67 | 7 | AAA |
| Texte secondaire | `text-secondary` #B9B2AD | `surface-1` #151210 | 8.91 | 4.5 | AAA |
| Texte secondaire sur surface élevée | `text-secondary` #B9B2AD | `surface-3` #221F1D | 7.83 | 4.5 | AAA |
| Légendes, en-têtes de colonnes | `text-tertiary` #958D88 | `surface-1` #151210 | 5.72 | 4.5 | AA |
| Légendes sur surface 2 | `text-tertiary` #958D88 | `surface-2` #1A1715 | 5.47 | 4.5 | AA |
| Liens | `text-link` #7CC4FA | `surface-1` #151210 | 9.89 | 4.5 | AAA |
| Libellé de bouton principal | `on-accent` #06243A | `accent` #3FA7F5 | 6.10 | 4.5 | AA |
| Bouton principal survolé | `on-accent` #06243A | `accent-hover` #66B9F7 | 7.45 | 4.5 | AAA |
| Texte d'accent | `accent-text` #7CC4FA | `surface-1` #151210 | 9.89 | 4.5 | AAA |
| Accent comme élément graphique | `accent` #3FA7F5 | `surface-1` #151210 | 7.16 | 3 | AAA |
| Texte sur bandeau de marque | `on-brand` #FFFFFF | `brand` #1D3B53 | 11.65 | 4.5 | AAA |
| Texte de marque | `brand-text` #9CD2FB | `surface-1` #151210 | 11.57 | 4.5 | AAA |
| Statut succès (texte) | `success` #3DD68C | `surface-1` #151210 | 9.94 | 4.5 | AAA |
| Statut danger (texte) | `danger` #FF6369 | `surface-1` #151210 | 6.43 | 4.5 | AA |
| Statut alerte (texte) | `warning` #FF9F45 | `surface-1` #151210 | 9.15 | 4.5 | AAA |
| Statut information (texte) | `info` #70B8FF | `surface-1` #151210 | 8.87 | 4.5 | AAA |
| Badge succès | `success` #3DD68C | `success-subtle` rgba(61, 214, 140, 0.13) | 7.94 | 4.5 | AAA |
| Badge danger | `danger` #FF6369 | `danger-subtle` rgba(255, 99, 105, 0.13) | 5.43 | 4.5 | AA |
| Badge alerte | `warning` #FF9F45 | `warning-subtle` rgba(255, 159, 69, 0.14) | 7.12 | 4.5 | AAA |
| Badge information | `info` #70B8FF | `info-subtle` rgba(112, 184, 255, 0.13) | 7.09 | 4.5 | AAA |
| Badge d'accent | `accent-text` #7CC4FA | `accent-subtle` rgba(63, 167, 245, 0.14) | 8.07 | 4.5 | AAA |
| Ligne sélectionnée | `text-primary` #F4F2F0 | `selection` rgba(63, 167, 245, 0.20) | 12.18 | 7 | AAA |
| Anneau de focus | `focus-ring` #7CC4FA | `surface-1` #151210 | 9.89 | 3 | AAA |
| Bordure de champ (élément d'interface) | `border-strong` #736C67 | `surface-1` #151210 | 3.61 | 3 | AA large |
| Couleur d'équipe « nous » (graphique) | `team-us` #3FA7F5 | `surface-1` #151210 | 7.16 | 3 | AAA |
| Couleur d'équipe adverse (graphique) | `team-them` #F2A65A | `surface-1` #151210 | 9.22 | 3 | AAA |
| Numéro sur marqueur, équipe suivie | `on-team-us` #151210 | `team-us` #3FA7F5 | 7.16 | 4.5 | AAA |
| Numéro sur marqueur, adversaire | `on-team-them` #151210 | `team-them` #F2A65A | 9.22 | 4.5 | AAA |
| Tir réussi sur le terrain 2D | `shot-made` #3DD68C | `court-floor` #1C1714 | 9.47 | 3 | AAA |
| Tir manqué sur le terrain 2D | `shot-missed` #FF6369 | `court-floor` #1C1714 | 6.13 | 3 | AA |
| Lignes du terrain 2D | `court-line` rgba(244, 242, 240, 0.55) | `court-floor` #1C1714 | 5.56 | 3 | AA |
| Texte sur le pourtour vidéo | `text-on-video` #F4F2F0 | `bg-video` #0A0A0A | 17.73 | 7 | AAA |
| Numéro sur marqueur vidéo, équipe suivie | `video-ink` #151210 | `video-team-us` #3FA7F5 | 7.16 | 4.5 | AAA |
| Numéro sur marqueur vidéo, adversaire | `video-ink` #151210 | `video-team-them` #F2A65A | 9.22 | 4.5 | AAA |
| Numéro sur marqueur vidéo, arbitre | `video-ink` #151210 | `video-ref` #D6D1CD | 12.31 | 4.5 | AAA |
| Marqueur équipe suivie sur la vidéo | `video-team-us` #3FA7F5 | `bg-video` #0A0A0A | 7.60 | 3 | AAA |
| Marqueur adversaire sur la vidéo | `video-team-them` #F2A65A | `bg-video` #0A0A0A | 9.78 | 3 | AAA |

## Identité « neutre », thème clair

| Usage | Premier plan | Fond | Ratio | Seuil | Niveau |
|---|---|---|---:|---:|---|
| Texte principal sur le fond | `text-primary` #151210 | `bg-canvas` #F4F2F0 | 16.70 | 7 | AAA |
| Texte principal sur un panneau | `text-primary` #151210 | `surface-1` #FFFFFF | 18.65 | 7 | AAA |
| Texte principal sur une surface élevée | `text-primary` #151210 | `surface-3` #E9E6E3 | 15.00 | 7 | AAA |
| Texte secondaire | `text-secondary` #57514D | `surface-1` #FFFFFF | 7.81 | 4.5 | AAA |
| Texte secondaire sur surface élevée | `text-secondary` #57514D | `surface-3` #E9E6E3 | 6.28 | 4.5 | AA |
| Légendes, en-têtes de colonnes | `text-tertiary` #736C67 | `surface-1` #FFFFFF | 5.16 | 4.5 | AA |
| Légendes sur surface 2 | `text-tertiary` #736C67 | `surface-2` #FAF9F8 | 4.91 | 4.5 | AA |
| Liens | `text-link` #0B5FA5 | `surface-1` #FFFFFF | 6.57 | 4.5 | AA |
| Libellé de bouton principal | `on-accent` #FFFFFF | `accent` #0B5FA5 | 6.57 | 4.5 | AA |
| Bouton principal survolé | `on-accent` #FFFFFF | `accent-hover` #0A6CBD | 5.39 | 4.5 | AA |
| Texte d'accent | `accent-text` #0B5FA5 | `surface-1` #FFFFFF | 6.57 | 4.5 | AA |
| Accent comme élément graphique | `accent` #0B5FA5 | `surface-1` #FFFFFF | 6.57 | 3 | AA |
| Texte sur bandeau de marque | `on-brand` #FFFFFF | `brand` #1D3B53 | 11.65 | 4.5 | AAA |
| Texte de marque | `brand-text` #0B5FA5 | `surface-1` #FFFFFF | 6.57 | 4.5 | AA |
| Statut succès (texte) | `success` #18794E | `surface-1` #FFFFFF | 5.41 | 4.5 | AA |
| Statut danger (texte) | `danger` #CE2C31 | `surface-1` #FFFFFF | 5.21 | 4.5 | AA |
| Statut alerte (texte) | `warning` #B54708 | `surface-1` #FFFFFF | 5.43 | 4.5 | AA |
| Statut information (texte) | `info` #0D6EC2 | `surface-1` #FFFFFF | 5.22 | 4.5 | AA |
| Badge succès | `success` #18794E | `success-subtle` rgba(24, 121, 78, 0.10) | 4.73 | 4.5 | AA |
| Badge danger | `danger` #CE2C31 | `danger-subtle` rgba(206, 44, 49, 0.09) | 4.54 | 4.5 | AA |
| Badge alerte | `warning` #B54708 | `warning-subtle` rgba(181, 71, 8, 0.10) | 4.72 | 4.5 | AA |
| Badge information | `info` #0D6EC2 | `info-subtle` rgba(13, 110, 194, 0.09) | 4.61 | 4.5 | AA |
| Badge d'accent | `accent-text` #0B5FA5 | `accent-subtle` rgba(11, 95, 165, 0.08) | 5.82 | 4.5 | AA |
| Ligne sélectionnée | `text-primary` #151210 | `selection` rgba(11, 95, 165, 0.10) | 16.05 | 7 | AAA |
| Anneau de focus | `focus-ring` #0B5FA5 | `surface-1` #FFFFFF | 6.57 | 3 | AA |
| Bordure de champ (élément d'interface) | `border-strong` #958D88 | `surface-1` #FFFFFF | 3.26 | 3 | AA large |
| Couleur d'équipe « nous » (graphique) | `team-us` #0B5FA5 | `surface-1` #FFFFFF | 6.57 | 3 | AA |
| Couleur d'équipe adverse (graphique) | `team-them` #A3560A | `surface-1` #FFFFFF | 5.39 | 3 | AA |
| Numéro sur marqueur, équipe suivie | `on-team-us` #FFFFFF | `team-us` #0B5FA5 | 6.57 | 4.5 | AA |
| Numéro sur marqueur, adversaire | `on-team-them` #FFFFFF | `team-them` #A3560A | 5.39 | 4.5 | AA |
| Tir réussi sur le terrain 2D | `shot-made` #18794E | `court-floor` #F3E7D3 | 4.42 | 3 | AA large |
| Tir manqué sur le terrain 2D | `shot-missed` #CE2C31 | `court-floor` #F3E7D3 | 4.26 | 3 | AA large |
| Lignes du terrain 2D | `court-line` rgba(21, 18, 16, 0.55) | `court-floor` #F3E7D3 | 3.90 | 3 | AA large |
| Texte sur le pourtour vidéo | `text-on-video` #F4F2F0 | `bg-video` #0A0A0A | 17.73 | 7 | AAA |
| Numéro sur marqueur vidéo, équipe suivie | `video-ink` #151210 | `video-team-us` #3FA7F5 | 7.16 | 4.5 | AAA |
| Numéro sur marqueur vidéo, adversaire | `video-ink` #151210 | `video-team-them` #F2A65A | 9.22 | 4.5 | AAA |
| Numéro sur marqueur vidéo, arbitre | `video-ink` #151210 | `video-ref` #D6D1CD | 12.31 | 4.5 | AAA |
| Marqueur équipe suivie sur la vidéo | `video-team-us` #3FA7F5 | `bg-video` #0A0A0A | 7.60 | 3 | AAA |
| Marqueur adversaire sur la vidéo | `video-team-them` #F2A65A | `bg-video` #0A0A0A | 9.78 | 3 | AAA |

