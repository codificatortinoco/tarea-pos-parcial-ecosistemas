## Rock, Paper, Scissors — Two Apps


### Quick start

```bash
npm install
npm start
```

Server runs at `http://localhost:5050`.

### Apps

- Player app (join and choose): `http://localhost:5050/app1`
- Monitor app (live state and score): `http://localhost:5050/app2`

### Controles

Desde el monitor (`/app2`) puedes:
  - Finalizar ronda → `POST /admin/finish-round`
  - Siguiente ronda → `POST /admin/next-round`
  - Reiniciar juego → `POST /reset`
