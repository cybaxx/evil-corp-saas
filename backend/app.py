import os
import bcrypt
import psycopg2
import psycopg2.extras
from flask import Flask, request, jsonify, session
from functools import wraps

app = Flask(__name__)
app.secret_key = os.environ.get("SECRET_KEY", "fsociety-5-9-key")

@app.after_request
def add_cors(response):
    response.headers["Access-Control-Allow-Origin"] = request.headers.get("Origin", "*")
    response.headers["Access-Control-Allow-Credentials"] = "true"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    response.headers["Access-Control-Allow-Methods"] = "GET,POST,PUT,DELETE,OPTIONS"
    return response


def get_db():
    conn = psycopg2.connect(
        host=os.environ.get("DB_HOST", "db"),
        port=os.environ.get("DB_PORT", "5432"),
        dbname=os.environ.get("DB_NAME", "ecorp"),
        user=os.environ.get("DB_USER", "ecorp"),
        password=os.environ.get("DB_PASS", "fsociety"),
    )
    return conn


def login_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        if "user_id" not in session:
            return jsonify({"error": "Unauthorized"}), 401
        return f(*args, **kwargs)

    return decorated


@app.route("/api/auth/login", methods=["POST"])
def login():
    data = request.get_json()
    username = data.get("username", "").strip()
    password = data.get("password", "")

    if not username or not password:
        return jsonify({"error": "Username and password required"}), 400

    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT id, username, password_hash, role FROM users WHERE username = %s", (username,))
    user = cur.fetchone()
    cur.close()
    conn.close()

    if user and bcrypt.checkpw(password.encode(), user["password_hash"].encode()):
        session["user_id"] = user["id"]
        session["username"] = user["username"]
        session["role"] = user["role"]
        return jsonify({"message": "Login successful", "user": {"id": user["id"], "username": user["username"], "role": user["role"]}})
    return jsonify({"error": "Invalid credentials"}), 401


@app.route("/api/auth/logout", methods=["POST"])
def logout():
    session.clear()
    return jsonify({"message": "Logged out"})


@app.route("/api/auth/me", methods=["GET"])
@login_required
def me():
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT id, username, email, role FROM users WHERE id = %s", (session["user_id"],))
    user = cur.fetchone()
    cur.close()
    conn.close()
    return jsonify({"user": user})


@app.route("/api/records", methods=["GET"])
@login_required
def list_records():
    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute("SELECT * FROM records WHERE user_id = %s ORDER BY created_at DESC", (session["user_id"],))
    records = cur.fetchall()
    cur.close()
    conn.close()
    return jsonify({"records": records})


@app.route("/api/records", methods=["POST"])
@login_required
def create_record():
    data = request.get_json()
    title = data.get("title", "").strip()
    description = data.get("description", "").strip()
    status = data.get("status", "active")

    if not title:
        return jsonify({"error": "Title required"}), 400

    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute(
        "INSERT INTO records (user_id, title, description, status) VALUES (%s, %s, %s, %s) RETURNING *",
        (session["user_id"], title, description, status),
    )
    record = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()
    return jsonify({"record": record}), 201


@app.route("/api/records/<int:record_id>", methods=["PUT"])
@login_required
def update_record(record_id):
    data = request.get_json()
    title = data.get("title", "").strip()
    description = data.get("description", "").strip()
    status = data.get("status", "active")

    conn = get_db()
    cur = conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)
    cur.execute(
        "UPDATE records SET title = %s, description = %s, status = %s, updated_at = CURRENT_TIMESTAMP WHERE id = %s AND user_id = %s RETURNING *",
        (title, description, status, record_id, session["user_id"]),
    )
    record = cur.fetchone()
    conn.commit()
    cur.close()
    conn.close()

    if not record:
        return jsonify({"error": "Record not found"}), 404
    return jsonify({"record": record})


@app.route("/api/records/<int:record_id>", methods=["DELETE"])
@login_required
def delete_record(record_id):
    conn = get_db()
    cur = conn.cursor()
    cur.execute("DELETE FROM records WHERE id = %s AND user_id = %s", (record_id, session["user_id"]))
    conn.commit()
    affected = cur.rowcount
    cur.close()
    conn.close()

    if affected == 0:
        return jsonify({"error": "Record not found"}), 404
    return jsonify({"message": "Record deleted"})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
