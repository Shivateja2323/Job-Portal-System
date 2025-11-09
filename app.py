# app.py

from flask import Flask, redirect, request, jsonify, render_template, url_for
import pymysql
app = Flask(__name__)

# MySQL database connection
db = pymysql.connect(
  host="localhost",
  user="root",
  password="Teja@2323",
  database="job_portal"
)

@app.route("/")
def home():
  return render_template("home.html")

@app.route("/register", methods=["GET", "POST"])
def register():
  if request.method == "POST":
    data = request.form
    userType = data["userType"]
    username = data["username"]
    email = data["email"]
    password = data["password"]
    # Insert user into database
    cursor = db.cursor()
    cursor.execute("INSERT INTO users (userType, username, email, password) VALUES (%s, %s, %s, %s)", (userType, username, email, password))
    db.commit()
    return jsonify({"success": True})
  return render_template("register.html")

@app.route("/login", methods=["GET", "POST"])
def login():
  if request.method == "POST":
    data = request.form
    username = data["username"]
    password = data["password"]
    # Check if user exists in database
    cursor = db.cursor()
    cursor.execute("SELECT * FROM users WHERE username = %s AND password = %s", (username, password))
    user = cursor.fetchone()
    if user:
      if user[1] == "applicant":
        return redirect(url_for("applicant_dashboard"))
      elif user[1] == "company":
        return redirect(url_for("company_dashboard"))
    return jsonify({"success": False})
  return render_template("login.html")

@app.route("/logout", methods=["POST"])
def logout():
  # Clear user session
  return jsonify({"success": True})

@app.route("/applicant-dashboard")
def applicant_dashboard():
  return render_template("applicant-dashboard.html")

@app.route("/company-dashboard")
def company_dashboard():
  return render_template("company-dashboard.html")

if __name__ == "_main_":
  app.run(debug=True)
