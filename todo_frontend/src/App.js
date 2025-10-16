import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BsCircleFill, BsFillCheckCircleFill, BsFillTrashFill, BsPencil } from 'react-icons/bs';
import './App.css';

function App() {
  // ---------- Auth / Page State ----------
  const [page, setPage] = useState('login'); // 'login', 'signup', 'home', 'profile'
  const [user, setUser] = useState({ email: '' });

  // ---------- Form State ----------
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [todos, setTodos] = useState([]);
  const [task, setTask] = useState('');
  const [updatetask, setUpdatetask] = useState('');
  const [taskid, setTaskid] = useState('');

  const [newEmail, setNewEmail] = useState('');
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // ---------- Effect to load user from localStorage ----------
  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem('user'));
    if (userData) {
      setUser(userData);
      setPage('home');
      fetchTodos();
    }
  }, []);

  // ---------- Auth Handlers ----------
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/login', { email, password });
      localStorage.setItem('user', JSON.stringify({ email: res.data.email }));
      setUser({ email: res.data.email });
      setEmail('');
      setPassword('');
      setPage('home');
      fetchTodos();
    } catch (err) {
      alert(err.response?.data?.error || 'Login failed');
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    try {
      await axios.post('http://localhost:5000/signup', { email, password });
      alert('Signup successful! Login now.');
      setEmail('');
      setPassword('');
      setPage('login');
    } catch (err) {
      alert(err.response?.data?.error || 'Signup failed');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser({ email: '' });
    setPage('login');
  };

  // ---------- Todo Handlers ----------
  const fetchTodos = async () => {
    try {
      const res = await axios.get('http://localhost:5000/get');
      setTodos(res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const addTask = async () => {
    if (!task) return;
    try {
      const res = await axios.post('http://localhost:5000/add', { task });
      setTodos([...todos, res.data]);
      setTask('');
    } catch (err) {
      console.log(err);
    }
  };

  const editTask = async (id) => {
    try {
      await axios.put(`http://localhost:5000/edit/${id}`);
      const updatedTodos = todos.map(todo => todo._id === id ? { ...todo, done: !todo.done } : todo);
      setTodos(updatedTodos);
    } catch (err) {
      console.log(err);
    }
  };

  const updateTask = async (id, updatedTask) => {
    try {
      await axios.put(`http://localhost:5000/update/${id}`, { task: updatedTask });
      const updatedTodos = todos.map(todo => todo._id === id ? { ...todo, task: updatedTask } : todo);
      setTodos(updatedTodos);
      setTaskid('');
      setUpdatetask('');
    } catch (err) {
      console.log(err);
    }
  };

  const deleteTask = async (id) => {
    try {
      await axios.delete(`http://localhost:5000/delete/${id}`);
      setTodos(todos.filter(todo => todo._id !== id));
    } catch (err) {
      console.log(err);
    }
  };

  // ---------- Profile Handlers ----------
  const handleEmailUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.put('http://localhost:5000/update-email', { email: user.email, newEmail });
      setUser({ email: res.data.email });
      localStorage.setItem('user', JSON.stringify({ email: res.data.email }));
      setNewEmail('');
      alert(res.data.message);
    } catch (err) {
      alert(err.response?.data?.error || 'Email update failed');
    }
  };

  const handlePasswordUpdate = async (e) => {
  e.preventDefault();
  try {
    const res = await axios.put('http://localhost:5000/update-password', {
      email: user.email,
      oldPassword,
      newPassword,
      confirmPassword
    });

    alert(res.data.message);

    // Update localStorage with new password info if needed
    const updatedUser = { ...user }; // email stays same
    localStorage.setItem('user', JSON.stringify(updatedUser));

    setOldPassword('');
    setNewPassword('');
    setConfirmPassword('');
  } catch (err) {
    alert(err.response?.data?.error || 'Password update failed');
  }
};


  // ---------- Page Rendering ----------
  if (page === 'login') {
    return (
      <main>
        <div className="auth-container">
          <h2>Login</h2>
          <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
          <button onClick={handleLogin}>Login</button>
          <p>Don't have an account? <span style={{color:'yellow',cursor:'pointer'}} onClick={()=>setPage('signup')}>Signup</span></p>
        </div>
      </main>
    );
  }

  if (page === 'signup') {
    return (
      <main>
        <div className="auth-container">
          <h2>Signup</h2>
          <input type="email" placeholder="Email" value={email} onChange={e => setEmail(e.target.value)} />
          <input type="password" placeholder="Password" value={password} onChange={e => setPassword(e.target.value)} />
          <button onClick={handleSignup}>Signup</button>
          <p>Already have an account? <span style={{color:'yellow',cursor:'pointer'}} onClick={()=>setPage('login')}>Login</span></p>
        </div>
      </main>
    );
  }

  if (page === 'profile') {
    return (
      <main>
        <button className="logout-btn" onClick={handleLogout}>Logout</button>
        <h2>Hello, {user.email}</h2>
        <button onClick={()=>setPage('home')}>Back to Home</button>

        <div className="profile-section">
          <h3>Profile</h3>

          <form onSubmit={handleEmailUpdate}>
            <label>Change Email:</label>
            <input type="email" placeholder={user.email} value={newEmail} onChange={e=>setNewEmail(e.target.value)} required/>
            <button type="submit">Update Email</button>
          </form>

          <form onSubmit={handlePasswordUpdate}>
            <label>Change Password:</label>
            <input type="password" placeholder="Old Password" value={oldPassword} onChange={e=>setOldPassword(e.target.value)} required/>
            <input type="password" placeholder="New Password" value={newPassword} onChange={e=>setNewPassword(e.target.value)} required/>
            <input type="password" placeholder="Confirm New Password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} required/>
            <button type="submit">Update Password</button>
          </form>
        </div>
      </main>
    );
  }

  // Home Page
  return (
    <main>
      <button className="logout-btn" onClick={handleLogout}>Logout</button>
      <h2>Hello, {user.email}</h2>
      <button onClick={()=>setPage('profile')}>Profile</button>

      {/* Add Todo */}
      <div className="create-form">
        <input type="text" placeholder="Add task..." value={task} onChange={e=>setTask(e.target.value)} />
        <button className="add-btn" onClick={addTask}>Add</button>
      </div>

      {/* Todos */}
      {todos.length === 0 ? <div>No tasks found</div> : todos.map(todo => (
        <div className="task" key={todo._id}>
          <div className="checkbox">
            {todo.done ? <BsFillCheckCircleFill className="icon" /> :
              <BsCircleFill className="icon" onClick={()=>editTask(todo._id)} />}
            {taskid === todo._id ?
              <input type="text" value={updatetask} onChange={e=>setUpdatetask(e.target.value)} />
              : <p className={todo.done ? 'through' : 'normal'}>{todo.task}</p>}
          </div>
          <div>
            <span>
              <BsPencil className="icon" onClick={()=>{ taskid===todo._id? updateTask(todo._id,updatetask): (setTaskid(todo._id), setUpdatetask(todo.task)) }} />
              <BsFillTrashFill className="icon" onClick={()=>deleteTask(todo._id)} />
            </span>
          </div>
        </div>
      ))}
    </main>
  );
}

export default App;
