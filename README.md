# 🏭 Arapack — Sistema de Control de Producción de Cartón Corrugado

**Arapack** es una plataforma web diseñada para gestionar y optimizar el proceso de producción de cajas de cartón en una planta industrial. Desde la programación de corridas en la corrugadora hasta la organización de pedidos y láminas, el sistema centraliza toda la información clave para mejorar la eficiencia, reducir tiempos muertos y tener trazabilidad completa del flujo de trabajo.

---

## 🎯 Funcionalidades principales

- 📦 **Gestión de cajas**  
  Registro y consulta de modelos de cajas con dimensiones, cantidades y detalles personalizados.

- 🏃‍♂️ **Programación de corridas**  
  Visualización tipo *timeline* de las corridas agendadas, velocidades, metros lineales, tiempos y cambios de rollo.

- 🗂️ **Control de órdenes**  
  Visualiza, edita y organiza las órdenes de producción siguiendo el flujo FIFO con agrupamiento inteligente.

- 🧾 **Administración de láminas**  
  Registro de láminas disponibles y su relación con las cajas a fabricar.

- ⚙️ **Producción inteligente**  
  Seguimiento del tratamiento de materiales, tiempos de arranque y aprovechamiento de papel sobrante.

---

## 🛠️ Tecnologías utilizadas

- **Next.js / React** – UI moderna y fluida con buenas prácticas
- **Tailwind CSS** – Estilizado rápido, responsivo y elegante
- **TypeScript** – Tipado fuerte para mayor seguridad y mantenibilidad
- **Backend FastAPI + MongoDB** ([moprocor-back](../moprocor-back)) – API, autenticación y el optimizador de corridas (algoritmo determinista, sin IA externa)

---

## 🌟 ¿Por qué usar Arapack?

- Optimiza los tiempos de producción
- Reduce desperdicios y mejora la eficiencia
- Aumenta la trazabilidad de cada proceso
- Facilita la toma de decisiones con datos claros y organizados

---

## 🚀 Cómo correrlo en local

Requiere Node 20+ y pnpm. El backend (`moprocor-back`) debe estar corriendo primero.

```bash
cp .env.example .env      # API_URL=http://127.0.0.1:8000
pnpm install
pnpm dev                  # http://localhost:3000  (o: pnpm build && pnpm start)
```

Inicia sesión con un usuario creado en el backend (`python -m scripts.create_user <usuario> --role planner`).

### Cómo está armada la seguridad

- El navegador nunca ve el token: el login es una Server Action que guarda el JWT del
  backend en una cookie `httpOnly` (`arapack_session`).
- Las lecturas se hacen en componentes de servidor (`app/lib/data.ts`) y las escrituras
  en Server Actions (`app/lib/actions.ts`); ambas usan `apiFetch` (`app/lib/api.ts`).
- `middleware.ts` solo redirige al login; quien valida cada petición es el backend.
- Los PDF de las cajas se sirven por `/api/boxes/[id]/pdf`, que reenvía el token.
