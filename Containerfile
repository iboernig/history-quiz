# Past Puzzle — Turniermodus, containerized.
#
# Base image: Red Hat Hardened Images (RHHI) nodejs base image
#   Catalog:  https://images.redhat.com
#   Registry: registry.access.redhat.com/hi/nodejs (anonymous pull, no login)
#   Tag:      major-version tag tracks Node 26 patch releases;
#             alternatives: latest, 26.13.1 (exact), 26-fips (FIPS mode)
#
# Build:  podman build --format docker -t past-puzzle .
#         (--format docker keeps the HEALTHCHECK; plain OCI format drops it)
# Run:    podman run -d --name past-puzzle --init -p 3000:3000 past-puzzle
#         (--init gives node a proper init as PID 1 → fast, clean SIGTERM stops)
#         Players → http://<LAN-IP>:3000    Host → http://<LAN-IP>:3000/host
#
# Keep game state across container removals (optional; details in the README
# section "Server als Container starten"):
#   touch game-data.json
#   podman run -d --name past-puzzle --init -p 3000:3000 \
#     --userns=keep-id:uid=65532,gid=65532 \
#     -v "$PWD/game-data.json:/app/game-data.json:Z" past-puzzle

FROM registry.access.redhat.com/hi/nodejs:26

LABEL org.opencontainers.image.title="past-puzzle" \
      org.opencontainers.image.description="Past Puzzle — Turniermodus: Wordle-style year-guessing party game" \
      org.opencontainers.image.source="https://github.com/iboernig/history-quiz" \
      org.opencontainers.image.licenses="Apache-2.0"

# Base image provides: WORKDIR /app, Node.js on PATH, non-root user 65532.
WORKDIR /app

# Zero runtime dependencies (Node built-ins only) → no build stage, no npm install.
# past-puzzle.html (solo mode) is not served by server.js and stays out of the image.
# game-data.json is runtime state, intentionally NOT baked in — the server
# creates it on first write.
COPY --chown=65532:65532 \
     server.js \
     puzzles.js \
     past-puzzle-turnier.html \
     past-puzzle-turnier-host.html \
     ./

# Explicit for readability: the server runs as non-root user 65532 — must
# match COPY --chown above and the --userns mapping in the persistence recipe.
USER 65532

ENV PORT=3000
EXPOSE 3000

# No curl/wget in the hardened image — the healthcheck uses Node itself.
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://127.0.0.1:'+process.env.PORT+'/api/state',r=>process.exit(r.statusCode===200?0:1)).on('error',()=>process.exit(1))"

CMD ["node", "server.js"]
