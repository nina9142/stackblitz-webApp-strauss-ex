const bcrypt = require("bcryptjs");

const users = [
  {
    id: "1",
    email: "admin@example.com",
    passwordHash: bcrypt.hashSync("admin123", 10),
    role: "admin",
    isActive: true
  },
  {
    id: "2",
    email: "customer@example.com",
    passwordHash: bcrypt.hashSync("customer123", 10),
    role: "customer",
    isActive: true
  }
];

function findByEmail(email) {
  return users.find((u) => u.email === email);
}

module.exports = { users, findByEmail };
