# 🤖 Glotelho Pay · Assistant conversationnel intelligent

**Un agent IA de support client, sur mobile et sur le web, pour une application de paiement camerounaise.**

![Statut](https://img.shields.io/badge/statut-prototype%20livr%C3%A9%20et%20soutenu-2ea44f)
![Période](https://img.shields.io/badge/stage-mai%20%E2%80%93%20juillet%202025-blue)
![IA](https://img.shields.io/badge/LLM-Mistral%20AI-ff7000)
![Backend](https://img.shields.io/badge/backend-Node.js%20%C2%B7%20TypeScript-3178c6)
![Licence](https://img.shields.io/badge/licence-tous%20droits%20r%C3%A9serv%C3%A9s-lightgrey)

> Projet réalisé par **Ruth Roushda YOUBI DJIPOUCHI** lors de son stage de 2e année du cycle ingénieur de l'**Institut UCAC-ICAM**, chez **Glotelho** (Douala, Cameroun), du 12 mai au 4 juillet 2025. Le projet a été présenté en soutenance, avec une démonstration, le 4 juillet 2025.

*English summary below.*

---

## 📌 Sommaire
1. [Le contexte](#-le-contexte)
2. [La solution](#-la-solution)
3. [Fonctionnalités](#-fonctionnalités)
4. [Aperçu des interfaces](#-aperçu-des-interfaces)
5. [Architecture technique](#-architecture-technique)
6. [Conception](#-conception)
7. [Choix techniques](#-choix-techniques)
8. [Gestion du projet](#-gestion-du-projet)
9. [Extraits de code](#-extraits-de-code)
10. [Bilan, limites et suite](#-bilan-limites-et-suite)
11. [Ce que ce projet m'a appris](#-ce-que-ce-projet-ma-appris)
12. [English summary](#-english-summary)

---

## 🎯 Le contexte

**Glotelho Pay** est une application qui permet de payer des factures (ENEO, CAMWATER…), d'acheter du crédit téléphonique, de faire des transferts Mobile Money (MTN MoMo, Orange Money) et de régler des abonnements (Canal+, Netflix…).

Le service client recevait chaque jour **les mêmes questions** : frais de transaction, recharge du compte, transferts entre opérateurs, solde… Avec des pics lors des promotions ou des perturbations du réseau téléphonique.

**Problématique :** comment concevoir un système conversationnel intelligent qui comprend et traite les demandes des utilisateurs de façon fluide, tout en permettant aux administrateurs de superviser et d'enrichir les réponses, afin d'améliorer la qualité du service client et l'efficacité de l'entreprise ?

## 💡 La solution

Un **assistant conversationnel disponible 24 h/24**, composé de trois briques :

| Brique | Rôle |
|---|---|
| 📱 **Application de chat** (mobile) | L'utilisateur pose sa question par écrit, ou envoie un PDF ou une capture d'écran |
| 🧠 **API intelligente** (backend) | Comprend la demande, cherche la réponse dans la base de connaissances, sinon interroge le modèle de langage **Mistral** |
| 🖥️ **Plateforme d'administration** (web) | Le responsable support consulte l'historique des conversations et gère la base de questions-réponses |

## ✨ Fonctionnalités

**Pour l'utilisateur**
- 💬 Discussion en langage naturel avec l'assistant Glotelho Pay
- 📋 Questions fréquentes proposées dès le premier message, sélectionnables par leur numéro
- 📄 **Envoi de documents** : le texte d'un **PDF** ou d'une **image** (capture d'écran d'un reçu, par exemple) est extrait automatiquement grâce à l'**OCR**, puis analysé
- 🕓 Conservation de l'historique des échanges

**Pour l'administrateur**
- 🔐 Connexion sécurisée avec rôle administrateur
- ➕ Ajout, modification et suppression de questions-réponses dans la base de connaissances
- 📚 Import de documents (PDF, images) pour enrichir les ressources de l'assistant
- 🔎 Consultation de l'historique complet des conversations

**Logique de réponse hybride** : l'assistant cherche d'abord la question la plus proche dans la base (similarité de texte). S'il la trouve, il renvoie la réponse validée par l'entreprise. Sinon, il génère une réponse avec le LLM Mistral, dans le rôle d'un conseiller Glotelho Pay. Ce fonctionnement combine **fiabilité** (réponses officielles) et **souplesse** (questions imprévues).

## 🖼️ Aperçu des interfaces

**Application de chat et écrans de connexion**

![Maquettes de l'application de chat et des écrans de connexion](docs/images/maquettes-mobile-et-connexion.png)

**Plateforme d'administration : questions-réponses et historique des conversations**

![Maquettes de la plateforme d'administration](docs/images/maquettes-administration.png)

## 🏗️ Architecture technique

```mermaid
flowchart LR
    U["📱 Utilisateur<br/>application de chat"] -->|question, PDF ou image| API
    A["🖥️ Administrateur<br/>dashboard Next.js"] -->|JWT| API
    subgraph API["API Node.js · Express · TypeScript"]
        OCR["Extraction de texte<br/>pdf-parse · Tesseract OCR"]
        SIM["Recherche de la question<br/>la plus proche"]
        AUTH["Authentification JWT<br/>access + refresh tokens · rôles"]
    end
    API --> DB[("MySQL<br/>via Prisma")]
    SIM -->|aucune réponse connue| LLM["🧠 Mistral AI<br/>mistral-small"]
```

| Couche | Technologies |
|---|---|
| Backend | Node.js, Express 5, **TypeScript** |
| Intelligence artificielle | **Mistral AI** (mistral-small), similarité de texte (string-similarity, Fuse.js) |
| Lecture de documents | pdf-parse, **Tesseract.js** (OCR), Multer pour l'envoi de fichiers |
| Base de données | **MySQL** avec l'ORM **Prisma** (migrations versionnées) |
| Sécurité | **JWT** (jetons d'accès et de rafraîchissement), bcrypt, contrôle des rôles, Helmet |
| Administration | **Next.js 15**, React 19, Tailwind CSS |
| Application de chat | **Flutter** |
| Qualité | ESLint, tests unitaires avec Vitest |

## 📐 Conception

**Diagramme de cas d'utilisation** : les deux acteurs (utilisateur et administrateur) et leurs actions.

![Diagramme de cas d'utilisation](docs/images/diagramme-cas-utilisation.png)

**Diagramme de classes** : utilisateurs, sessions, conversations, questions, réponses et ressources.

![Diagramme de classes](docs/images/diagramme-de-classes.png)

**Diagramme de séquence**

![Diagramme de séquence](docs/images/diagramme-de-sequence.png)

## ⚖️ Choix techniques

Avant de développer, j'ai comparé les principales plateformes de chatbot du marché :

![Étude comparative Dialogflow, Rasa et Botpress](docs/images/etude-comparative.png)

**Ma décision :** plutôt qu'une plateforme toute faite, j'ai construit une API sur mesure connectée à un **grand modèle de langage (Mistral)**. Cela permet de garder la maîtrise des données et des réponses validées par l'entreprise, tout en bénéficiant de la compréhension du langage d'un LLM moderne. Mistral, développé en France, gère aussi très bien le français, la langue principale des utilisateurs.

## 📅 Gestion du projet

Projet mené seule sur **8 semaines**, avec une approche par étapes : analyse du besoin, rédaction du cahier des charges, modélisation UML, maquettes, développement des plateformes et du backend, évaluation, puis soutenance.

![Planning Gantt du projet](docs/images/planning-gantt.png)

## 💻 Extraits de code

Une sélection de fichiers est disponible dans le dossier [`extraits-de-code/`](extraits-de-code) :

| Fichier | Ce qu'il montre |
|---|---|
| [`mistralController.ts`](extraits-de-code/mistralController.ts) | La logique de l'assistant : messages de politesse, FAQ, recherche par similarité, appel au LLM, extraction de texte des PDF et des images |
| [`mistralService.ts`](extraits-de-code/mistralService.ts) | L'appel à l'API Mistral, avec une clé lue depuis les variables d'environnement |
| [`authMiddleware.ts`](extraits-de-code/authMiddleware.ts) | La vérification des jetons JWT et le contrôle des rôles |
| [`schema.prisma`](extraits-de-code/schema.prisma) | Le modèle de la base de données |

Le code source complet est conservé dans un dépôt privé. Il peut être présenté **sur demande**, par exemple lors d'un entretien.

## 📊 Bilan, limites et suite

**Livré :** un prototype fonctionnel de bout en bout (chat, API intelligente avec LLM et OCR, base de données, plateforme d'administration), présenté en démonstration lors de la soutenance.

**Limites identifiées, en toute transparence :**
- L'assistant vocal prévu dans le cahier des charges n'a pas été développé dans le temps du stage.
- Les documents importés par l'administrateur sont stockés, mais pas encore utilisés pour enrichir les réponses du LLM.
- L'identification de l'utilisateur dans le chat reste à finaliser.

**Améliorations prévues :**
- 🔍 **RAG (génération augmentée par recherche)** : fournir au LLM les passages pertinents des documents de l'entreprise, pour des réponses plus précises et sourcées
- 🎙️ Assistant vocal (reconnaissance et synthèse vocale) pour rendre le service accessible aux personnes qui lisent ou écrivent difficilement
- ✏️ Correction des réponses de l'IA par les superviseurs, pour améliorer l'assistant en continu
- 🌍 Prise en charge complète du français et de l'anglais

## 🎓 Ce que ce projet m'a appris

- **Intégrer un LLM dans un vrai produit**, avec ses limites : un LLM seul peut inventer des réponses, d'où la logique hybride avec une base de réponses validées.
- **Traiter des données non structurées** : extraire du texte de PDF et d'images avec l'OCR.
- **Sécuriser une API** : jetons JWT, rôles, et gestion des secrets hors du code.
- **Mener un projet de A à Z** : cahier des charges, étude comparative, UML, maquettes, planning, développement, soutenance.

---

## 🇬🇧 English summary

**Glotelho Pay AI Assistant** is an intelligent customer-support chatbot built during my internship at **Glotelho** (Douala, Cameroon, May–July 2025) for Glotelho Pay, a mobile payment app (bill payments, airtime, Mobile Money transfers, subscriptions).

- **Hybrid answering logic**: the bot first looks for the closest question in a company-validated knowledge base (text similarity) and falls back to the **Mistral LLM** when no known answer matches.
- **Document understanding**: users can send a PDF or an image; text is extracted with **pdf-parse** and **Tesseract OCR**.
- **Secure backend**: Node.js, Express and TypeScript, Prisma with MySQL, JWT access and refresh tokens, role-based access control.
- **Admin platform** (Next.js, Tailwind): manage the Q&A knowledge base, upload documents and review conversation history.
- **Chat app** in Flutter.

I led the full project alone over 8 weeks: requirements, benchmark of chatbot platforms (Dialogflow, Rasa, Botpress), UML design, mockups, planning, development and final defense with a live demo.

---

## 👩🏾‍💻 Auteure

**Ruth Roushda YOUBI DJIPOUCHI**
Élève ingénieure en informatique à l'Institut UCAC-ICAM (Douala), spécialisée en intelligence artificielle.
- GitHub : [@Roushdaruth](https://github.com/Roushdaruth)
- E-mail : ruth.youbi@2028.icam.fr

## ⚖️ Droits

© 2025 Ruth Roushda YOUBI DJIPOUCHI. **Tous droits réservés.** Ce dépôt est publié uniquement pour présenter mon travail. Aucune réutilisation du code, des textes, des diagrammes ou des maquettes n'est autorisée sans mon accord écrit (voir [LICENSE](LICENSE)). Le nom et le logo Glotelho / Glotelho Pay appartiennent à leurs propriétaires.
