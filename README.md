# TaskBuddy — Full-Stack Task Management Application

A full-stack task management web application built with **React (Vite)**, **Node.js + Express**, **SQLite (`node:sqlite`)**, **JWT Authentication**, and **Socket.IO** real-time WebSocket updates.

## Features

- **User Authentication & Authorization**: Register, Sign In, JWT Bearer token sessions, `scrypt` password hashing, and strict user-scoped task ownership checks (`401`/`403`).
- **TaskBuddy CRUD Operations**:
  - Create tasks with **Title**, **Priority** (`High`, `Medium`, `Low`), **Category** (`General`, `Work`, `Personal`, `Study`, `Health`), optional **Notes**, and **Due Date**.
  - Inline edit tasks, toggle **Complete / Undo**, delete individual tasks, and **Clear Completed**.
- **Real-Time Progress Tracker**: Live progress bar, completion percentage, and task breakdown stats.
- **WebSocket Real-Time Sync**: Authenticated Socket.IO rooms (`user:<id>`) broadcast `task:created`, `task:updated`, `task:deleted`, and `tasks:cleared` across open tabs/clients instantaneously.
- **Responsive Design**: Clean layout adapted for desktop, tablet, and mobile screens.

## Getting Started

1. **Install all dependencies**:
   ```bash
   npm run install:all
   ```

2. **Run in development mode** (starts Express backend on `:5000` and Vite React frontend on `:5173`):
   ```bash
   npm run dev
   ```

3. **Build for production**:
   ```bash
   npm run build
   npm start
   ```

## Demo Credentials

- **Email**: `demo@taskbuddy.app`
- **Password**: `Demo1234!`
