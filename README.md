
# Coworkia – Application de réservation d'espaces de coworking
## 1. Présentation du projet

Coworkia est une application web développée dans le cadre d'un projet académique.
Elle permet de gérer les espaces de coworking d'un site pilote situé à Paris République.

### Fonctionnalités principales

- Création d'un compte utilisateur et connexion.
- Authentification sécurisée avec Spring Security et JWT.
- Consultation du tableau de bord.
- Consultation des zones et des postes de travail.
- Recherche des postes disponibles selon une date et un créneau horaire.
- Réservation d'un poste de travail.
- Consultation et annulation de ses propres réservations.
- Suivi de l'occupation et consultation de l'historique.
- Identification des postes signalés comme accessibles aux personnes à mobilité réduite (PMR).
  Le jeu de données de démonstration comprend **8 zones et 100 postes de travail**.

## 2. Technologies utilisées

### Backend
- Java 21
- Spring Boot
- Spring Web
- Spring Data JPA
- Spring Security
- Authentification JWT
- BCrypt pour le hachage des mots de passe
- PostgreSQL
- Maven

### Frontend
- Angular
- TypeScript
- HTML
- SCSS
- Angular Router
- HttpClient

### Base de données
- PostgreSQL

## 3. Architecture du projet

Le projet est organisé en deux applications distinctes :

- `backend` : API REST développée avec Spring Boot.
- `frontend` : interface utilisateur développée avec Angular.
- `database` : scripts SQL de création et d'initialisation de la base de données.

Organisation générale :

```text
coworkia-mvp/
│
├── backend/
│   └── src/main/java/
│
├── frontend/
│   └── src/app/
│
├── database/
│   ├── schema.sql
│   └── data.sql
│
└── README.md
```

## 4. Prérequis

Avant de lancer le projet, installer :

- Java JDK 21.
- Node.js et npm.
- PostgreSQL.
- pgAdmin (recommandé pour gérer la base de données).

Aucune installation de Docker n'est nécessaire.

## 5. Installation de la base de données

### Étape 1 – Créer l'utilisateur et la base de données

Ouvrir pgAdmin et se connecter à PostgreSQL.

Dans le Query Tool de la base `postgres`, exécuter :

```sql
CREATE USER coworkia_user
WITH PASSWORD 'coworkia_demo_2026';

CREATE DATABASE coworkia_db
OWNER coworkia_user;
```

Si l'utilisateur ou la base existe déjà, ne pas recréer l'élément concerné.

### Étape 2 – Créer les tables

1. Sélectionner la base `coworkia_db`.
2. Ouvrir le Query Tool.
3. Exécuter le fichier `database/schema.sql`.

Ce script crée les tables nécessaires au fonctionnement de l'application :

- `users`
- `zones`
- `workstations`
- `reservations`
- `occupancy_history`

### Étape 3 – Insérer les données de démonstration

Toujours dans la base `coworkia_db`, exécuter le fichier :

`database/data.sql`

Ce script initialise les huit zones et génère les 100 postes de travail.

## 6. Configuration du backend

Ouvrir le dossier `backend`.

La configuration PostgreSQL et JWT se trouve dans :

`src/main/resources/application.properties`

La configuration fournie pour la démonstration locale est :

```properties
spring.application.name=coworkia-backend

spring.datasource.url=jdbc:postgresql://localhost:5432/coworkia_db
spring.datasource.username=coworkia_user
spring.datasource.password=coworkia_demo_2026
spring.datasource.driver-class-name=org.postgresql.Driver

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=false
spring.jpa.properties.hibernate.format_sql=true

app.jwt.secret=MDEyMzQ1Njc4OWFiY2RlZjAxMjM0NTY3ODlhYmNkZWY=
app.jwt.expiration=3600
```

La clé JWT et les identifiants PostgreSQL fournis sont réservés à la démonstration locale du projet.

## 7. Lancement du backend

Ouvrir un terminal dans le dossier `backend`.

Sous Windows, exécuter :

```powershell
.\mvnw.cmd spring-boot:run
```

Le backend démarre sur :

`http://localhost:8080`

## 8. Installation et lancement du frontend

Ouvrir un deuxième terminal dans le dossier `frontend`.

Installer les dépendances :

```bash
npm install
```

Démarrer l'application Angular :

```bash
npx ng serve
```

Ouvrir ensuite le navigateur à l'adresse :

`http://localhost:4200`

Le backend Spring Boot et PostgreSQL doivent rester démarrés pendant l'utilisation de l'application.

## 9. Authentification et sécurité

L'application utilise Spring Security et une authentification par JWT.

Le fonctionnement est le suivant :

1. L'utilisateur crée un compte depuis la page d'inscription.
2. Le backend enregistre son mot de passe sous forme hachée avec BCrypt.
3. L'utilisateur se connecte avec son adresse e-mail et son mot de passe.
4. Le backend vérifie ses identifiants et renvoie un token JWT.
5. Le frontend conserve le token pour les requêtes authentifiées.
6. Un intercepteur Angular ajoute automatiquement le token dans l'en-tête `Authorization` des requêtes concernées.

Les endpoints de consultation des zones et des postes sont accessibles sans connexion. Les opérations nécessitant une authentification sont protégées.

## 10. Principaux endpoints REST

| Méthode | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Création d'un compte |
| POST | `/api/auth/login` | Connexion |
| GET | `/api/zones` | Liste des zones |
| GET | `/api/zones/{id}` | Détail d'une zone |
| GET | `/api/workstations` | Liste des postes |
| GET | `/api/workstations/zone/{zoneId}` | Postes d'une zone |
| GET | `/api/workstations/available` | Recherche des postes disponibles |
| GET | `/api/reservations/mine` | Réservations de l'utilisateur connecté |
| POST | `/api/reservations` | Création d'une réservation |
| PATCH | `/api/reservations/{id}/cancel` | Annulation d'une réservation |

## 11. Parcours de démonstration

Pour découvrir les fonctionnalités de l'application :

1. Démarrer PostgreSQL.
2. Démarrer le backend Spring Boot.
3. Démarrer le frontend Angular.
4. Ouvrir `http://localhost:4200`.
5. Créer un compte depuis la page d'inscription.
6. Se connecter.
7. Consulter le tableau de bord.
8. Ouvrir la page des zones et consulter les postes disponibles.
9. Effectuer une recherche de disponibilité en sélectionnant une date et un créneau horaire.
10. Réserver un poste.
11. Consulter ses réservations et tester l'annulation.
12. Consulter les informations d'occupation et l'historique.

## 12. Accessibilité

Plusieurs mesures d'accessibilité ont été prises en compte dans l'interface :

- Libellés associés aux champs de formulaire.
- Navigation possible au clavier.
- Indicateurs visuels de focus.
- Mise en page responsive.
- Informations présentées sous forme de tableaux et de composants lisibles.
- Identification des postes signalés comme accessibles aux personnes à mobilité réduite.

L'indication PMR correspond à une caractéristique renseignée dans les données de démonstration. Elle ne constitue pas, à elle seule, une certification de conformité physique du poste.

## 13. Scripts SQL fournis

Le dossier `database` contient :

- `schema.sql` : création de la structure relationnelle de la base.
- `data.sql` : insertion des données initiales de démonstration.

Ces scripts permettent de recréer la base de données et de disposer des données nécessaires à la démonstration de l'application.

## 14. Périmètre du projet

Cette version constitue un MVP académique centré sur le site pilote Paris République.

Elle met en œuvre les fonctionnalités essentielles de consultation des espaces, de réservation des postes et de suivi de l'occupation.

Le projet a été conçu pour être installé et exécuté localement à des fins de démonstration
et d'évaluation.
