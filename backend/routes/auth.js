const express = require('express');
const passport = require('passport');
const { ensureAllowedGroup } = require('../config/passport');

const router = express.Router();

router.get('/login', (req, res) => {
  res.render('login', { title: 'Login' });
});

router.post('/login',
  passport.authenticate('ldapauth', { failureRedirect: '/login', failureFlash: true }),
  ensureAllowedGroup,
  (req, res) => {
    req.flash('success', 'Login bem-sucedido');
    res.redirect('/dashboard');
  }
);

router.get('/logout', (req, res, next) => {
  req.logout(err => {
    if (err) return next(err);
    res.redirect('/login');
  });
});

module.exports = router;
