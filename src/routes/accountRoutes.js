const express = require("express");
const { getAccounts, getAccountById, createAccount, updateAccount, deleteAccount } = require("../controllers/accountController");

const router= express.Router();

// GET route to fetch trading accounts
router.get("/", getAccounts);

// GET route to fetch a trading account by ID
router.get("/:id", getAccountById);

// POST route to create a new trading account
router.post('/', createAccount);

// PUT route to update trading account
router.put('/:id', updateAccount);

// DELETE route to delete a trading account
router.delete('/:id', deleteAccount);

module.exports = router;