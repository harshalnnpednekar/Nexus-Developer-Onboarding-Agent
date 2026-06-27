# Engineering Setup Guides

## 1. Backend (Node.js) Setup
Follow these steps to configure your Node.js environment:
1. Install Node Version Manager (`nvm`).
2. Install and use Node 20 LTS: `nvm install 20 && nvm use 20`.
3. Clone the primary API repository: `git clone git@github.com:[Company Github Org]/main-api.git`.
4. Navigate into the directory and install dependencies: `npm install`.
5. Copy the environment template and configure secrets: `cp .env.example .env`.

## 2. Frontend (React) Setup
For frontend developers working on our web platforms:
1. Ensure Node.js is installed.
2. Clone the web app repo: `git clone git@github.com:[Company Github Org]/web-client.git`.
3. Install dependencies using `npm install`.
4. Start the Vite development server: `npm run dev`.

## 3. DevOps & Local Infrastructure Setup
To run supporting services (databases, caches) locally:
1. Install **Docker Desktop**.
2. Navigate to the `infrastructure/local` directory in the `main-api` repo.
3. Start the containers in detached mode: `docker-compose up -d`.
4. Ensure port forwarding is configured correctly (e.g., Postgres on `5432`, Redis on `6379`).
