const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcrypt');
const TodoModel = require('./models/Todo');
const User = require('./models/User');

const app = express();
app.use(cors());
app.use(express.json());

// ---------- MongoDB Connection ----------
mongoose.connect('mongodb://127.0.0.1:27017/TODO')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

// ---------- TODOS ----------

// Add task
app.post('/add', async (req, res) => {
  try {
    const { task } = req.body;
    const todo = await TodoModel.create({ task });
    res.json(todo);
  } catch (err) {
    res.status(500).json({ error: 'Failed to add task' });
  }
});

// Get all tasks
app.get('/get', async (req, res) => {
  try {
    const todos = await TodoModel.find();
    res.json(todos);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch todos' });
  }
});

// Mark task done
app.put('/edit/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const todo = await TodoModel.findById(id);
    if (!todo) return res.status(404).json({ error: 'Todo not found' });
    todo.done = !todo.done;
    await todo.save();
    res.json(todo);
  } catch (err) {
    res.status(500).json({ error: 'Failed to edit todo' });
  }
});

// Update task text
app.put('/update/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { task } = req.body;
    const todo = await TodoModel.findByIdAndUpdate(id, { task }, { new: true });
    res.json(todo);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update todo' });
  }
});

// Delete task
app.delete('/delete/:id', async (req, res) => {
  try {
    const { id } = req.params;
    await TodoModel.findByIdAndDelete(id);
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete todo' });
  }
});

// ---------- USER AUTH ----------

// Signup
app.post('/signup', async (req, res) => {
  try {
    const { email, password } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ error: 'User already exists' });

    const user = new User({ email, password });
    await user.save();
    res.json({ message: 'Signup successful' });
  } catch (err) {
    res.status(500).json({ error: 'Signup failed' });
  }
});

// Login
app.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: 'Invalid credentials' });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ error: 'Invalid credentials' });

    res.json({ message: 'Login successful', email: user.email });
  } catch (err) {
    res.status(500).json({ error: 'Login failed' });
  }
});

// Update email
app.put('/update-email', async (req, res) => {
  try {
    const { email, newEmail } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const exists = await User.findOne({ email: newEmail });
    if (exists) return res.status(400).json({ error: 'Email already in use' });

    user.email = newEmail;
    await user.save();
    res.json({ message: 'Email updated successfully', email: newEmail });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update email' });
  }
});

// Update password
app.put('/update-password', async (req, res) => {
  try {
    const { email, oldPassword, newPassword, confirmPassword } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: 'User not found' });

    const match = await bcrypt.compare(oldPassword, user.password);
    if (!match) return res.status(400).json({ error: 'Old password is incorrect' });

    if (newPassword !== confirmPassword) return res.status(400).json({ error: 'Passwords do not match' });

    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.json({ message: 'Password updated successfully', email: user.email });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update password' });
  }
});

// ---------- Server ----------
const PORT = 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
