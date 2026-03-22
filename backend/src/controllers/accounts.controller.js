const accountsService = require('../services/accounts.service');

const list = async (req, res, next) => {
  try {
    const accounts = await accountsService.listAccounts(req.user.id);
    res.json({ accounts });
  } catch (err) { next(err); }
};

const add = async (req, res, next) => {
  try {
    const account = await accountsService.addAccount(req.user.id, req.body);
    res.status(201).json({ message: 'Account added successfully', account });
  } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
  try {
    await accountsService.deleteAccount(req.user.id, req.params.id);
    res.json({ message: 'Account removed' });
  } catch (err) { next(err); }
};

const sync = async (req, res, next) => {
  try {
    const result = await accountsService.syncAccount(req.user.id, req.params.id);
    res.json({ message: 'Sync completed', ...result });
  } catch (err) { next(err); }
};

module.exports = { list, add, remove, sync };
