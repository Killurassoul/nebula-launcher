# Nebula — application

Application desktop **Tauri 2 + React 19 + TypeScript + Vite**.

```powershell
pnpm install
pnpm app        # fenêtre desktop Tauri
pnpm dev        # aperçu web (http://localhost:5173)
pnpm build      # frontend seul
pnpm app:build  # installeur Windows (NSIS + MSI)
```

- UI : `src/` (composants, données de démo, styles).
- Backend : `src-tauri/` (commandes IPC, adaptateurs JSON).
- Documentation complète : `../README.md` et `../ADAPTERS.md`.
