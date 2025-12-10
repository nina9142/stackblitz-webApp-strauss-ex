const express = require("express");
const bcrypt = require("bcryptjs");
const { findByEmail } = require("../data/users");
const { generateAccessToken } = require("../security/jwt");

const authRouter = express.Router();

authRouter.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  const user = findByEmail(email);
  if (!user || !user.isActive) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const accessToken = generateAccessToken(user);

  res.json({
    accessToken,
    user: { id: user.id, email: user.email, role: user.role }
  });
});

module.exports = { authRouter };
