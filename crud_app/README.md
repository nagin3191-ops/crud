# Simple CRUD Application

A simple CRUD (Create, Read, Update, Delete) application built with:
- **Backend**: Python Flask
- **Frontend**: HTML, CSS, JavaScript
- **Database**: Supabase (PostgreSQL)

## Project Structure

```
crud_app/
├── backend/
│   ├── app.py              # Flask backend with API endpoints
│   ├── requirements.txt    # Python dependencies
│   ├── .env.example        # Environment variables template
│   └── venv/               # Virtual environment (create locally)
└── frontend/
    ├── index.html          # Main HTML file
    ├── style.css           # Styling
    └── script.js           # Frontend logic
```

## Prerequisites

- Python 3.8+
- Supabase account (free tier available)
- A code editor (VS Code recommended)

## Setup Instructions

### 1. Supabase Setup

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Create a new table named `items` with these columns:
   - `id` (int, primary key, auto-increment)
   - `title` (text)
   - `description` (text)
   - `created_at` (timestamp, default: now())
   - `updated_at` (timestamp, nullable)

3. Copy your project URL and API key from the Supabase dashboard

### 2. Backend Setup

#### Windows

1. Navigate to the backend folder:
```bash
cd crud_app\backend
```

2. Create virtual environment:
```bash
python -m venv venv
venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create `.env` file:
```bash
copy .env.example .env
```

5. Edit `.env` file and add your Supabase credentials:
```
SUPABASE_URL=your_supabase_url_here
SUPABASE_KEY=your_supabase_api_key_here
```

6. Run the backend server:
```bash
python app.py
```

The backend will run on `http://localhost:5000`

#### Mac/Linux

1. Navigate to the backend folder:
```bash
cd crud_app/backend
```

2. Create virtual environment:
```bash
python3 -m venv venv
source venv/bin/activate
```

3. Install dependencies:
```bash
pip install -r requirements.txt
```

4. Create `.env` file:
```bash
cp .env.example .env
```

5. Edit `.env` file and add your Supabase credentials

6. Run the backend server:
```bash
python app.py
```

### 3. Frontend Setup

1. Navigate to the frontend folder:
```bash
cd crud_app\frontend  # Windows
cd crud_app/frontend  # Mac/Linux
```

2. Open `index.html` in your browser or use a local server:

**Using Python (Windows/Mac/Linux)**:
```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`

**Using VS Code Live Server**:
- Install "Live Server" extension
- Right-click `index.html` → "Open with Live Server"

## API Endpoints

All endpoints expect JSON data and return JSON responses.

### Create Item
- **POST** `/api/items`
- Body: `{ "title": "string", "description": "string" }`

### Get All Items
- **GET** `/api/items`

### Get Single Item
- **GET** `/api/items/<id>`

### Update Item
- **PUT** `/api/items/<id>`
- Body: `{ "title": "string", "description": "string" }`

### Delete Item
- **DELETE** `/api/items/<id>`

### Health Check
- **GET** `/api/health`

## Usage

1. **Add Item**: Fill in the title and description form, click "Add Item"
2. **View Items**: Items are displayed on the right side in real-time
3. **Edit Item**: Click the "✏️ Edit" button on any item
4. **Delete Item**: Click the "🗑️ Delete" button (will ask for confirmation)

## Features

✅ Create new items
✅ Read and display all items
✅ Update existing items
✅ Delete items
✅ Real-time updates
✅ Responsive design
✅ Error handling
✅ Loading states
✅ Notifications

## Troubleshooting

### Backend not connecting
- Make sure the Flask server is running on port 5000
- Check the browser console for error messages
- Verify CORS is enabled (it is by default)

### Supabase connection error
- Double-check your SUPABASE_URL and SUPABASE_KEY
- Make sure the `items` table exists in your database
- Verify RLS (Row Level Security) policies if enabled

### Frontend not loading
- Check if you're serving the frontend on the correct port
- Clear browser cache (Ctrl+Shift+Delete)
- Check browser console for JavaScript errors

## Deactivating Virtual Environment

When done developing, deactivate the virtual environment:

**Windows**:
```bash
venv\Scripts\deactivate
```

**Mac/Linux**:
```bash
deactivate
```

## Next Steps

- Add authentication
- Add form validation
- Add search/filter functionality
- Add pagination
- Deploy to production (Heroku, Render, Vercel, etc.)

## License

This project is open source and available for educational purposes.
