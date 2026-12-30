# NepaliKarobar Admin

NepaliKarobar Admin is the dashboard for reviewing marketplace listings, deciding trade-in requests, and tracking exchanges between customers. It uses React 19, TypeScript, Vite, React Router, and Tailwind CSS.

## Run locally

You need Node.js 20 or later, npm, a running NepaliKarobar backend, and an active admin account.

1. From the project root, install dependencies with `npm install`.
2. Open `src/.env`. If the file is missing, copy [`.env.example`](.env.example) to `src/.env`.
3. Set the admin API URL to match your backend. The local default is shown below.

   ```dotenv
   VITE_API_BASE_URL=http://localhost:5000/api/admin
   ```

4. Run `npm run dev` and open the local URL printed by Vite.
5. Sign in at `/signin` with your admin email and password.

Keep the trailing `/admin` in the API URL. The frontend uses it for login and trade-ins and removes it when requesting the product catalog. Restart Vite after changing the environment file.

| Command           | Purpose                                               |
| ----------------- | ----------------------------------------------------- |
| `npm run dev`     | Start the Vite development server.                    |
| `npm run lint`    | Run ESLint.                                           |
| `npm run build`   | Check TypeScript and build the frontend into `dist/`. |
| `npm run preview` | Serve the production build locally.                   |

## Backend integration
