# Content Center

AI-powered content generation for Instagram, X, Reddit, and TikTok. Add your business, scan it, and generate endless human-like content.

## Deploy to Render

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOURNAME/REPO.git
git push -u origin main
```

### 2. Create Render Account

- Go to [render.com](https://render.com) and sign up with GitHub

### 3. Create Web Service

1. Click **New +** → **Web Service**
2. Connect your GitHub repo
3. Render auto-detects `render.yaml` and fills in settings:
   - **Runtime**: Node
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
4. Click **Advanced** and add all environment variables from `.env.example`

### 4. Environment Variables to Add

| Key | Where to get it |
|-----|----------------|
| `DATABASE_URL` | Set up MySQL on [Aiven](https://aiven.io) or [TiDB](https://tidbcloud.com) free tier |
| `OPENAI_API_KEY` | Get from [platform.openai.com/api-keys](https://platform.openai.com/api-keys) |
| `APP_SECRET` | Same as your sandbox `.env` value |
| `APP_ID` | Same as your sandbox `.env` value |
| `VITE_APP_ID` | Same as `APP_ID` |
| `OWNER_UNION_ID` | Same as your sandbox `.env` value |

### 5. Deploy

Click **Create Web Service**. Render builds and deploys automatically.

## Local Development

```bash
npm install
npm run db:push
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Tech Stack

- React 19 + TypeScript + Tailwind CSS + shadcn/ui
- tRPC + Hono + Drizzle ORM + MySQL
- OpenAI (gpt-4o-mini) for content generation
- Kimi OAuth for authentication
