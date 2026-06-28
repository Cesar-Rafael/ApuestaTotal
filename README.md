# BetDay Lite · Apuesta Total

Mini aplicación web para visualizar los **eventos de apuestas del día** en un
timeline por horas, realizar **apuestas simuladas (mercado 1X2)** y revisarlas
en una sección de perfil protegida.

Reto técnico Frontend Senior — construido con Next.js 15+ (App Router), React,
TypeScript, NextAuth, shadcn/ui, Framer Motion (`motion`) y Sonner.

> Paleta de marca Apuesta Total: **blanco · rojo `#E30613` · negro · grises**.

---

## ✨ Funcionalidades

- **Home (`/`)** — Timeline del día agrupado **hora por hora**. Cada evento
  muestra liga, equipos, mercado 1X2 con cuotas y CTAs para apostar a **1, X o 2**.
  Al seleccionar una opción se abre un ticket animado (chips de monto + retorno
  posible) y al confirmar se registra la apuesta con **feedback visual** (animación
  + **toast** Sonner).
- **Perfil (`/profile`)** — Protegido. Resumen de actividad (apostado, balance,
  efectividad) y **todas las apuestas** del usuario con filtros (Todas /
  Pendientes / Ganadas / Perdidas), estado `PENDING · WON · LOST` y **empty state**.
- **Detalle (`/bets/[betId]`)** — Detalle completo de una apuesta: enfrentamiento,
  selección 1X2 resaltada, cuota, monto, retorno y resultado.
- **Autenticación** — NextAuth (Auth.js v5) con credenciales simuladas. Las rutas
  `/profile` y `/bets/*` están protegidas vía `proxy.ts` (middleware).

## 🧱 Renderizado

- **Server Components** para Home, Perfil y Detalle.
- **Fetch desde API Routes**: la Home consume `GET /api/matches` desde el servidor.
- **Suspense + Loading UI**: `Suspense` en la Home y archivos `loading.tsx` en
  Perfil y Detalle.

## 🗂️ API Routes

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/matches` | Partidos del día (timeline). |
| `GET` | `/api/bets` | Apuestas del usuario (protegida). |
| `POST` | `/api/bets` | Registra una apuesta `{ matchId, pick, stake }` (protegida). |
| `GET` | `/api/bets/[betId]` | Detalle de una apuesta (protegida). |

Los datos provienen de `src/data/*.json`. Las apuestas nuevas se guardan en un
store en memoria (sin base de datos, suficiente para la simulación).

## 🚀 Cómo ejecutar

Requisitos: **Node 18.18+** (recomendado 20/22).

```bash
# 1. Instalar dependencias
npm install

# 2. Variables de entorno
cp .env.example .env.local
# Edita .env.local y define un AUTH_SECRET. Puedes generarlo con:
#   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# 3. Desarrollo
npm run dev          # http://localhost:3000

# 4. Producción
npm run build && npm start
```

### Acceso (demo)

Es una demo: **cualquier correo válido con contraseña de 4+ caracteres** inicia
sesión. También hay un botón **"Entrar con cuenta demo"**
(`demo@apuestatotal.pe` / `demo123`).

## 🧰 Stack

- **Next.js 16** (App Router) · **React 19** · **TypeScript** — satisfacen el
  mínimo pedido (Next 15+ / React 18+).
- **NextAuth v5** (Auth.js) — credenciales + rutas protegidas.
- **Tailwind CSS v4** + **shadcn/ui** (componentes en `src/components/ui`).
- **Framer Motion** (`motion`) — animaciones de tickets, listas y feedback.
- **Sonner** — toasts.
- **lucide-react** — iconografía.

## 📁 Estructura

```
src/
├─ app/
│  ├─ page.tsx                # Home (timeline)
│  ├─ login/                  # Inicio de sesión
│  ├─ profile/                # Perfil protegido (+ loading)
│  ├─ bets/[betId]/           # Detalle de apuesta (+ loading / not-found)
│  └─ api/                    # Route Handlers (matches, bets, auth)
├─ components/
│  ├─ ui/                     # Primitivos shadcn/ui
│  ├─ layout/ brand/ auth/    # Header, footer, logo, login
│  ├─ match/ timeline/        # Tarjeta de partido + timeline
│  └─ bet/ profile/           # Tarjetas de apuesta + perfil
├─ lib/                       # data, api, format, timeline, utils
├─ data/                      # matches.json · bets.json
├─ types/                     # tipos + augmentación NextAuth
├─ auth.ts                    # configuración NextAuth
└─ proxy.ts                   # protección de rutas (middleware)
```

## ☁️ Deploy en Vercel

1. Sube el repo a GitHub.
2. Importa el proyecto en Vercel.
3. Añade la variable de entorno **`AUTH_SECRET`**.
4. Deploy. (Vercel define `VERCEL_URL` automáticamente para los fetch internos.)

---

Las apuestas, cuotas y resultados son **simulados**. Juega responsablemente. +18
