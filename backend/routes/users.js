const express = require('express');
const ad = require('../config/ldap');

const router = express.Router();

function ensureAdmin(req, res, next) {
  const adminGroup = process.env.PANEL_ADMIN_GROUP_CN;
  if (!adminGroup || adminGroup.trim() === '') return next(); // sem grupo => todos são admin
  const username = req.user?.uid;
  ad.isUserMemberOf(username, adminGroup, (err, isMember) => {
    if (err) return res.status(500).send('Erro: ' + err);
    if (!isMember) return res.status(403).send('Acesso negado (admin requerido).');
    next();
  });
}

// Listar usuários por filtro simples (nome contém)
router.get('/', (req, res) => {
  const q = req.query.q || '*';
  ad.findUsers(q, true, (err, users) => {
    if (err) return res.status(500).send('Erro: ' + err);
    res.render('users/list', { title: 'Usuários', users: users || [], q });
  });
});

// Form criar usuário
router.get('/new', ensureAdmin, (req, res) => {
  res.render('users/new', { title: 'Criar Usuário' });
});

// Criar usuário
router.post('/', ensureAdmin, (req, res) => {
  const { givenName, sn, sAMAccountName, userPrincipalName, mail, password } = req.body;
  const baseOU = process.env.DEFAULT_USER_OU;
  const dn = `CN=${givenName} ${sn},${baseOU}`;
  const entry = {
    cn: `${givenName} ${sn}`,
    givenName, sn, sAMAccountName, userPrincipalName, mail,
    objectClass: ['top', 'person', 'organizationalPerson', 'user']
  };

  ad.addUser(dn, entry, password, true, (err) => {
    if (err) {
      req.flash('error', 'Erro ao criar usuário: ' + err);
      return res.redirect('/users/new');
    }
    req.flash('success', 'Usuário criado com sucesso.');
    res.redirect('/users');
  });
});

// Resetar senha
router.post('/:sam/reset-password', ensureAdmin, (req, res) => {
  const sam = req.params.sam;
  const { newPassword } = req.body;
  ad.findUser(sam, (err, user) => {
    if (err || !user) {
      req.flash('error', 'Usuário não encontrado.');
      return res.redirect('/users');
    }
    ad.setPassword(user.dn, newPassword, (err2) => {
      if (err2) req.flash('error', 'Erro ao redefinir senha: ' + err2);
      else req.flash('success', 'Senha redefinida com sucesso.');
      res.redirect('/users');
    });
  });
});

// Habilitar/Desabilitar conta
router.post('/:sam/toggle', ensureAdmin, (req, res) => {
  const sam = req.params.sam;
  const action = req.body.action; // enable|disable
  ad.findUser(sam, (err, user) => {
    if (err || !user) {
      req.flash('error', 'Usuário não encontrado.');
      return res.redirect('/users');
    }
    const disable = action === 'disable';
    ad.enableUser(user.dn, !disable, (err2) => {
      if (err2) req.flash('error', 'Erro ao alterar estado da conta: ' + err2);
      else req.flash('success', `Conta ${disable ? 'desabilitada' : 'habilitada'} com sucesso.`);
      res.redirect('/users');
    });
  });
});

// Adicionar ao grupo
router.post('/:sam/add-to-group', ensureAdmin, (req, res) => {
  const sam = req.params.sam;
  const groupCN = req.body.groupCN;
  ad.addUserToGroup(sam, groupCN, (err) => {
    if (err) req.flash('error', 'Erro ao adicionar ao grupo: ' + err);
    else req.flash('success', `Usuário adicionado ao grupo ${groupCN}.`);
    res.redirect('/users');
  });
});

// Remover do grupo
router.post('/:sam/remove-from-group', ensureAdmin, (req, res) => {
  const sam = req.params.sam;
  const groupCN = req.body.groupCN;
  ad.removeUserFromGroup(sam, groupCN, (err) => {
    if (err) req.flash('error', 'Erro ao remover do grupo: ' + err);
    else req.flash('success', `Usuário removido do grupo ${groupCN}.`);
    res.redirect('/users');
  });
});

module.exports = router;
