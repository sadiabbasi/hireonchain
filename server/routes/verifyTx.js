const express = require('express');
const { verifyTransaction } = require('../controllers/verifyTxController');
const { protect } = require('../utils/auth');

const router = express.Router();

router.post('/', protect, verifyTransaction);
