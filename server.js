// server.js

const express = require('express');
const mysql = require('mysql2');
const bcrypt = require('bcrypt');
const session = require('express-session');
const path = require('path');

const app = express();


// MySQL connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'Teja@2323',
    database: 'job_portal'
});

db.connect((err) => {
    if (err) throw err;
    console.log('Connected to MySQL database');
});

app.use(express.json());
app.use(express.static('public'));
app.use(session({
    secret: 'Teja@2323',
    resave: false,
    saveUninitialized: true
}));

// Serve HTML files
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'home.html')));
app.get('/register.html', (req, res) => res.sendFile(path.join(__dirname, 'public', 'register.html')));
app.get('/login.html', (req, res) => res.sendFile(path.join(__dirname, 'public', 'login.html')));
app.get('/applicant-dashboard.html', (req, res) => res.sendFile(path.join(__dirname, 'public', 'applicant-dashboard.html')));
app.get('/company-dashboard.html', (req, res) => res.sendFile(path.join(__dirname, 'public', 'company-dashboard.html')));
app.get('/about.html', (req, res) => res.sendFile(path.join(__dirname, 'public', 'about.html')));
app.get('/contact.html', (req, res) => res.sendFile(path.join(__dirname, 'public', 'contact.html')));

// Registration endpoint
app.post('/register', async (req, res) => {
    const { userType, username, email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    const query = 'INSERT INTO users (username, email, password, user_type) VALUES (?, ?, ?, ?)';
    db.query(query, [username, email, hashedPassword, userType], (err, result) => {
        if (err) {
            res.json({ success: false, message: 'Registration failed' });
        } else {
            res.json({ success: true });
        }
    });
});

// Login endpoint
app.post('/login', (req, res) => {
    const { userType, username, password } = req.body;

    const query = 'SELECT * FROM users WHERE username = ? AND user_type = ?';
    db.query(query, [username, userType], async (err, results) => {
        if (err || results.length === 0) {
            res.json({ success: false, message: 'Invalid credentials' });
        } else {
            const user = results[0];
            const match = await bcrypt.compare(password, user.password);
            if (match) {
                req.session.userId = user.id;
                req.session.userType = user.user_type;
                res.json({ success: true });
            } else {
                res.json({ success: false, message: 'Invalid credentials' });
            }
        }
    });
});

// Save applicant details endpoint
app.post('/save-applicant-details', (req, res) => {
    if (!req.session.userId || req.session.userType !== 'applicant') {
        return res.json({ success: false, message: 'Unauthorized' });
    }

    const { Name, phone, age, gender, address, Qualifications, skills, studied_at, branch, email, interested_domain } = req.body;
    const query = 'INSERT INTO applicant_details (user_id, name, phone, age, gender, address, qualifications, skills, studied_at, branch, email, interested_domain) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)';
    db.query(query, [req.session.userId, Name, phone, age, gender, address, Qualifications, skills, studied_at, branch, email, interested_domain], (err, result) => {
        if (err) {
            res.json({ success: false, message: 'Failed to save details' });
        } else {
            res.json({ success: true });
        }
    });
});

// Post job endpoint
app.post('/post-job', (req, res) => {
    if (!req.session.userId || req.session.userType !== 'company') {
        return res.json({ success: false, message: 'Unauthorized' });
    }

    const { job_title, job_description, job_domain, Qualifications, vacancies } = req.body;
    const query = 'INSERT INTO job_postings (company_id, title, description, domain, qualifications, vacancies) VALUES (?, ?, ?, ?, ?, ?)';
    db.query(query, [req.session.userId, job_title, job_description, job_domain, Qualifications, vacancies], (err, result) => {
        if (err) {
            res.json({ success: false, message: 'Failed to post job' });
        } else {
            res.json({ success: true });
        }
    });
});

// Get available jobs endpoint
app.get('/get-available-jobs', (req, res) => {
    const query = 'SELECT * FROM job_postings';
    db.query(query, (err, results) => {
        if (err) {
            res.json({ success: false, message: 'Failed to fetch jobs' });
        } else {
            res.json(results);
        }
    });
});

// Get posted jobs endpoint
app.get('/get-posted-jobs', (req, res) => {
    if (!req.session.userId || req.session.userType !== 'company') {
        return res.json({ success: false, message: 'Unauthorized' });
    }

    const query = 'SELECT * FROM job_postings WHERE company_id = ?';
    db.query(query, [req.session.userId], (err, results) => {
        if (err) {
            res.json({ success: false, message: 'Failed to fetch jobs' });
        } else {
            res.json(results);
        }
    });
});

// Logout endpoint
app.post('/logout', (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            res.json({ success: false, message: 'Failed to logout' });
        } else {
            res.json({ success: true });
        }
    });
});
const port=3000;

app.listen(port, () => {
    console.log('Server running at http://localhost:3000');
});