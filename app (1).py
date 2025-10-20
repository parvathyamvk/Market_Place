from flask import Flask, request, jsonify
from flask_cors import CORS
import mysql.connector

app = Flask(__name__)
CORS(app)  # Allow frontend JS to call API

# Connect to MySQL
db = mysql.connector.connect(
    host="localhost",
    user="root",        # change if needed
    password="root",    # change if needed
)
cursor = db.cursor()

# Create database if not exists
cursor.execute("CREATE DATABASE IF NOT EXISTS campus_marketplace")
cursor.execute("USE campus_marketplace")

# Create tables
cursor.execute("""
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255),
    email VARCHAR(255) UNIQUE,
    contact VARCHAR(50)
)
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS items (
    id INT AUTO_INCREMENT PRIMARY KEY,
    seller_name VARCHAR(255),
    seller_email VARCHAR(255),
    seller_contact VARCHAR(50),
    name VARCHAR(255),
    price VARCHAR(50),
    image LONGTEXT
)
""")

cursor.execute("""
CREATE TABLE IF NOT EXISTS requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    requester_email VARCHAR(255),
    item_name VARCHAR(255)
)
""")
db.commit()

# ---------------- SIGNUP ----------------
@app.route("/signup", methods=["POST"])
def signup():
    data = request.get_json()
    name = data.get("name")
    email = data.get("email")
    contact = data.get("contact")
    try:
        cursor.execute("INSERT IGNORE INTO users (name, email, contact) VALUES (%s, %s, %s)",
                       (name, email, contact))
        db.commit()
        return jsonify({"message": "User registered successfully"})
    except Exception as e:
        return jsonify({"message": str(e)}), 500

# ---------------- ADD ITEM ----------------
@app.route("/add_item", methods=["POST"])
def add_item():
    data = request.get_json()
    cursor.execute("""
        INSERT INTO items (seller_name, seller_email, seller_contact, name, price, image)
        VALUES (%s, %s, %s, %s, %s, %s)
    """, (
        data["sellerName"], data["sellerEmail"], data["sellerContact"],
        data["name"], data["price"], data["image"]
    ))
    db.commit()
    return jsonify({"message": "Item added successfully"})

# ---------------- GET ITEMS ----------------
@app.route("/items", methods=["GET"])
def get_items():
    cursor.execute("SELECT id, seller_name, seller_email, seller_contact, name, price, image FROM items")
    rows = cursor.fetchall()
    items = []
    for row in rows:
        items.append({
            "id": row[0],
            "seller_name": row[1],
            "seller_email": row[2],
            "seller_contact": row[3],
            "name": row[4],
            "price": row[5],
            "image": row[6]
        })
    return jsonify(items)

# ---------------- DELETE ITEM ----------------
@app.route("/delete_item/<int:item_id>", methods=["DELETE"])
def delete_item(item_id):
    cursor.execute("DELETE FROM items WHERE id = %s", (item_id,))
    db.commit()
    return jsonify({"message": "Item deleted successfully"})

# ---------------- ADD REQUEST ----------------
@app.route("/add_request", methods=["POST"])
def add_request():
    data = request.get_json()
    cursor.execute("INSERT INTO requests (requester_email, item_name) VALUES (%s, %s)",
                   (data["requesterEmail"], data["itemName"]))
    db.commit()
    return jsonify({"message": "Request added successfully"})

if __name__ == "__main__":
    app.run(debug=True)
