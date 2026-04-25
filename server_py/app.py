from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from pymongo import MongoClient
from bson import ObjectId
import jwt
import bcrypt
import os
import base64
import re
import random
import string
from Crypto.Cipher import AES
from Crypto.Util.Padding import pad, unpad
from datetime import datetime, timedelta
from functools import wraps

app = Flask(__name__, static_folder="../client")
CORS(app)

# Database Setup
client = MongoClient("mongodb://127.0.0.1:27017/")
db = client['evoting_py']
voters_col = db['voters']  # SEPARATE COLLECTION FOR VOTERS
admins_col = db['admins']  # SEPARATE COLLECTION FOR ADMINS
candidates_col = db['candidates']
votes_col = db['votes']

SECRET_KEY = "secret_key_123"
AES_KEY = b"mysecurekey12345"

# --- UTILS ---
def encrypt_vote(data):
    cipher = AES.new(AES_KEY, AES.MODE_ECB)
    ct_bytes = cipher.encrypt(pad(data.encode(), AES.block_size))
    return base64.b64encode(ct_bytes).decode('utf-8')

def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        token = request.headers.get('Authorization')
        if not token: return jsonify({'message': 'Token is missing'}), 401
        try:
            data = jwt.decode(token, SECRET_KEY, algorithms=["HS256"])
            request.user = data
        except: return jsonify({'message': 'Token is invalid'}), 401
        return f(*args, **kwargs)
    return decorated

# --- AUTH ROUTES ---
@app.route('/api/auth/register', methods=['POST'])
def register():
    data = request.json
    try:
        # Check for duplicate Voter ID or Email in voters collection
        if voters_col.find_one({"$or": [{"email": data['email']}, {"voterId": data['voterId']}]}):
            return jsonify({"message": "Error: Voter with this Email or Voter ID already exists"}), 400

        age = int(data['age'])
        if age < 18: return jsonify({"message": "You must be 18+ to register"}), 400
        if data['nationality'].strip().lower() != "indian": return jsonify({"message": "Only Indian citizens allowed"}), 400
        
        hashed = bcrypt.hashpw(data['password'].encode('utf-8'), bcrypt.gensalt())
        voters_col.insert_one({
            "name": data['name'], "username": data['email'], "email": data['email'],
            "mobile": data['mobile'], "age": age, "nationality": data['nationality'],
            "voterId": data['voterId'], "password": hashed, "role": "voter", "hasVoted": False
        })
        return jsonify({"message": "Voter Registered Successfully"}), 201
    except Exception as e: return jsonify({"message": str(e)}), 500

@app.route('/api/auth/login', methods=['POST'])
def login():
    data = request.json
    # Search only in Voters collection
    user = voters_col.find_one({"username": data['username']})
    if user and bcrypt.checkpw(data['password'].encode('utf-8'), user['password']):
        token = jwt.encode({'id': str(user['_id']), 'role': user['role'], 'exp': datetime.utcnow() + timedelta(hours=24)}, SECRET_KEY)
        return jsonify({"token": token, "role": user['role']})
    return jsonify({"message": "Invalid Voter Credentials"}), 401

@app.route('/api/auth/admin/login', methods=['POST'])
def admin_login():
    data = request.json
    # Search only in Admins collection
    user = admins_col.find_one({"username": data['username']})
    if user and bcrypt.checkpw(data['password'].encode('utf-8'), user['password']):
        token = jwt.encode({'id': str(user['_id']), 'role': user['role'], 'exp': datetime.utcnow() + timedelta(hours=24)}, SECRET_KEY)
        return jsonify({"token": token, "role": user['role']})
    return jsonify({"message": "Invalid Admin Credentials"}), 401

@app.route('/api/auth/reset-password', methods=['POST'])
def reset_password():
    data = request.json
    # Verify Voter ID and Email match
    user = voters_col.find_one({"email": data['email'], "voterId": data['voterId']})
    if not user:
        return jsonify({"message": "Error: Voter ID and Email do not match our records"}), 404
    
    # Hash the new password
    hashed = bcrypt.hashpw(data['newPassword'].encode('utf-8'), bcrypt.gensalt())
    
    # Update the record
    voters_col.update_one({"_id": user['_id']}, {"$set": {"password": hashed}})
    
    return jsonify({"message": "Password Reset Successfully! You can now login with your new password."})

# --- ADMIN ROUTES ---
@app.route('/api/admin/candidate', methods=['POST'])
@token_required
def add_candidate():
    if request.user['role'] != 'admin': return jsonify({"message": "Admin only"}), 403
    data = request.json
    
    # Check for duplicate Candidate (Same name and party)
    if candidates_col.find_one({"name": data['name'], "party": data['party']}):
        return jsonify({"message": "Error: This candidate is already registered for this party"}), 400

    # Age check (Min 25 for candidates)
    try:
        age = int(data.get('age', 0))
        if age < 25:
            return jsonify({"message": "Error: Candidate must be at least 25 years old"}), 400
    except ValueError:
        return jsonify({"message": "Invalid age format"}), 400

    cand_id = "CAND-" + ''.join(random.choices(string.digits, k=6))
    candidates_col.insert_one({
        "name": data['name'], "party": data['party'], "age": int(data['age']),
        "gender": data.get('gender', 'Other'), "candidateId": cand_id,
        "constituency": data['constituency'], "votes": 0
    })
    return jsonify({"message": f"Candidate added with ID: {cand_id}"}), 201

@app.route('/api/admin/results', methods=['GET'])
def get_results():
    candidates = list(candidates_col.find())
    for c in candidates: c['_id'] = str(c['_id'])
    return jsonify(candidates)

# --- VOTING ---
@app.route('/api/vote', methods=['POST'])
@token_required
def cast_vote():
    if request.user['role'] == 'admin': return jsonify({"message": "Admins cannot vote"}), 403
    
    # Check in Voters collection
    user = voters_col.find_one({"_id": ObjectId(request.user['id'])})
    if not user or user.get('hasVoted'): return jsonify({"message": "Already voted or User not found"}), 400
    
    candidate_id = request.json['candidateId']
    encrypted = encrypt_vote(candidate_id)
    votes_col.insert_one({"encryptedVote": encrypted})
    candidates_col.update_one({"_id": ObjectId(candidate_id)}, {"$inc": {"votes": 1}})
    voters_col.update_one({"_id": ObjectId(request.user['id'])}, {"$set": {"hasVoted": True}})
    return jsonify({"message": "Vote casted successfully"})

@app.route('/')
def serve_index(): return send_from_directory(app.static_folder, 'index.html')
@app.route('/<path:path>')
def serve_static(path): return send_from_directory(app.static_folder, path)

if __name__ == '__main__':
    # Seed Admin in Admin-only collection
    if not admins_col.find_one({"username": "admin"}):
        hashed = bcrypt.hashpw("admin123".encode('utf-8'), bcrypt.gensalt())
        admins_col.insert_one({"username": "admin", "password": hashed, "role": "admin"})
    app.run(port=5000, debug=True)
