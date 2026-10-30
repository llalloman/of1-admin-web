# OF1 Solutions Admin Web

Frontend independiente para la administración corporativa de OF1 Solutions.
Consume el API central y se construye con `VITE_APP_TARGET=of1-admin`.

```powershell
npm ci
npm run test -- --run
npm run build
docker compose --env-file .env.example config --quiet
```
