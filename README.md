<div align="center">
  <h1>🦸 Habit Hero</h1>
  <p><strong>A gamified habit tracker that turns your daily routines into epic quests.</strong></p>

  <p>
    <a href="https://habit-hero.vercel.app"><img src="https://img.shields.io/badge/Live%20Demo-habit--hero.vercel.app-black?style=for-the-badge&logo=vercel" alt="Live Demo" /></a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js" alt="Next.js 15" />
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 19" />
    <img src="https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" />
    <img src="https://img.shields.io/badge/Firebase-FFCA28?style=flat-square&logo=firebase&logoColor=black" alt="Firebase" />
    <img src="https://img.shields.io/badge/Deployed_on-Vercel-black?style=flat-square&logo=vercel" alt="Vercel" />
    <img src="https://img.shields.io/badge/License-MIT-green?style=flat-square" alt="MIT License" />
  </p>
</div>

---

## Screenshots

> _Screenshots coming soon — or [try the live demo](https://habit-hero.vercel.app)_

---

## Features

### 🎮 Gamification
- **XP & Leveling System** — earn experience points for completing habits and tasks; level up as you improve
- **Streaks** — maintain daily streaks to stay motivated and track consistency over time
- **Confetti Celebrations** — delightful animations fire when you hit milestones

### 📊 Dashboard
- **Daily Progress Ring** — visualize how much of today's plan you've completed at a glance
- **Stat Cards** — quick overview of active streaks, total XP, level, and completion rate
- **Activity Heatmap** — GitHub-style heatmap showing your habit history across the year
- **Weekly Calendar** — scroll through the week and see completions day-by-day

### ✅ Habits & Tasks
- **Category Filtering** — organize habits by category and filter to focus on what matters
- **Drag-to-Reorder** — rearrange habits intuitively with drag-and-drop
- **Daily Tasks** — one-off tasks alongside recurring habits, all in one place

### 📈 Analytics
- **Streak Charts** — visualize your longest and current streaks over time
- **Category Breakdown** — see which areas of your life you're crushing (and which need work)
- **Weekly Activity** — bar charts of completions per day of the week

### 🎨 UI & UX
- **Dark / Light Theme** — system-aware with manual toggle
- **Smooth Animations** — powered by Framer Motion and GSAP
- **Fully Responsive** — works great on desktop, tablet, and mobile

### 🔐 Authentication
- Email / Password sign-in
- Google OAuth
- GitHub OAuth

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | [Next.js 15](https://nextjs.org) (App Router) |
| UI Library | [React 19](https://react.dev) |
| Language | [TypeScript 5](https://www.typescriptlang.org) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com) |
| Components | [shadcn/ui](https://ui.shadcn.com) |
| Icons | [Lucide React](https://lucide.dev) |
| Animation | [Framer Motion](https://www.framer.com/motion) + [GSAP](https://gsap.com) |
| Charts | [Recharts](https://recharts.org) |
| Auth | [Firebase Authentication](https://firebase.google.com/products/auth) |
| Database | [Cloud Firestore](https://firebase.google.com/products/firestore) |
| Deployment | [Vercel](https://vercel.com) |

---

## Getting Started

### Prerequisites

- Node.js 18+
- npm, yarn, or pnpm
- A [Firebase](https://console.firebase.google.com) project

### 1. Clone the repository

```bash
git clone https://github.com/your-username/habit-hero.git
cd habit-hero
```

### 2. Install dependencies

```bash
npm install
# or
yarn install
# or
pnpm install
```

### 3. Configure environment variables

Copy the example env file and fill in your Firebase credentials:

```bash
cp .env.example .env.local
```

Open `.env.local` and add your values:

```env
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

### 4. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Firebase Setup

1. Go to the [Firebase Console](https://console.firebase.google.com) and create a new project.

2. **Enable Authentication** — navigate to _Authentication > Sign-in method_ and enable:
   - Email/Password
   - Google
   - GitHub _(requires a GitHub OAuth App — see [GitHub docs](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app))_

3. **Create a Firestore Database** — navigate to _Firestore Database_ and click _Create database_. Start in **production mode** and choose a region close to your users.

4. **Set Firestore Security Rules** — in _Firestore > Rules_, paste the following to ensure users can only access their own data:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

5. **Register a Web App** — in _Project Settings > Your apps_, click the web icon (`</>`) and copy the Firebase config values into your `.env.local`.

---

## Deployment

Habit Hero is optimized for [Vercel](https://vercel.com).

1. Push your repository to GitHub.
2. Import the project in the Vercel dashboard.
3. Add all `NEXT_PUBLIC_FIREBASE_*` environment variables in _Project Settings > Environment Variables_.
4. Deploy — Vercel will auto-deploy on every push to `main`.

---

## Contributing

Contributions are welcome! Here's how to get started:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature-name`
3. Commit your changes: `git commit -m 'feat: add some feature'`
4. Push to the branch: `git push origin feature/your-feature-name`
5. Open a Pull Request

Please follow the existing code style and keep PRs focused on a single concern.

---

## License

This project is licensed under the [MIT License](LICENSE).

---

<div align="center">
  <p>Built with passion by <strong>Om</strong></p>
  <p>
    <a href="https://habit-hero.vercel.app">habit-hero.vercel.app</a>
  </p>
</div>
