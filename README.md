# Entreno · Plan de recuperación (Hevy + Strava)

Dashboard en GitHub Pages, montado como Patrimonio: el código es público, los datos se suben cifrados (AES-256-GCM) y la contraseña solo está en tu PC, en `clave.txt` (ignorado por git).

## Una sola vez

```powershell
.\poner-clave.ps1
```

Escribe una contraseña de 12 caracteres o más. La misma te la pedirá la página la primera vez que la abras en cada navegador.

## Actualizar datos

Pídele a Claude **«sincroniza mi dashboard»**:

1. Trae tus entrenos de Hevy con su conector y los guarda en `data/hevy.json`.
2. Si le pasas una exportación nueva de Strava (`activities.csv`), la convierte a `data/strava.json`.
3. Ejecuta `node cifrar.js`, que cifra los dos ficheros en `data/datos.bin` y lo sube a GitHub.

`hevy.json` y `strava.json` nunca se suben: solo se sube `datos.bin`, cifrado.

## Check-ins

El sueño, la energía y el estrés se guardan en el navegador donde los apuntas (GitHub Pages no puede guardar nada). Usa siempre el mismo navegador para hacerlos.
