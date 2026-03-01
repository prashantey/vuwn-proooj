const express = require('express');
const router = express.Router();
const authController = require('../controllers/auth.controller');
const { isLoggedIn } = require('../middleware/auth.middleware');

router.get('/register', (req, res) => res.render('register'));
router.post('/register', authController.registerPost);
router.post('/verify-otp', authController.verifyOtpPost);

router.get('/login', (req, res) => res.render('login'));
router.post('/login', authController.loginPost);

router.get('/dashboard', isLoggedIn, (req, res) => res.render('dashboard', { name: req.session.userName }));

router.get('/logout', (req, res) => {
    req.session.destroy(err => { if (err) throw err; res.redirect('/login'); });
});

router.get('/forget', (req, res) => res.render('forget'));
router.post('/forget', authController.sendOtpForget);
router.post('/forget/verify-otp', authController.verifyOtpForget);
router.post('/forget/reset-password', authController.resetPassword);

module.exports = router;
