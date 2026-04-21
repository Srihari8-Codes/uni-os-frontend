# University OS Frontend

This is the frontend component for University OS, built with React and Vite. 
It connects to an already deployed backend.

## Prerequisites

- Node.js (version 18+ recommended)
- npm

## Setup & Running Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the development server:**
   ```bash
   npm run dev
   ```
   The application will be accessible at `http://localhost:5173`.

## Architecture & Configuration

- **Backend Connection:** The connection to the backend server is centralized. The remote API endpoint (`http://103.249.82.251:8009`) is configured in the Axios instance.
  - If you need to change the backend server address in the future, you can find the primary configuration inside `src/api/axios.js`.
  - Please ensure that your hosting provider allows outbound requests to the backend server's IP address.

## Deployment Instructions

To deploy this application to production, build the static assets using Vite:

1. **Build for production:**
   ```bash
   npm run build
   ```

2. **Serve the application:**
   The build command will produce a `dist` folder. This folder contains the optimized, minified static files that can be deployed to any static site hosting provider (like Vercel, Netlify, AWS S3, or Nginx).

   For an Nginx setup, simply point the server's root directory to the generated `dist` folder and add a fallback configuration to serve `index.html` for client-side routing.
