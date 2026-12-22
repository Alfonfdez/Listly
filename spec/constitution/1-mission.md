# Mission

## Product
Product name: Listly. A modern, lightweight local-first list manager for mobile and web. Users can create multiple lists (shopping, packing, todos, groceries…), choose standard or numeric lists with amounts and quantities, group lists into collections, add items with check/uncheck, optional notes and photos per item, and search across lists, collections, items and photos. All data is stored locally in SQLite via Drizzle ORM and validated with Zod. No account, no cloud, no network required.

> **Future scope:** tags, due dates, subtasks, list templates/sharing, cloud sync (not included in the current version).

## Goal
Help users manage any kind of list in a simple, offline-first way: create and organize lists (each with a name, color, and icon) and group them into collections, track progress (completed/total per list), and search across lists, collections, and items through a clear interface that looks consistent on iOS, Android, and web.

## Principles
- Clean and direct tone.
- Looks the same on iOS, Android, and web.
- Offline-first: same SQLite schema on every platform (expo-sqlite native, sql.js + IndexedDB web).
- Multilingual support: English, Spanish, Catalan, Galician, Basque, French, German, Portuguese, Italian (en, es, ca, gl, eu, fr, de, pt, it).
- Dark and light theme with real-time switching.
- Accessibility: text scaling based on user preferences.