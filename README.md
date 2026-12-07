# ECasino

Casino social de entretenimiento con monedas ficticias, sin depósitos, retiros ni premios canjeables por dinero real.

## Plataformas
- Android (APK mediante GitHub Actions)
- macOS Monterey 12 o posterior (DMG mediante GitHub Actions, Intel x64)
- Interfaz web responsive

## Funciones de esta primera versión
- Lobby responsive y navegación
- Tragamonedas, ruleta europea, blackjack y dados
- Saldo virtual local persistente
- Bono diario local
- Historial de partidas
- Modo offline en el dispositivo

## Desarrollo
```bash
npm install
npm run dev
```

## Compilación local
```bash
npm run build
npx cap add android
npx cap sync android
```
Para macOS: `npm run mac:dist`.

## Online
El modo online real (cuentas, sincronización multidispositivo, amigos, salas y ranking compartido) aún requiere conectar un backend y configurar sus credenciales. El botón online no simula una conexión. Se recomienda Firebase Auth + Firestore; nunca guardar secretos en el repositorio.

## Juego responsable
Todas las monedas y resultados son ficticios, no tienen valor monetario y no se pueden comprar, vender, retirar ni canjear.
