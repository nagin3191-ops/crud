#!/bin/bash

echo ""
echo "========================================"
echo "   Simple CRUD App - Backend Server"
echo "========================================"
echo ""

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "Creating virtual environment..."
    python3 -m venv venv
    echo "Virtual environment created!"
fi

# Activate virtual environment
echo "Activating virtual environment..."
source venv/bin/activate

# Install/update dependencies
echo "Installing dependencies..."
pip install -r requirements.txt

# Create .env file if it doesn't exist
if [ ! -f ".env" ]; then
    echo "Creating .env file from template..."
    cp .env.example .env
    echo ""
    echo "⚠️  Important: Edit the .env file and add your Supabase credentials!"
    echo ""
fi

# Run the Flask app
echo ""
echo "✅ Starting Flask server..."
echo ""
echo "Backend is running at: http://localhost:5000"
echo ""
python app.py
