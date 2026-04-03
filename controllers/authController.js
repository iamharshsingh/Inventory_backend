const db = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const JWT_SECRET = 'inventtrack_secret_key_2024'; // ✅ keep this secret

// SIGNUP
exports.signup = (req, res) => {
  const { username, email, mobile, password } = req.body;

  // check if email already exists
  db.query('SELECT * FROM auth_users WHERE email = ?', [email], (err, result) => {
    if (err) return res.status(500).json({ message: 'DB error' });

    if (result.length > 0) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    // hash password
    const hashedPassword = bcrypt.hashSync(password, 10);

    const sql = `
      INSERT INTO auth_users (username, email, mobile, password)
      VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [username, email, mobile, hashedPassword], (err, result) => {
      if (err) return res.status(500).json({ message: 'Signup failed', error: err });
      res.status(201).json({ message: 'Account created successfully ✅' });
    });
  });
};

// LOGIN
exports.login = (req, res) => {
  const { identifier, password } = req.body;

  // find by email OR mobile
  const sql = `SELECT * FROM auth_users WHERE email = ? OR mobile = ?`;

  db.query(sql, [identifier, identifier], (err, result) => {
    if (err) return res.status(500).json({ message: 'DB error' });

    if (result.length === 0) {
      return res.status(401).json({ message: 'User not found' });
    }

    const user = result[0];

    // compare password
    const isMatch = bcrypt.compareSync(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid password' });
    }

    // generate JWT token
    const token = jwt.sign(
      { id: user.id, email: user.email },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      message: 'Login successful ✅',
      token,
      user: {
        id:       user.id,
        username: user.username,
        email:    user.email,
        mobile:   user.mobile
      }
    });
  });
};