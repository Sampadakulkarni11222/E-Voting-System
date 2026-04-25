# Secure E-Voting Web Application

A full-stack secure electronic voting system built with Node.js, Express, MongoDB, and Vanilla JavaScript. This project is designed for internship demonstrations and focuses on core security concepts like encryption, hashing, and token-based authentication.

## 🚀 How to Run the Project

### 1. Prerequisites
- **Node.js**: [Download here](https://nodejs.org/)
- **MongoDB**: [Download MongoDB Community Server](https://www.mongodb.com/try/download/community)

### 2. Setup
1. Open your terminal in the project folder.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Ensure MongoDB is running on your machine (default port 27017).

### 3. Start the Server
Run the following command:
```bash
npm start
```
The application will be live at: **http://localhost:3000**

---

## 🔒 Security Implementation Details

1. **Password Hashing (bcrypt)**:
   - We never store plain-text passwords. Before saving to MongoDB, passwords are "salted" and "hashed" using the `bcrypt` library. This ensures that even if the database is leaked, user passwords remain secure.

2. **JWT-Based Authentication**:
   - After a successful login, the server generates a JSON Web Token (JWT). The client stores this in `localStorage` and sends it in the `Authorization` header for protected routes (like `/api/vote`). This verifies the user's identity without needing session cookies.

3. **AES Vote Encryption (crypto-js)**:
   - To prevent "vote tampering" or "admin viewing" of individual votes in the database, the candidate ID is encrypted using the **AES-256** algorithm before being saved. Only the system with the secret key can decrypt the raw vote data.

4. **One-Vote Constraint**:
   - The `User` model includes a `hasVoted` boolean. Before a vote is processed, the server checks this flag. Once a vote is cast, the flag is set to `true` permanently for that user.

---

## 📁 Project Structure

```text
voting_sys/
├── client/                 # Frontend (HTML, CSS, JS)
│   ├── index.html          # Login Page
│   ├── register.html       # Registration Page
│   ├── vote.html           # Voting Interface
│   ├── admin.html          # Admin Panel
│   ├── style.css           # Glassmorphic Styling
│   └── app.js              # Frontend Logic & API calls
├── server/                 # Backend (Node.js & Express)
│   ├── models/             # Mongoose Schemas (User, Candidate, Vote)
│   ├── routes/             # API Endpoints (Auth, Vote, Admin)
│   ├── middleware/         # Auth protection middleware
│   ├── utils/              # Encryption utilities (AES)
│   ├── db.js               # MongoDB Connection
│   └── server.js           # Main Entry Point
├── package.json            # Dependencies & Scripts
└── README.md               # Documentation
```

---

## 💡 Common Interview Questions & Answers

**Q1: Why did you use JWT instead of Sessions?**
*A: JWT (JSON Web Tokens) are stateless. The server doesn't need to store session data in memory or a database, making it more scalable. It's also easier to use for cross-domain or mobile application integrations.*

**Q2: What is the benefit of AES encryption in a voting system?**
*A: It ensures data integrity and privacy. Even if an admin has access to the `votes` collection in MongoDB, they cannot see who voted for whom because the data is encrypted. It adds a layer of trust to the electronic system.*

**Q3: How does bcrypt prevent Rainbow Table attacks?**
*A: Bcrypt automatically uses a "Salt"—a random string added to the password before hashing. This ensures that two users with the same password will have different hashes, making pre-computed "Rainbow Tables" useless.*

**Q4: How do you handle unauthorized access to the voting route?**
*A: We use a custom middleware (`authMiddleware.js`). It extracts the token from the header, verifies it using a secret key, and only allows the request to proceed if the token is valid.*

**Q5: Why did you choose MongoDB for this project?**
*A: MongoDB is a NoSQL database that allows for flexible schema design. For a voting system, the document-based structure is efficient for storing user profiles and encrypted vote logs.*
