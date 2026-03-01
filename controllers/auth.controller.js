const bcrypt = require('bcrypt');
const db = require('../config/db');
const nodemailer = require('nodemailer');

let tempUsers = {};       
let forgetOtpStore = {}; 

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL,
        pass: process.env.EMAIL_PASS
    }
});

function sendOtpEmail(email, otp) {
    return transporter.sendMail({
        from: process.env.EMAIL,
        to: email,
        subject: 'Your Verification OTP',
        text: `Your OTP For Password reset is: ${otp}`
    });
}

exports.registerPost = (req, res) => {
    const { name, email, password, dob, state, district, city, ward } = req.body;

    if (!name || !email || !password) return res.send('Fill all fields!');

    db.query('SELECT * FROM users WHERE email=?', [email], async (err, results) => {
        if (err) throw err;
        if (results.length > 0) return res.send('Email already registered!');

        const otp = Math.floor(1000 + Math.random() * 9000);
        tempUsers[email] = { name, password, dob, state, district, city, ward, otp };

        try {
            await sendOtpEmail(email, otp);
            res.render('verify-otp', { email });
        } catch (error) {
            console.log(error);
            res.send('Failed to send OTP.');
        }
    });
};

exports.verifyOtpPost = async (req, res) => {
    const { email, otp } = req.body;
    const user = tempUsers[email];
    if (!user) return res.send('Session expired or invalid email!');
    if (parseInt(otp) !== user.otp) return res.send('Incorrect OTP!');

    const hashedPassword = await bcrypt.hash(user.password, 10);
    const query = `INSERT INTO users (full_name,email,password,dob,state,district,city,ward)
                   VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

    db.query(query, [user.name, email, hashedPassword, user.dob, user.state, user.district, user.city, user.ward], (err) => {
        if (err) throw err;
        delete tempUsers[email];
        res.send('Registration successful! <a href="/login">Login here</a>');
    });
};

exports.loginPost = (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.send('Fill all fields!');

    db.query('SELECT * FROM users WHERE email=?', [email], async (err, results) => {
        if (err) throw err;
        if (results.length === 0) return res.send('Email not registered!');

        const user = results[0];
        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.send('Incorrect password!');

        req.session.userId = user.id;
        req.session.userName = user.full_name;
        res.redirect('/dashboard');
    });
};

// =================== FORGET PASSWORD ===================
exports.sendOtpForget = (req, res) => {
    const { email } = req.body;

    db.query('SELECT * FROM users WHERE email=?', [email], async (err, results) => {
        if (err) throw err;
        if (results.length === 0) return res.send('Email not registered!');

        const otp = Math.floor(1000 + Math.random() * 9000);
        forgetOtpStore[email] = otp;

        try {
            await sendOtpEmail(email, otp);
            res.render('verify-otp-forget', { email });
        } catch (error) {
            res.send('Failed to send OTP.');
        }
    });
};

exports.verifyOtpForget = (req, res) => {
    const { email, otp } = req.body;
    if (forgetOtpStore[email] && parseInt(otp) === forgetOtpStore[email]) {
        delete forgetOtpStore[email];
        res.render('reset-password', { email });
    } else {
        res.send('Invalid OTP.');
    }
};

exports.resetPassword = async (req, res) => {
    const { email, password, confirm_password } = req.body;
    if (password !== confirm_password) return res.send('Passwords do not match!');

    const hashedPassword = await bcrypt.hash(password, 10);
    db.query('UPDATE users SET password=? WHERE email=?', [hashedPassword, email], (err) => {
        if (err) throw err;
        res.send('Password reset successful! <a href="/login">Login here</a>');
    });
};
