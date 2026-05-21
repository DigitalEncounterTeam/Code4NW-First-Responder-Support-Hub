# Code 4 Northwest First Responder Support Hub

A specialized mental health self-assessment tool designed for first responders. This application provides a confidential way to evaluate well-being and find immediate, actionable resources.

## Features

- **Confidential Assessment**: Users can evaluate their current state across multiple categories.
- **Urgency Meter**: Real-time visualization of assessment scores.
- **AI Guidance**: Personalized summaries generated via Google Gemini.
- **Admin Dashboard**: Secure configuration for questions, resources, and AI prompts.
- **Responsive Design**: Optimized for both mobile and desktop.

## Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm

### Installation

1. Clone the repository:
   ```bash
   git clone <your-repository-url>
   cd first-responder-support-hub
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure Environment Variables:
   Copy `.env.example` to `.env` and add your Gemini API Key.
   ```bash
   cp .env.example .env
   ```
   Get an API key from [Google AI Studio](https://aistudio.google.com/app/apikey).

### Development

Start the development server:
```bash
npm run dev
```

### Production

Build the application for production:
```bash
npm run build
```

The output will be in the `dist` directory, which can be hosted on any static file hosting service (Netlify, Vercel, GitHub Pages, Firebase Hosting, etc.).

## Admin Configuration

To access the configuration dashboard, click the gear icon in the top right corner.
- **Default PIN**: `1234`
- You can update this PIN and all other content inside the "App Settings" tab within the dashboard.
