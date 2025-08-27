require('dotenv').config();
const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const session = require('express-session');
const passport = require('passport');
const flash = require('connect-flash');
const methodOverride = require('method-override');
const morgan = require('morgan');

// Init app
const app = express();

// Views
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, '../views'));

const expressLayouts = require('express-ejs-layouts');
app.use(expressLayouts);
app.set('layout', 'partials/layout');

// Middlewares
app.use(express.static(path.join(__dirname, '../public')));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(methodOverride('_method'));
app.use(morgan('dev'));

// Sessions
app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 4 } // 4h
}));
app.use(flash());

// Passport (LDAP auth)
require('./config/passport');
app.use(passport.initialize());
app.use(passport.session());

// Helpers for EJS
app.use((req, res, next) => {
  res.locals.user = req.user;
  res.locals.success = req.flash('success');
  res.locals.error = req.flash('error');
  next();
});

// Routes
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const groupRoutes = require('./routes/groups');

app.use('/', authRoutes);
app.use('/users', ensureAuth, userRoutes);
app.use('/groups', ensureAuth, groupRoutes);

app.get('/dashboard', ensureAuth, (req, res) => {
  res.render('dashboard', { title: 'Dashboard' });
});

app.get('/', (req, res) => res.redirect('/dashboard'));

// Auth guard
function ensureAuth(req, res, next) {
  if (req.isAuthenticated()) return next();
  res.redirect('/login');
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`AD Panel rodando em http://localhost:${PORT}`));
