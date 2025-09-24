# RouteRider - Your Ultimate Motorcycle Companion App

RouteRider is a comprehensive Next.js application designed for motorcycle enthusiasts. It provides a suite of tools for planning rides, managing vehicles, tracking maintenance, and connecting with a community of fellow riders. The app is built with a modern tech stack and showcases best practices for building scalable, real-time web applications with Firebase.

![RouteRider Screenshot](https://storage.googleapis.com/studioprod/images/project-screenshots/routerider-screenshot.png)

## Core Features

### 1. Smart Garage Management
Keep a detailed digital inventory of all your vehicles. For each vehicle, you can:
- **Track Key Details**: Log brand, model, year, odometer, plate number, and more.
- **Manage Maintenance**: Schedule upcoming maintenance, log completed services, and keep notes on your experiences.
- **Customize Your Ride**: Keep track of all installed performance and cosmetic parts.
- **Todo Lists**: Create vehicle-specific or general tasks, with options for urgency.

### 2. Intelligent Ride Planning
- **AI Route Generator**: Describe your ideal ride (e.g., "a scenic coastal route for a beginner" or "a challenging mountain pass for an expert"), and let AI generate a personalized route complete with waypoints, distance, and estimated time.
- **Manual Route Builder**: For those who prefer to chart their own course, a manual builder allows you to create routes by placing waypoints on a map.
- **Saved Plans**: All your generated and created routes are saved in a central list for easy access and re-use.

### 3. Real-Time Ride Tracking
A dedicated "Ride Mode" turns your device into a live dashboard. Track your speed, distance, and duration in real-time on an interactive map. Start a planned route or just go for a spontaneous "Free Ride".

### 4. Community & Social Feed
- **Share Your Adventures**: Post updates, photos, and stories from your rides to a collaborative community feed.
- **Engage with Others**: Like and comment on posts from other riders.
- **Rider Profiles**: View profiles of other users, see their garage, and follow them to stay updated on their adventures.
- **Adventure Logs**: Group related posts together into a detailed logbook of a multi-day trip or special journey.

### 5. Workshops & Favorite Spots
- **Workshop Directory**: Save and manage a list of your favorite mechanics and service centers, complete with contact info, notes, and trusted mechanics.
- **Favorite Spots**: Keep a collection of must-visit places, from scenic viewpoints to great cafes, and easily add them to your future ride plans.

## Tech Stack

- **Frontend**: [Next.js](https://nextjs.org/) with the App Router, [React](https://react.dev/), and [TypeScript](https://www.typescriptlang.org/).
- **UI**: [Tailwind CSS](https://tailwindcss.com/) for styling and [shadcn/ui](https://ui.shadcn.com/) for the component library.
- **Backend & Database**: [Firebase](https://firebase.google.com/) (Firestore) for real-time data storage and user authentication.
- **Generative AI**: [Google AI](https://ai.google/) via [Genkit](https://firebase.google.com/docs/genkit) for the AI Route Generator.
- **Mapping**: [Google Maps Platform](https://mapsplatform.google.com/) for interactive maps and location services.

## Getting Started

### 1. Set up Firebase
This project is configured to work with Firebase. To get started, you'll need to:
1.  Go to the [Firebase Console](https://console.firebase.google.com/).
2.  Create a new project.
3.  In your new project, navigate to **Project Settings** > **General**.
4.  Under "Your apps", click the web icon (`</>`) to create a new web app.
5.  Copy the `firebaseConfig` object provided.
6.  Paste this configuration into `src/lib/firebase.ts`, replacing the placeholder config.

### 2. Environment Variables
The application uses the Google Maps API for mapping and place autocompletion.
1.  Enable the **Maps JavaScript API** and **Places API** in your Google Cloud project.
2.  Create an API key with access to these APIs.
3.  Create a `.env.local` file in the root of the project and add your API key:

    ```
    NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=YOUR_API_KEY_HERE
    ```

### 3. Install Dependencies
```bash
npm install
```

### 4. Seed the Database (Optional but Recommended)
The login page provides a "Seed Database" button. Clicking this will populate your Firestore database with a set of mock users, vehicles, posts, and more, allowing you to explore the app's features immediately.

### 5. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Project Structure

```
/src
├── app/
│   ├── (app)/                # Authenticated routes (main application)
│   │   ├── garage/           # Garage, vehicles, maintenance, etc.
│   │   ├── home/             # Main dashboard
│   │   ├── plan/             # AI planner, manual builder, saved routes
│   │   ├── profile/          # User profiles
│   │   └── ...
│   ├── (auth)/               # Login and authentication routes
│   ├── api/                  # API routes (e.g., Genkit)
│   ├── layout.tsx            # Root layout
│   └── page.tsx              # Public landing page
├── ai/
│   └── flows/                # Genkit AI flows
├── components/
│   ├── community/            # Social feed components
│   ├── garage/             # Garage-specific components
│   ├── layout/               # Main layout components (sidebar, header)
│   ├── plan/               # Route planning components
│   └── ui/                   # Reusable UI components (from shadcn/ui)
├── hooks/
│   ├── use-auth.tsx          # Authentication context and hook
│   └── use-toast.ts          # Toast notification hook
├── lib/
│   ├── auth.ts               # Server-side auth helpers
│   ├── data.ts               # Mock data for seeding the database
│   ├── firebase.ts           # Firebase initialization
│   ├── types.ts              # Core TypeScript types
│   └── ...
└── public/
    ├── manifest.json         # PWA manifest
    └── *.png                 # App icons
```

    