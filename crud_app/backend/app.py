from flask import Flask, request, jsonify
from flask_cors import CORS
from supabase import create_client, Client
from dotenv import load_dotenv
import os
from datetime import datetime

# Load environment variables
load_dotenv()

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# Base route to prevent 404 on index
@app.route("/", methods=["GET"])
def index():
    return jsonify({
        "status": "online",
        "message": "Welcome to the CRUD App API! The backend is running successfully.",
        "endpoints": {
            "health_check": "/api/health",
            "items": "/api/items"
        }
    }), 200

# Initialize Supabase client
SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY")
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# Table name
TABLE_NAME = "items"


# CREATE - Add new item
@app.route("/api/items", methods=["POST"])
def create_item():
    try:
        data = request.json
        
        if not data.get("title") or not data.get("description"):
            return jsonify({"error": "Title and description are required"}), 400
        
        new_item = {
            "title": data.get("title"),
            "description": data.get("description"),
            "created_at": datetime.now().isoformat()
        }
        
        response = supabase.table(TABLE_NAME).insert(new_item).execute()
        
        return jsonify({
            "message": "Item created successfully",
            "data": response.data
        }), 201
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# READ - Get all items
@app.route("/api/items", methods=["GET"])
def get_items():
    try:
        response = supabase.table(TABLE_NAME).select("*").order("created_at", desc=True).execute()
        return jsonify(response.data), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# READ - Get single item by ID
@app.route("/api/items/<int:item_id>", methods=["GET"])
def get_item(item_id):
    try:
        response = supabase.table(TABLE_NAME).select("*").eq("id", item_id).execute()
        
        if not response.data:
            return jsonify({"error": "Item not found"}), 404
        
        return jsonify(response.data[0]), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# UPDATE - Update an item
@app.route("/api/items/<int:item_id>", methods=["PUT"])
def update_item(item_id):
    try:
        data = request.json
        
        # Check if item exists
        check_response = supabase.table(TABLE_NAME).select("*").eq("id", item_id).execute()
        if not check_response.data:
            return jsonify({"error": "Item not found"}), 404
        
        update_data = {
            "title": data.get("title"),
            "description": data.get("description"),
            "updated_at": datetime.now().isoformat()
        }
        
        response = supabase.table(TABLE_NAME).update(update_data).eq("id", item_id).execute()
        
        return jsonify({
            "message": "Item updated successfully",
            "data": response.data
        }), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# DELETE - Delete an item
@app.route("/api/items/<int:item_id>", methods=["DELETE"])
def delete_item(item_id):
    try:
        # Check if item exists
        check_response = supabase.table(TABLE_NAME).select("*").eq("id", item_id).execute()
        if not check_response.data:
            return jsonify({"error": "Item not found"}), 404
        
        response = supabase.table(TABLE_NAME).delete().eq("id", item_id).execute()
        
        return jsonify({"message": "Item deleted successfully"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500


# Health check endpoint
@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({"status": "Backend is running!"}), 200


if __name__ == "__main__":
    app.run(debug=True, port=5000)
