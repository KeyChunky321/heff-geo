# HEFF-Modell mit Server (Klassen, Abgaben, gemeinsames Arbeiten). Keine Fremdbibliotheken, deshalb kein npm install.
# Starten: siehe docker-compose.yml und readme.md, Abschnitt „Docker“.
FROM node:24-alpine

WORKDIR /app

# Nur was die Website und der Server brauchen (server/public-files.mjs regelt zusätzlich, was ausgeliefert wird)
COPY package.json _headers script.js *.html *.css ./
COPY js ./js
COPY icons ./icons
COPY fonts ./fonts
COPY downloads ./downloads
COPY server ./server
COPY tools/hash-password.mjs ./tools/

# Klassen, Abgaben und Freigaben liegen in /data; der Server läuft ohne Administratorrechte
RUN mkdir /data && chown node:node /data
VOLUME /data
USER node

ENV NODE_ENV=production HEFF_PORT=8080 HEFF_DATA_DIR=/data
EXPOSE 8080

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s \
    CMD ["node", "-e", "fetch('http://127.0.0.1:8080/api/health').then(r => process.exit(r.ok ? 0 : 1), () => process.exit(1))"]

CMD ["node", "server/server.mjs"]
