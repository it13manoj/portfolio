# Manoj Kumar Sharma — React Portfolio & Serverless JSON Admin CMS

A 100% frontend React application featuring an executive portfolio, interactive System Architecture Blueprint, dynamic jsPDF executive resume builder, and a complete **JSON-backed Admin Control Panel** requiring **zero backend server**.

## Key Features
- **Complete React + Vite Application**: Responsive across Desktop, Tablet, and Mobile (320px–1440px+).
- **Admin Control Panel (`#/admin`)**:
  - Default credentials: `admin` / `admin123` (hashed with salted SHA-256).
  - Edit every section: Profile, Hero Metrics, **Profile Photo**, About, Skills, Competency Gauges, Terminal Code Tabs, System Architecture Blueprint nodes, Career Timeline, **Projects & Cover Images**, Education, and PDF Resume settings.
  - **User & Password Management**: Change username, email, and password client-side (re-hashed with a new salt and stored in the JSON database).
  - **Client-Side Image Compression**: Uploaded images are automatically resized and compressed to WebP/JPEG Data URLs inside the JSON database.
- **100% Frontend JSON Database (`public/data/portfolio-db.json`)**:
  - Live edits persist automatically in `localStorage`.
  - **Export / Import `portfolio-db.json`**: Download the updated JSON database or import any backup JSON file.
  - **Direct File Write (Chrome/Edge)**: Link a local `.json` file via the File System Access API to save updates directly to disk.
- **Dynamic Executive PDF Resume (`jsPDF`)**:
  - Generates a sharp 2-page A4 PDF resume directly from the active JSON database on demand.

## Git Branch Architecture
- **`source` branch**: Full React + Vite source code (`src/`, `public/`, `package.json`, `vite.config.js`).
- **`dev` branch**: Production build files ONLY (`index.html`, `assets/`, `data/portfolio-db.json`, resume PDF, `.nojekyll`) ready for GitHub Pages / static hosting.

## Local Development
```bash
npm install
npm run dev
```

## Build & Update Build-Only `dev` Branch
```bash
npm run deploy:dev
git push origin source
git push origin dev
```
