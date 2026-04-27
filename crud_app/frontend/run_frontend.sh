#!/bin/bash

echo ""
echo "========================================"
echo "   Simple CRUD App - Frontend Server"
echo "========================================"
echo ""
echo "Starting frontend server on http://localhost:8000"
echo "Press Ctrl+C to stop the server"
echo ""

python3 -m http.server 8000
