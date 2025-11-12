import express from "express";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();
const app = express();
app.use(express.json());

// -----------------------------
// 1️⃣ Hardcoded user (for demo)
// -----------------------------
const user = {
  id: 1,
  username: "testuser",
  password: "password123"
};

// Secret key for JWT (can also be in .env)
const JWT_SECRET = process.env.JWT_SECRET || "mysecretkey";

// -----------------------------
// 2️⃣ LOGIN ROUTE - Generates JWT
// -----------------------------
app.post("/login", (req, res) => {
  const { username, password } = req.body;

  // Simple authentication check
  if (username !== user.username || password !== user.password) {
    return res.status(401).json({ message: "Invalid username or password" });
  }

  // Create a JWT token
  const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, {
    expiresIn: "1h",
  });

  res.json({ message: "Login successful", token });
});

// -----------------------------
// 3️⃣ JWT VERIFICATION MIDDLEWARE
// -----------------------------
const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(403).json({ message: "No token provided" });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // store decoded user info
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};

// -----------------------------
// 4️⃣ PROTECTED ROUTE
// -----------------------------
app.get("/protected", verifyToken, (req, res) => {
  res.json({
    message: `Welcome ${req.user.username}! You have accessed a protected route.`,
  });
});

// -----------------------------
// 5️⃣ DEFAULT PUBLIC ROUTE
// -----------------------------
app.get("/", (req, res) => {
  res.send("✅ JWT Protected Routes API is running!");
});

// -----------------------------
// 6️⃣ SERVER SETUP
// -----------------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`)
);

// -----------------------------
// 7️⃣ EXPORT FOR VERCEL DEPLOYMENT
// -----------------------------
export default app;
