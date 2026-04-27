# Quick Start Guide

## 🚀 Fast Setup (5 minutes)

### Step 1: Supabase Setup
1. Sign up at [supabase.com](https://supabase.com)
2. Create new project
3. Create table `items` with columns:
   - `id` (int, pk, auto-increment)
   - `title` (text)
   - `description` (text)
   - `created_at` (timestamp, default: now())
4. Copy your **Project URL** and **API Key**

### Step 2: Backend Setup (Windows)

Double-click `backend\run_backend.bat`

This will automatically:
- Create virtual environment ✅
- Install dependencies ✅
- Ask you to add Supabase credentials

**Manual steps** (if batch file doesn't work):
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

Edit `.env` file:
```
SUPABASE_URL=your_url
SUPABASE_KEY=your_key
```

Run server:
```bash
python app.py
```

### Step 3: Add Supabase Credentials
1. Find and open `backend\.env`
2. Replace with your Supabase details:
```
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_KEY=eyJhbGc...your_key...
```

### Step 4: Frontend Setup (Windows)

Open a new terminal and double-click `frontend\run_frontend.bat`

Or manually:
```bash
cd frontend
python -m http.server 8000
```

### Step 5: Open App
Go to **http://localhost:8000** in your browser 🎉

---

## ✨ Features Included

- ✅ Add items with title & description
- ✅ View all items in real-time
- ✅ Edit existing items
- ✅ Delete items (with confirmation)
- ✅ Beautiful responsive UI
- ✅ Error handling & notifications
- ✅ Loading states

---

## 🐛 Troubleshooting

| Problem | Solution |
|---------|----------|
| "Cannot connect to backend" | Make sure Flask is running on port 5000 |
| ".env file not found" | Rename `.env.example` to `.env` |
| "ModuleNotFoundError" | Run `pip install -r requirements.txt` |
| Frontend won't load | Try clearing cache (Ctrl+Shift+Delete) |
| Supabase error | Check your URL and API key in `.env` |

---

## 📚 Project Structure

```
crud_app/
├── backend/
│   ├── app.py                    # Flask API
│   ├── requirements.txt          # Dependencies
│   ├── .env (create this)        # Credentials
│   └── run_backend.bat           # Run script
├── frontend/
│   ├── index.html                # Main page
│   ├── style.css                 # Styles
│   ├── script.js                 # JavaScript
│   └── run_frontend.bat          # Run script
├── README.md                     # Full documentation
└── QUICKSTART.md                 # This file
```

---

## 🔗 API Endpoints

```
POST   /api/items              → Create item
GET    /api/items              → Get all items
GET    /api/items/<id>         → Get one item
PUT    /api/items/<id>         → Update item
DELETE /api/items/<id>         → Delete item
GET    /api/health             → Check if running
```

---

## ⚡ Tips

- Keep both terminals (backend & frontend) running
- Changes in frontend reflect instantly (no restart needed)
- Changes in backend require server restart
- Check browser console for errors (F12)
- Check terminal for backend errors

---

Happy coding! 🎉
