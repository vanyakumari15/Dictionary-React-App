# 📖 Dictionary Web App

🌐 **Live Demo:** [dictionaryofwords.netlify.app](https://dictionaryofwords.netlify.app)

A fully functional dictionary web application built with **React** and **Tailwind CSS**. Search any English word to instantly get its definitions, pronunciation, parts of speech, example sentences, synonyms, antonyms, and related images — all wrapped in a clean, soft green UI.

---

## ✨ Features

- **Word Search** — look up any English word with instant API-powered results
- **Pronunciation** — displays phonetic spelling and plays audio pronunciation via a speaker button
- **Part-of-Speech Breakdown** — separate cards for each POS (noun, verb, adjective, etc.)
- **Definitions** — numbered definitions per part of speech
- **Example Sentences** — italicised example usage shown under each definition
- **Synonyms & Antonyms** — displayed as color-coded pill badges at the bottom of each POS card
- **Image Gallery** — 3×3 responsive grid of related images fetched from the Pexels API
- **Loading State** — animated spinner while data is being fetched
- **Error Handling** — friendly message when a word isn't found
- **Suggested Words** — clickable quick-search suggestions below the search bar
- **Doodle Background** — subtle repeating SVG watermark of books and glasses on white
- **Fully Responsive** — works on mobile, tablet, and desktop

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Framework | React 19 |
| Build Tool | Vite 8 |
| Styling | Tailwind CSS v4 (`@tailwindcss/vite`) |
| Icons | Lucide React |
| Fonts | Nunito (headings) + Inter (body) via Google Fonts |
| Dictionary API | [Free Dictionary API](https://dictionaryapi.dev) |
| Image API | [Pexels API](https://www.pexels.com/api/) |

---

## 📦 Installation

### Prerequisites

- [Node.js](https://nodejs.org/) v18 or higher
- npm v9 or higher
- A free [Pexels API key](https://www.pexels.com/api/) (for image results)

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/your-username/dictionary-app.git
cd dictionary-app

# 2. Install dependencies
npm install

# 3. Set up environment variables
#    Copy the example env file and add your Pexels API key
cp .env .env.local
```

Open `.env.local` (or `.env`) and replace the placeholder:

```env
VITE_PEXELS_API_KEY=your_actual_pexels_api_key_here
```

```bash
# 4. Start the development server
npm run dev
```

The app will be available at **http://localhost:5173** (or the next available port).

### Build for Production

```bash
npm run build       # outputs to /dist
npm run preview     # preview the production build locally
```

---

## 🔑 Environment Variables

| Variable | Required | Description |
|---|---|---|
| `VITE_PEXELS_API_KEY` | Optional | Your Pexels API key for fetching word-related images. Without it, the image gallery shows a setup prompt instead of images. |

> All Vite environment variables must be prefixed with `VITE_` to be accessible in the browser bundle.

---

## 🗂 Project Structure

```
dictionary-app/
├── public/
├── src/
│   ├── App.jsx          # Main application — all components live here
│   ├── App.css          # Minimal (styles handled by Tailwind)
│   ├── index.css        # Tailwind import + global styles + doodle background
│   └── main.jsx         # React entry point
├── .env                 # Environment variables (add your Pexels key here)
├── index.html           # HTML template with Google Fonts link
├── vite.config.js       # Vite config with Tailwind plugin
└── package.json
```

---

## 🌐 APIs Used

### Free Dictionary API
- **Base URL:** `https://api.dictionaryapi.dev/api/v2/entries/en/{word}`
- **Auth:** None required
- **Returns:** Definitions, phonetics, audio URLs, parts of speech, examples, synonyms, antonyms

### Pexels API
- **Base URL:** `https://api.pexels.com/v1/search?query={word}&per_page=9`
- **Auth:** API key in `Authorization` header
- **Returns:** Up to 9 royalty-free photos related to the searched word
- **Get a key:** [pexels.com/api](https://www.pexels.com/api/)


