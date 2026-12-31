<div align="center">

# 🎫 TicketFlow

**Application web de gestion de tickets de support informatique**

Un employé signale un problème, un technicien le prend en charge, l'administrateur pilote l'ensemble.

![Next.js](https://img.shields.io/badge/Next.js-15-000000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)

[Aperçu](#-aperçu) · [Fonctionnalités](#-fonctionnalités) · [Démarrage](#-démarrage-rapide) · [Architecture](#️-architecture-globale) · [Limites](#️-limites-connues)

</div>

---

## 📸 Aperçu

| Espace employé | Espace technicien |
| --- | --- |
| ![Tableau de bord employé](docs/screenshots/employee.png) | ![Tableau de bord technicien](docs/screenshots/technician.png) |

| Gestion des tickets (admin) | Rapports et statistiques |
| --- | --- |
| ![Gestion des tickets](docs/screenshots/admin.png) | ![Rapports](docs/screenshots/reports.png) |

## ✨ Fonctionnalités

| Action | Employé | Technicien | Administrateur |
| --- | :---: | :---: | :---: |
| Créer, modifier et annuler ses tickets | ✅ | | |
| Commenter un ticket | ✅ | ✅ | ✅ |
| Rechercher, filtrer et trier les tickets | ✅ | ✅ | ✅ |
| Prendre en charge un ticket disponible | | ✅ | |
| Changer le statut d'un ticket ou le libérer | | ✅ (les siens) | ✅ (tous) |
| Assigner un ticket à un technicien | | | ✅ |
| Consulter les statistiques, exporter en CSV | | ✅ | ✅ |
| Voir la liste des comptes et leur activité | | | ✅ |

Et aussi : étiquettes générées automatiquement, historique horodaté de chaque action, synchronisation entre onglets, interface adaptée au mobile.

## 🚀 Démarrage rapide

**Prérequis :** [Node.js](https://nodejs.org) 18.18 ou plus récent.

```bash
git clone https://github.com/Samia-Jrida/ticketflow.git
cd ticketflow
npm install
npm run dev
```

Ouvrez ensuite <http://localhost:3000>. Aucune base de données ni variable d'environnement n'est nécessaire.

### Comptes de démonstration

| Rôle | Email | Mot de passe |
| --- | --- | --- |
| Employé | `employee@demo.com` | `password` |
| Technicien | `tech@demo.com` | `password` |
| Administrateur | `admin@demo.com` | `password` |

> 💡 **Parcours conseillé :** créez un ticket en tant qu'employé, prenez-le en charge en tant que technicien, marquez-le résolu, puis revenez côté employé pour voir le résultat.

### Commandes

| Commande | Rôle |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production |
| `npm start` | Lance le build de production |
| `npm run lint` | Analyse ESLint |
| `npm run typecheck` | Vérification des types |

## 🏗️ Architecture globale

L'application s'exécute entièrement dans le navigateur. Elle est découpée en couches : chacune ne dépend que de celles situées en dessous.

```mermaid
flowchart TD
    U["👤 Employé / Technicien / Admin"] --> P

    subgraph APP["Application Next.js"]
        P["Pages<br/>app/"] --> C["Composants<br/>components/"]
        P --> X
        C --> X["Contextes React<br/>AuthContext, TicketContext"]
        X --> L["Logique métier<br/>lib/tickets.ts"]
        P --> R["Statistiques et CSV<br/>lib/reports.ts"]
        C --> R
        R --> L
    end

    X --> S[("Stockage du navigateur")]
    L --> S
    R --> S
```

| Couche | Responsabilité |
| --- | --- |
| **`app/`** | Routes et assemblage des écrans |
| **`components/`** | Interface : tickets, tableaux de bord, rapports, navigation |
| **`contexts/`** | État partagé : session, comptes, tickets et historique |
| **`lib/`** | Types, règles métier, calculs et persistance, sans React |

### Cycle de vie d'un ticket

```mermaid
stateDiagram-v2
    state "En cours" as EnCours
    state "En attente" as EnAttente
    state "Résolu" as Resolu
    state "Fermé" as Ferme

    [*] --> Ouvert : création par l'employé
    Ouvert --> EnCours : prise en charge ou assignation
    EnCours --> EnAttente : information manquante
    EnAttente --> EnCours : reprise
    EnCours --> Resolu : problème réglé
    Resolu --> EnCours : réouverture
    Resolu --> Ferme : clôture
    EnCours --> Ouvert : ticket libéré
    Ouvert --> Ferme : annulation
    Ferme --> [*]
```

Le schéma montre le parcours habituel. Un technicien peut aussi passer directement d'un statut à un autre.

### Exemple : de la création à la résolution

```mermaid
sequenceDiagram
    actor E as Employé
    actor T as Technicien
    participant C as TicketContext
    participant S as localStorage

    E->>C: createTicket(titre, priorité, catégorie)
    C->>S: enregistre le ticket et l'historique
    T->>C: assignTicket(id, technicien)
    C->>S: statut « En cours »
    T->>C: setTicketStatus(id, « Résolu »)
    C->>S: statut et date de résolution
    E->>C: consulte ses tickets
    C-->>E: ticket résolu
```

### Routes

| Route | Accès | Contenu |
| --- | --- | --- |
| `/` | Public | Page d'accueil |
| `/auth/login`, `/auth/register`, `/auth/forgot-password` | Public | Authentification |
| `/dashboard` | Connecté | Tableau de bord adapté au rôle |
| `/tickets` | Employé | Ses tickets et son historique |
| `/tickets/all` | Technicien | Ses tickets assignés |
| `/manage-tickets` | Administrateur | Tous les tickets et leur assignation |
| `/reports` | Technicien, administrateur | Statistiques et rapports CSV |

Le contrôle d'accès est centralisé dans `components/layout/dashboard-layout.tsx`, via la propriété `allow`.

### Structure du projet

```text
ticketflow/
├── app/                    # Routes (App Router)
│   ├── auth/               # Connexion, inscription, mot de passe oublié
│   ├── dashboard/          # Tableau de bord selon le rôle
│   ├── manage-tickets/     # Administration des tickets
│   ├── reports/            # Statistiques et rapports
│   └── tickets/            # Tickets de l'employé, et du technicien (all/)
├── components/
│   ├── dashboards/         # Un tableau de bord par rôle, cartes de statistiques
│   ├── layout/             # Navigation, profil, pied de page
│   ├── reports/            # Graphiques, filtres, création de rapport
│   ├── support/            # FAQ et contact
│   ├── tickets/            # Liste, carte, détail et formulaires
│   └── ui/                 # Composants de base shadcn/ui
├── contexts/               # AuthContext et TicketContext
├── hooks/                  # Hooks réutilisables
├── lib/                    # Logique métier et persistance
└── docs/screenshots/       # Captures du README
```

## 🧰 Technologies

- **Next.js 15** et **React 19** pour l'application
- **TypeScript** en mode strict
- **Tailwind CSS** et **shadcn/ui** (Radix UI) pour l'interface
- **Recharts** pour les graphiques
- **date-fns** et **react-day-picker** pour les périodes

## ⚠️ Limites connues

Ce projet est une démonstration front-end, à ne pas utiliser en production tel quel :

- Les données restent dans le navigateur : deux personnes sur deux ordinateurs ne partagent pas leurs tickets.
- Les comptes et mots de passe sont stockés en clair dans `localStorage`. N'utilisez pas un vrai mot de passe.
- Le contrôle des rôles se fait côté client, et l'inscription permet de choisir le rôle technicien.
- Seuls le nom et la taille des pièces jointes sont conservés.
- La réinitialisation de mot de passe est simulée : aucun email n'est envoyé.

## 🗺️ Évolutions possibles

- [ ] API et base de données (par exemple PostgreSQL) derrière `TicketContext`
- [ ] Authentification côté serveur avec mots de passe hachés
- [ ] Envoi réel des pièces jointes et notifications par email
- [ ] Gestion des comptes par l'administrateur
- [ ] Tests automatisés et intégration continue
