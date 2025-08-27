const ActiveDirectory = require('activedirectory2');

const config = {
  url: process.env.LDAP_URL,
  baseDN: process.env.LDAP_BASE_DN,
  username: process.env.LDAP_USERNAME,
  password: process.env.LDAP_PASSWORD,
  attributes: {
    user: [
      'dn','cn','givenName','sn','displayName','sAMAccountName','mail',
      'userPrincipalName','userAccountControl','whenCreated','pwdLastSet'
    ],
    group: ['dn','cn','description','member']
  },
  // timeouts ajudam a evitar travas
  tlsOptions: { rejectUnauthorized: false }
};

const ad = new ActiveDirectory(config);

module.exports = ad;
