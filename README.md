# Réservation de billets (microservices) / Ticket booking (microservices)

Petit projet d'examen : une appli de réservation de billets découpée en 4 microservices.
Small exam project: a ticket booking app split into 4 microservices.

(Français d'abord, English below.)

---

##  En français

### Le projet

Une appli de réservation de billets faite avec 4 services séparés qui se parlent entre eux avec
des appels HTTP. Chaque service fait une seule chose.

- **Identity** (port 3001) → les utilisateurs. Il sait dire si un utilisateur existe ou pas.
- **Inventory** (port 3002) → les événements et les places. Il bloque une place, la confirme ou la rend.
- **Payment** (port 3003) → le paiement. Il répond juste « accepté » ou « refusé ».
- **Booking** (port 3004) → celui qui gère tout. C'est lui qui appelle les 3 autres pour faire la résa complète.

Le service Booking ne touche jamais les données des autres directement. Il passe toujours par leurs APIs.

### Comment se passe une réservation

Quand quelqu'un veut réserver une place, Booking fait ça dans l'ordre :

1. Il demande à Identity si l'utilisateur existe.
2. Il demande à Inventory de bloquer une place (réservation temporaire).
3. Il demande à Payment de faire payer.
4. Si le paiement passe → il confirme la place et la résa devient `confirmed`.
5. Si le paiement est refusé → il rend la place tout de suite et la résa devient `payment_failed`.

Comme ça on n'a jamais une place bloquée pour rien : si ça échoue, la place est toujours rendue.

### Les statuts d'une résa

- `pending` → en train d'être traitée
- `confirmed` → c'est bon, payé et validé
- `payment_failed` → le paiement a été refusé (la place a été rendue)
- `canceled` → annulée (utilisateur qui existe pas, plus de place, ou une erreur)

### La règle pour le paiement

J'ai fait simple : si le montant dépasse 500, le paiement est refusé. Sinon il passe.

### Pour installer

Il faut Node.js 18 ou plus récent (moi je suis sur Node 22).

Dans chaque dossier, faire un `npm install` :

```bash
cd identity-service && npm install
cd ../inventory-service && npm install
cd ../payment-service && npm install
cd ../booking-service && npm install
```

### Pour lancer

Il faut 4 terminaux, un par service :

```bash
node identity-service/server.js
node inventory-service/server.js
node payment-service/server.js
node booking-service/server.js
```

Chaque service affiche un petit message du genre `... running on http://localhost:3001`.

### Avec Docker (plus simple)

Si Docker est installé, on peut tout lancer en une seule commande depuis la racine du projet :

```bash
docker compose up --build
```

Ça démarre les 4 services d'un coup. Pour arrêter : `docker compose down`.

### La doc des APIs (Swagger)

Chaque service a sa propre doc interactive sur `/docs`. On peut y voir les routes et même les
tester directement depuis le navigateur :

- Identity → http://localhost:3001/docs
- Inventory → http://localhost:3002/docs
- Payment → http://localhost:3003/docs
- Booking → http://localhost:3004/docs

### Pour tester vite fait

```bash
# Une résa qui marche (Alice réserve le concert à 80€)
curl -X POST http://localhost:3004/bookings -H "Content-Type: application/json" -d '{"userId":1,"eventId":1}'

# Un paiement refusé (600€, c'est au-dessus de 500) -> la place est rendue toute seule
curl -X POST http://localhost:3004/bookings -H "Content-Type: application/json" -d '{"userId":1,"eventId":3}'

# Un utilisateur qui n'existe pas -> annulé, aucune place prise
curl -X POST http://localhost:3004/bookings -H "Content-Type: application/json" -d '{"userId":999,"eventId":1}'

# Voir toutes les résas
curl http://localhost:3004/bookings
```

### Les routes

**Identity (3001)**
- `GET /users` → tous les utilisateurs
- `GET /users/:id` → un utilisateur
- `GET /users/:id/exists` → dit si l'utilisateur existe

**Inventory (3002)**
- `GET /events` → la liste des événements
- `GET /events/:id` → un événement
- `POST /reservations` → bloque une place (renvoie un `holdId`)
- `POST /reservations/:holdId/confirm` → confirme la place
- `POST /reservations/:holdId/cancel` → rend la place

**Payment (3003)**
- `POST /payments` → fait le paiement, répond `accepted` ou `refused`

**Booking (3004)**
- `GET /bookings` → toutes les résas
- `GET /bookings/:id` → une résa
- `POST /bookings` → crée une résa complète

---

##  In English

### The project

A ticket booking app made with 4 separate services that talk to each other with HTTP calls.
Each service does just one job.

- **Identity** (port 3001) → users. It can say if a user exists or not.
- **Inventory** (port 3002) → events and seats. It holds a seat, confirms it, or gives it back.
- **Payment** (port 3003) → payment. It just answers "accepted" or "refused".
- **Booking** (port 3004) → the one that runs everything. It calls the other 3 to make the full booking.

The Booking service never touches the other services' data directly. It always goes through their APIs.

### How a booking goes

When someone wants a seat, Booking does this in order:

1. It asks Identity if the user exists.
2. It asks Inventory to hold a seat (temporary booking).
3. It asks Payment to charge.
4. If the payment works → it confirms the seat and the booking becomes `confirmed`.
5. If the payment is refused → it gives the seat back right away and the booking becomes `payment_failed`.

So a seat is never blocked for nothing: if something fails, the seat always goes back.

### Booking statuses

- `pending` → being processed
- `confirmed` → all good, paid and validated
- `payment_failed` → the payment was refused (the seat was given back)
- `canceled` → canceled (user doesn't exist, no seat left, or an error)

### The payment rule

I kept it simple: if the amount is over 500, the payment is refused. Otherwise it goes through.

### To install

You need Node.js 18 or newer (I'm on Node 22).

Run `npm install` in each folder:

```bash
cd identity-service && npm install
cd ../inventory-service && npm install
cd ../payment-service && npm install
cd ../booking-service && npm install
```

### To run

You need 4 terminals, one per service:

```bash
node identity-service/server.js
node inventory-service/server.js
node payment-service/server.js
node booking-service/server.js
```

Each service prints a little message like `... running on http://localhost:3001`.

### With Docker (easier)

If Docker is installed, you can start everything with one command from the project root:

```bash
docker compose up --build
```

This starts all 4 services at once. To stop them: `docker compose down`.

### API docs (Swagger)

Each service has its own interactive docs at `/docs`. You can see the routes and even try them
right from the browser:

- Identity → http://localhost:3001/docs
- Inventory → http://localhost:3002/docs
- Payment → http://localhost:3003/docs
- Booking → http://localhost:3004/docs

### To test quickly

```bash
# A booking that works (Alice books the concert at 80€)
curl -X POST http://localhost:3004/bookings -H "Content-Type: application/json" -d '{"userId":1,"eventId":1}'

# A refused payment (600€, that's over 500) -> the seat is given back on its own
curl -X POST http://localhost:3004/bookings -H "Content-Type: application/json" -d '{"userId":1,"eventId":3}'

# A user that doesn't exist -> canceled, no seat taken
curl -X POST http://localhost:3004/bookings -H "Content-Type: application/json" -d '{"userId":999,"eventId":1}'

# See all the bookings
curl http://localhost:3004/bookings
```

### The routes

**Identity (3001)**
- `GET /users` → all users
- `GET /users/:id` → one user
- `GET /users/:id/exists` → says if the user exists

**Inventory (3002)**
- `GET /events` → list of events
- `GET /events/:id` → one event
- `POST /reservations` → holds a seat (returns a `holdId`)
- `POST /reservations/:holdId/confirm` → confirms the seat
- `POST /reservations/:holdId/cancel` → gives the seat back

**Payment (3003)**
- `POST /payments` → does the payment, answers `accepted` or `refused`

**Booking (3004)**
- `GET /bookings` → all bookings
- `GET /bookings/:id` → one booking
- `POST /bookings` → creates a full booking

---

Fait avec Node.js et Express. Les données sont en mémoire (pas de base de données), donc tout
repart à zéro quand on relance un service.

Made with Node.js and Express. Data is kept in memory (no database), so everything resets when a
service is restarted.
