# Career Path Architect - Local Setup Guide

This project was built using React, TypeScript, and Vite. You can run it locally in Visual Studio Code by following these steps.

## 1. Prerequisites
- **Node.js**: [Download and install Node.js](https://nodejs.org/) (LTS version recommended).
- **VS Code**: [Download and install Visual Studio Code](https://code.visualstudio.com/).

## 2. Getting Started

### Step 1: Create a Project Folder
Create a new folder on your computer and open it in VS Code.

### Step 2: Copy the Files
Copy the following files from the AI Studio environment into your local folder:
- `package.json`
- `tsconfig.json`
- `vite.config.ts`
- `index.html`
- `src/` (the entire folder including `main.tsx`, `App.tsx`, `index.css`, and `services/`)

### Step 3: Install Dependencies
Open the terminal in VS Code (`Ctrl + ` ` or `Terminal > New Terminal`) and run:
```bash
npm install
```

### Step 4: Set Up Your API Key
1. Create a file named `.env` in the root of your project.
2. Go to [Google AI Studio](https://aistudio.google.com/app/apikey) and generate a free API key.
3. Add it to the `.env` file like this:
```env
VITE_GEMINI_API_KEY=your_actual_api_key_here
```

### Step 5: Update the Code for Local Environment
In `vite.config.ts`, ensure the `define` section matches your `.env` variable name. 
*Note: In this specific project, the code is already configured to look for `process.env.GEMINI_API_KEY` which Vite handles.*

### Step 6: Run the Application
In the terminal, run:
```bash
npm run dev
```
The terminal will show a link (e.g., `http://localhost:5173`). Click it to open the app in your browser!

## 3. Recommended VS Code Extensions
- **ESLint**: For code quality.
- **Tailwind CSS IntelliSense**: For easy styling.
- **Prettier**: For automatic code formatting.
