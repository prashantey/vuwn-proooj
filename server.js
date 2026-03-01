const express = require('express');
const path = require('path');
const session = require('express-session');
require('dotenv').config();

const app = express();
const locations = require('./data/nepal_locations.json');

// Middlewares
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
    secret: process.env.SESSION_SECRET || 'secret123',
    resave: false,
    saveUninitialized: true
}));

// View engine
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Routes
app.use('/', require('./routes/page.routes'));
app.use('/', require('./routes/auth.routes'));

// Locations for frontend
app.get('/locations', (req, res) => res.json(locations));

// Start server
app.listen(process.env.PORT || 3000, () => {
    console.log(`Server running on http://localhost:${process.env.PORT || 3000}`);
});
