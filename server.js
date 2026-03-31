const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

const SECRET = "funfair_secret";

// DB connect
mongoose.connect('mongodb://127.0.0.1:27017/funfair');

// Model
const User = mongoose.model('User', {
  name: String,
  email: String,
  password: String,
  phone: String
});

// REGISTER
app.post('/register', async (req, res) => {
  const hashed = await bcrypt.hash(req.body.password, 10);

  const user = new User({
    ...req.body,
    password: hashed
  });

  await user.save();
  res.send("Registered");
});

// LOGIN
app.post('/login', async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) return res.send("User not found");

  const match = await bcrypt.compare(req.body.password, user.password);
  if (!match) return res.send("Wrong password");

  const token = jwt.sign({ id: user._id }, SECRET);

  res.send({ token, user });
});

// SERVER
app.listen(5000, () => console.log("Server running"));