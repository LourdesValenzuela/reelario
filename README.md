# 🎬 Reelario

Tu catálogo personal de películas y series. Construido con Next.js y la API de TMDB.

## Configuración

### 1. Obtener API Key de TMDB

1. Crea una cuenta en [themoviedb.org](https://www.themoviedb.org)
2. Ve a **Configuración → API**
3. Solicita una API Key (v3)
4. Copia tu API Key

### 2. Variables de entorno

Crea un archivo `.env.local` en la raíz del proyecto:

```env
NEXT_PUBLIC_TMDB_API_KEY=tu_api_key_de_tmdb
JWT_SECRET=una_cadena_secreta_segura_y_larga
```

### 3. Instalar dependencias

```bash
npm install
```

### 4. Ejecutar en desarrollo

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000)

## Funcionalidades

- ✅ Registro e inicio de sesión de usuarios
- ✅ Búsqueda de películas y series (TMDB)
- ✅ Vista de detalle con sinopsis, reparto, géneros
- ✅ Biblioteca personal con estados: Pendiente / Viendo / Visto
- ✅ Sistema de favoritos
- ✅ Calificación personal (1 a 5 estrellas)
- ✅ Perfil con estadísticas

## Stack Técnico

- **Framework:** Next.js (Pages Router, JavaScript)
- **Estilos:** CSS puro con variables (sin Tailwind en componentes)
- **Estado:** Context API (AuthContext + BibliotecaContext)
- **Auth:** JWT + bcryptjs
- **Base de datos:** JSON files (desarrollo) → reemplazar con PostgreSQL/MongoDB en producción
- **API externa:** The Movie Database (TMDB)

## Estructura del Proyecto

```
reelario/
├── pages/
│   ├── api/
│   │   ├── auth/          # login, registro, perfil
│   │   ├── biblioteca/    # CRUD biblioteca
│   │   ├── buscar.js      # Búsqueda TMDB
│   │   └── tendencias.js  # Tendencias TMDB
│   ├── auth/              # Login y Registro
│   ├── pelicula/[id].js   # Detalle película
│   ├── serie/[id].js      # Detalle serie
│   ├── biblioteca.js      # Mi biblioteca
│   ├── perfil.js          # Mi perfil
│   ├── buscar.js          # Búsqueda
│   └── index.js           # Inicio
├── components/
│   ├── layout/            # Navbar, Layout
│   ├── ui/                # TarjetaTitulo, Estrellas, BotonBiblioteca
│   └── catalogo/          # GrillaResultados
├── context/
│   ├── AuthContext.js
│   └── BibliotecaContext.js
├── lib/
│   ├── auth.js            # JWT utils
│   ├── db.js              # JSON database
│   └── tmdb.js            # TMDB API helpers
└── styles/
    └── globals.css
```

## Próximas mejoras (v2)

- [ ] Migrar base de datos a PostgreSQL con Prisma
- [ ] Notas/reseñas personales por título
- [ ] Filtros por género y año
- [ ] Página de estadísticas avanzadas
- [ ] Modo público del perfil
- [ ] Listas personalizadas
