const passport = require('passport');
const LdapStrategy = require('passport-ldapauth');
const ad = require('./ldap');

function getLDAPAuthOptions() {
  const baseDN = process.env.LDAP_BASE_DN;
  return {
    server: {
      url: process.env.LDAP_URL,
      bindDN: process.env.LDAP_USERNAME,
      bindCredentials: process.env.LDAP_PASSWORD,
      searchBase: baseDN,
      searchFilter: '(sAMAccountName={{username}})',
      tlsOptions: { rejectUnauthorized: false }
    }
  };
}

passport.use(new LdapStrategy(getLDAPAuthOptions()));

passport.serializeUser((user, done) => done(null, { dn: user.dn, uid: user.sAMAccountName, cn: user.cn }));
passport.deserializeUser((obj, done) => done(null, obj));

// Middleware para checar grupo permitido
async function ensureAllowedGroup(req, res, next) {
  const allowed = process.env.PANEL_ALLOWED_GROUP_CN;
  if (!allowed || allowed.trim() === '') return next();
  const username = req.user?.uid;
  if (!username) return res.redirect('/logout');
  ad.isUserMemberOf(username, allowed, (err, isMember) => {
    if (err) {
      req.flash('error', 'Erro ao validar grupo de acesso: ' + err);
      return res.redirect('/logout');
    }
    if (!isMember) {
      req.flash('error', 'Seu usuário não tem permissão para acessar o painel.');
      return res.redirect('/logout');
    }
    next();
  });
}

module.exports = { ensureAllowedGroup };
