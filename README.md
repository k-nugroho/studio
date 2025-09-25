# RouteRider - Your Ultimate Motorcycle Companion App

RouteRider is a comprehensive Next.js application designed for motorcycle enthusiasts. It provides a suite of tools for planning rides, managing vehicles, tracking maintenance, and connecting with a community of fellow riders. The app is built with a modern tech stack and showcases best practices for building scalable, real-time web applications with Firebase.

![RouteRider Screenshot](https://storage.googleapis.com/studioprod/images/project-screenshots/routerider-screenshot.png)

## Core Features

### 1. Smart Garage Management
Keep a detailed digital inventory of all your vehicles ("Rides"). For each vehicle, you can:
- **Track Key Details**: Log brand, model, year, odometer, plate number, and more.
- **Manage Maintenance**: Schedule upcoming maintenance, log completed services, and keep notes on your experiences.
- **Manage Parts Inventory**: Keep track of all owned parts and gear, and assign them to your rides.
- **Create a Ride Story**: Automatically build a timeline of your ride's history, from purchase to every mod and maintenance event.

### 2. Intelligent Ride Planning
- **AI Route Generator**: Describe your ideal ride (e.g., "a scenic coastal route for a beginner"), and let AI generate a personalized route complete with waypoints, distance, and estimated time.
- **Manual Route Builder**: A simplified builder allows you to create routes by placing waypoints on a map.
- **Saved Plans**: All your generated and created routes are saved in a central list for easy access and re-use.

### 3. Real-Time Ride Tracking
A dedicated "Ride Mode" turns your device into a live dashboard. Track your speed, distance, and duration in real-time on an interactive map. Start a planned route or just go for a spontaneous "Free Ride".

### 4. Community & Social Feed
- **Share Your Adventures**: Post updates, photos, and stories from your rides to a collaborative community feed.
- **Engage with Others**: Like and comment on posts from other riders.
- **Rider Profiles**: View profiles of other users, see their garage, and follow their adventures.

### 5. Workshops & Favorite Spots
- **Workshop Directory**: Discover and bookmark workshops shared by the community.
- **Favorite Spots**: Save and manage a collection of must-visit places, from scenic viewpoints to great cafes, and easily add them to your future ride plans.

## How to Use RouteRider

Here’s a quick guide to getting started with the main features of your new app.

### 1. Add Your First Ride
The first step is to add your motorcycle to your digital garage.
1.  Navigate to **Garage** from the main menu.
2.  Click the **"Add Ride"** button.
3.  Fill in your motorcycle's details like brand, model, year, and odometer reading. Upload a photo to personalize it.
4.  Save the vehicle. It will now appear in your "My Rides" list.

### 2. Plan a Route with AI
Let's create your first route using the power of AI.
1.  Go to the **Plan** section.
2.  Select the **"AI Generator"** option.
3.  Choose the ride you just added from the dropdown list.
4.  In the prompt box, describe the kind of ride you want. For example: *"A scenic 2-hour ride through the countryside with a stop for coffee."*
5.  Click **"Generate Route"**. The AI will provide a named route with a description, waypoints, and estimated stats.
6.  If you like the suggestion, click **"Save to My Routes"**.

### 3. Manage Maintenance and Parts
Keep your ride's history organized.
- **Log a Service**: Go to your ride's detail page, find the **Maintenance** section, and add a new maintenance plan or log a completed service.
- **Add a Part**: Go to **Garage > Corner > Inventory** and click **"Add New Part"**. Fill in the details. You can choose to immediately "install" it on one of your rides or keep it in your available inventory.

### 4. Share on the Social Feed
Share your latest update with the community.
1.  Go to the **Social** section.
2.  In the "What's happening?" box, type your message.
3.  Click the image icon to upload a photo from a recent ride.
4.  Click **"Post"** to share it with the feed.

### 5. Start a Ride
Ready to hit the road?
1.  Navigate to the **Ride** section from the main dashboard or menu.
2.  You can either select a pre-saved plan from the dropdown or click **"Just Ride"** for a spontaneous trip.
3.  Your speed, distance, and duration will be tracked in real-time. Click the "End Ride" button when you're finished.

## Tech Stack

- **Frontend**: [Next.js](https://nextjs.org/) with the App Router, [React](https://react.dev/), and [TypeScript](https://www.typescriptlang.org/).
- **UI**: [Tailwind CSS](https://tailwindcss.com/) for styling and [shadcn/ui](https://ui.shadcn.com/) for the component library.
- **Backend & Database**: [Firebase](https://firebase.google.com/) (Firestore) for real-time data storage and user authentication.
- **Generative AI**: [Google AI](https://ai.google/) via [Genkit](https://firebase.google.com/docs/genkit) for the AI Route Generator.
- **Mapping**: [Google Maps Platform](https://mapsplatform.google.com/) for interactive maps and location services.

## Application Sitemap & Structure

This serves as a blueprint for the app's routes and file organization.

```
/
├── (public) Landing Page            - src/app/page.tsx
└── /login                           - src/app/login/page.tsx

Authenticated Routes (/app)
├── /home                            - src/app/(app)/home/page.tsx (Dashboard)
├── /ride                            - src/app/(app)/ride/page.tsx (Live Ride Tracking)
│
├── /garage                          - src/app/(app)/garage/page.tsx (Garage Dashboard)
│   ├── /rides                       - src/app/(app)/garage/rides/page.tsx (List of user's rides)
│   │   ├── /add                     - src/app/(app)/garage/rides/add/page.tsx
│   │   └── /[id]                    - src/app/(app)/garage/rides/[id]/page.tsx (Ride Detail)
│   │       ├── /edit                - src/app/(app)/garage/rides/[id]/edit/page.tsx
│   │       ├── /gallery             - src/app/(app)/garage/rides/[id]/gallery/page.tsx
│   │       ├── /maintenance         - src/app/(app)/garage/rides/[id]/maintenance/page.tsx
│   │       │   ├── /add             - src/app/(app)/garage/rides/[id]/maintenance/add/page.tsx
│   │       │   └── /[maintId]/edit  - src/app/(app)/garage/rides/[id]/maintenance/[maintId]/edit/page.tsx
│   │       └── /customizations      - src/app/(app)/garage/rides/[id]/customizations/page.tsx
│   │
│   ├── /corner                      - src/app/(app)/garage/corner/page.tsx (Inventory, Tasks)
│   │   ├── /inventory               - src/app/(app)/garage/corner/inventory/page.tsx
│   │   │   ├── /add                 - src/app/(app)/garage/corner/inventory/add/page.tsx
│   │   │   └── /[id]/edit           - src/app/(app)/garage/corner/inventory/[id]/edit/page.tsx
│   │   ├── /tasks                   - src/app/(app)/garage/corner/tasks/page.tsx
│   │   │   ├── /add                 - src/app/(app)/garage/corner/tasks/add/page.tsx
│   │   │   └── /[taskId]/edit       - src/app/(app)/garage/corner/tasks/[taskId]/edit/page.tsx
│   │   └── /moodboard               - src/app/(app)/garage/corner/moodboard/page.tsx
│   │
│   ├── /workshops                   - src/app/(app)/garage/workshops/page.tsx
│   │   ├── /add                     - src/app/(app)/garage/workshops/add/page.tsx
│   │   └── /[id]                    - src/app/(app)/garage/workshops/[id]/page.tsx
│   │
│   └── /spots                       - src/app/(app)/garage/spots/page.tsx
│       └── /add                     - src/app/(app)/garage/spots/add/page.tsx
│
├── /plan                            - src/app/(app)/plan/page.tsx (Planning Dashboard)
│   ├── /ai                          - src/app/(app)/plan/ai/page.tsx
│   ├── /builder                     - src/app/(app)/plan/builder/page.tsx
│   ├── /list                        - src/app/(app)/plan/list/page.tsx
│   └── /[id]                        - src/app/(app)/plan/[id]/page.tsx (Plan Detail)
│
├── /social                          - src/app/(app)/social/page.tsx (Community Feed)
│   ├── /friends                     - src/app/(app)/social/friends/page.tsx
│   └── /[postId]                    - src/app/(app)/social/[postId]/page.tsx (Post Detail)
│
├── /profile                         - src/app/(app)/profile/page.tsx (Own Profile)
│   ├── /edit                        - src/app/(app)/profile/edit/page.tsx
│   └── /[username]                  - src/app/(app)/profile/[username]/page.tsx (Public Profile)
│
├── /settings                        - src/app/(app)/settings/page.tsx
│   ├── /account                     - src/app/(app)/settings/account/page.tsx
│   └── /privacy                     - src/app/(app)/settings/privacy/page.tsx
│
└── /story/[id]                      - src/app/story/[id]/page.tsx (Full-screen Ride Story)
```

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
The login page provides a "Seed Database" button for demo users. Clicking this will populate your Firestore database with a set of mock users, vehicles, posts, and more, allowing you to explore the app's features immediately.

### 5. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.
