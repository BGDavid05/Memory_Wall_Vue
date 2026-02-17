# Memory Wall - Frontend (Vue)

A collaborative memory sharing platform where users can create walls, invite members, and post memories with images. Built as a university project for the Web Technologies course.

## Tech Stack

- **Vue 3** with Composition API and `<script setup>` (TypeScript)
- **Vite** for build tooling
- **Pinia** for state management
- **Vue Router 4** with navigation guards and route meta (auth/guest)
- **Vuelidate** for form validation
- **Tailwind CSS** for styling
- **Axios** with interceptors for API communication (session-based auth)

## Features

- User authentication (login, register, session-based)
- Create and manage personal memory walls
- Invite other users and manage wall members
- Post memories with image uploads
- Browse shared walls from other users
- Dashboard with usage statistics
- Collapsible sidebar navigation
- Toast notification system

## Project Structure

```
src/
├── assets/         # Static assets
├── components/     # Reusable UI components (Navbar, Sidebar, Toast)
├── composabels/    # Vue composables (useModal)
├── modals/         # Modal components (CreateWall, CreateMemory, InviteUser, etc.)
├── router/         # Vue Router config with auth guards
├── services/       # Axios API client
├── stores/         # Pinia stores (auth, wall, memory, sidebar, toast)
├── views/          # Route-level view components
├── App.vue         # Root component with layout logic
└── main.ts         # App entry point
```

## Getting Started

```bash
npm install
npm run dev
```

Requires a running backend API. Set the `VITE_API_URL` environment variable in a `.env` file.
