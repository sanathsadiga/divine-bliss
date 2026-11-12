# run on local

cd C:\Users\yaswa\Pictures\adhyatma\divine-bliss
npx --yes serve dist


# Run and deploy on the server

Requires Docker, Docker Compose, and Git installed on the server. The deployment branch is `main`.

Replace `YOUR_SERVER_IP` with your server's IP address and `YOUR_SSH_USER` with your SSH username. These commands use port `5173`; it must be free on the server.

## First server deployment

```bash
ssh YOUR_SSH_USER@YOUR_SERVER_IP
sudo -i
cd /opt
git clone --branch main https://github.com/yashu1123/Divine-bliss.git divine-bliss
cd /opt/divine-bliss

# Create the server port mapping without editing the tracked Compose file.
sed 's/127.0.0.1:${PORT:-3000}:80/0.0.0.0:5173:80/' compose.yaml > compose.server.yaml
grep -qxF '/compose.server.yaml' .git/info/exclude || echo '/compose.server.yaml' >> .git/info/exclude

docker compose -f compose.server.yaml up -d --build --remove-orphans
docker compose -f compose.server.yaml ps
```

Open `http://YOUR_SERVER_IP:5173`. Allow inbound TCP `5173` in your server and hosting provider firewalls if needed. Nginx serves the website over HTTP.

## Deploy updates

Push your website changes to `main` first, then run:

```bash
ssh YOUR_SSH_USER@YOUR_SERVER_IP
sudo -i
cd /opt/divine-bliss

git status --short
git pull --ff-only origin main
sed 's/127.0.0.1:${PORT:-3000}:80/0.0.0.0:5173:80/' compose.yaml > compose.server.yaml

docker compose -f compose.server.yaml up -d --build --remove-orphans
docker compose -f compose.server.yaml ps
```

## Verify on the server

Run from `/opt/divine-bliss`:

```bash
curl -fsS -o /dev/null -w '%{http_code}\n' http://127.0.0.1:5173/
docker compose -f compose.server.yaml logs --tail=100 web
```

The HTTP status should be `200`.

## Restart or stop on the server

Run from `/opt/divine-bliss`:

```bash
# Restart
docker compose -f compose.server.yaml restart web

# Stop
docker compose -f compose.server.yaml down
```
