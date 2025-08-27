const express = require('express');
const ad = require('../config/ldap');
const router = express.Router();

function ensureAdmin(req, res, next) {
  const adminGroup = process.env.PANEL_ADMIN_GROUP_CN;
  if (!adminGroup || adminGroup.trim() === '') return next();
  const username = req.user?.uid;
  ad.isUserMemberOf(username, adminGroup, (err, isMember) => {
    if (err) return res.status(500).send('Erro: ' + err);
    if (!isMember) return res.status(403).send('Acesso negado (admin requerido).');
    next();
  });
}

// Listar grupos (filtro por CN)
router.get('/', (req, res) => {
  const q = req.query.q || '*';
  ad.findGroups(q, (err, groups) => {
    if (err) return res.status(500).send('Erro: ' + err);
    res.render('groups/list', { title: 'Grupos', groups: groups || [], q });
  });
});

// Criar grupo
router.post('/', ensureAdmin, (req, res) => {
  const { cn, description } = req.body;
  const baseDN = process.env.LDAP_BASE_DN;
  const dn = `CN=${cn},CN=Users,${baseDN}`; // ajuste se preferir outra OU

  const entry = {
    cn,
    description,
    objectClass: ['top', 'group']
  };

  ad.add(dn, entry, (err) => {
    if (err) {
      req.flash('error', 'Erro ao criar grupo: ' + err);
    } else {
      req.flash('success', 'Grupo criado com sucesso.');
    }
    res.redirect('/groups');
  });
});

module.exports = router;
