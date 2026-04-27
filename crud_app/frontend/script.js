// API Configuration
const API_BASE_URL = "http://localhost:5000/api";

// DOM Elements
const itemForm = document.getElementById("itemForm");
const titleInput = document.getElementById("title");
const descriptionInput = document.getElementById("description");
const itemsList = document.getElementById("itemsList");
const loadingSpinner = document.getElementById("loadingSpinner");
const notification = document.getElementById("notification");
const editModal = document.getElementById("editModal");
const editForm = document.getElementById("editForm");
const closeModal = document.querySelector(".close");

let currentEditingItemId = null;

// Event Listeners
itemForm.addEventListener("submit", handleCreateItem);
editForm.addEventListener("submit", handleUpdateItem);
closeModal.addEventListener("click", closeEditModal);
window.addEventListener("click", (e) => {
    if (e.target === editModal) {
        closeEditModal();
    }
});

// Initialize app
document.addEventListener("DOMContentLoaded", () => {
    loadItems();
});

// CRUD Operations

// CREATE - Add new item
async function handleCreateItem(e) {
    e.preventDefault();

    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();

    if (!title || !description) {
        showNotification("Please fill in all fields", "error");
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/items`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ title, description }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || "Failed to create item");
        }

        showNotification("Item created successfully!", "success");
        itemForm.reset();
        loadItems();
    } catch (error) {
        console.error("Error creating item:", error);
        showNotification(error.message || "Failed to create item", "error");
    }
}

// READ - Load all items
async function loadItems() {
    try {
        showSpinner(true);
        const response = await fetch(`${API_BASE_URL}/items`);

        if (!response.ok) {
            throw new Error("Failed to load items");
        }

        const items = await response.json();
        displayItems(items);
        showSpinner(false);
    } catch (error) {
        console.error("Error loading items:", error);
        showNotification("Failed to load items", "error");
        showSpinner(false);
    }
}

// Display items on page
function displayItems(items) {
    if (items.length === 0) {
        itemsList.innerHTML =
            '<p class="no-items">No items yet. Add one to get started!</p>';
        return;
    }

    itemsList.innerHTML = items
        .map(
            (item) => `
        <div class="item">
            <h3>${escapeHtml(item.title)}</h3>
            <p>${escapeHtml(item.description)}</p>
            <div class="item-date">
                Created: ${new Date(item.created_at).toLocaleString()}
            </div>
            <div class="item-actions">
                <button class="btn btn-edit" onclick="openEditModal(${item.id}, '${escapeHtml(
                item.title
            ).replace(/'/g, "\\'")}', '${escapeHtml(item.description).replace(
                /'/g,
                "\\'"
            )}')">
                    ✏️ Edit
                </button>
                <button class="btn btn-delete" onclick="handleDeleteItem(${item.id})">
                    🗑️ Delete
                </button>
            </div>
        </div>
    `
        )
        .join("");
}

// UPDATE - Open edit modal
function openEditModal(id, title, description) {
    currentEditingItemId = id;
    document.getElementById("editTitle").value = title;
    document.getElementById("editDescription").value = description;
    editModal.classList.remove("hidden");
}

// Close edit modal
function closeEditModal() {
    editModal.classList.add("hidden");
    currentEditingItemId = null;
    editForm.reset();
}

// UPDATE - Handle item update
async function handleUpdateItem(e) {
    e.preventDefault();

    if (!currentEditingItemId) {
        showNotification("No item selected for editing", "error");
        return;
    }

    const title = document.getElementById("editTitle").value.trim();
    const description = document.getElementById("editDescription").value.trim();

    if (!title || !description) {
        showNotification("Please fill in all fields", "error");
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/items/${currentEditingItemId}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ title, description }),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || "Failed to update item");
        }

        showNotification("Item updated successfully!", "success");
        closeEditModal();
        loadItems();
    } catch (error) {
        console.error("Error updating item:", error);
        showNotification(error.message || "Failed to update item", "error");
    }
}

// DELETE - Delete item
async function handleDeleteItem(id) {
    if (!confirm("Are you sure you want to delete this item?")) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/items/${id}`, {
            method: "DELETE",
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || "Failed to delete item");
        }

        showNotification("Item deleted successfully!", "success");
        loadItems();
    } catch (error) {
        console.error("Error deleting item:", error);
        showNotification(error.message || "Failed to delete item", "error");
    }
}

// Utility Functions

// Show/hide loading spinner
function showSpinner(show) {
    if (show) {
        loadingSpinner.classList.remove("hidden");
    } else {
        loadingSpinner.classList.add("hidden");
    }
}

// Show notification
function showNotification(message, type = "info") {
    notification.textContent = message;
    notification.className = `notification ${type}`;
    notification.classList.remove("hidden");

    setTimeout(() => {
        notification.classList.add("hidden");
    }, 3000);
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

// Check backend connection
async function checkBackendConnection() {
    try {
        const response = await fetch(`${API_BASE_URL}/health`);
        if (!response.ok) {
            console.warn("Backend health check failed");
        }
    } catch (error) {
        console.error(
            "Cannot connect to backend. Make sure the Flask server is running on port 5000.",
            error
        );
        showNotification(
            "⚠️ Cannot connect to backend. Is the server running?",
            "error"
        );
    }
}

// Check connection on load
checkBackendConnection();
