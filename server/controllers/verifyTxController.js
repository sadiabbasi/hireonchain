const { isValidSolanaAddress, getSolanaConnection } = require('../utils/solana');

const verifyTransaction = async (req, res) => {
  let { signature, solanaAddress } = req.body;

  if (!signature || typeof signature !== 'string') {
    return res.status(400).json({
      success: false,
      verified: false,
      error: 'Transaction signature is required and must be a string',
      code: 'MISSING_SIGNATURE',
    });
  }

  if (!solanaAddress || typeof solanaAddress !== 'string') {
    return res.status(400).json({
      success: false,
      verified: false,
      error: 'Wallet address is required and must be a string',
      code: 'MISSING_ADDRESS',
    });
  }

  if (!isValidSolanaAddress(solanaAddress)) {
    return res.status(400).json({
      verified: false,
      error: 'Invalid wallet address',
    });
  }
  signature = signature.trim();
  solanaAddress = solanaAddress.trim();

  try {
    const connection = getSolanaConnection();

    // 🔍 Fetch transaction from Devnet
    const tx = await connection.getTransaction(signature, {
      commitment: 'confirmed',
      maxSupportedTransactionVersion: 0,
    });

    //Transaction exists check
    if (!tx) {
      return res.status(200).json({
        verified: false,
        exists: false,
        successful: false,
        walletVerification: false,
        signature,
        solanaAddress,
        error: 'Transaction not found',
      });
    }

    const successful = !tx.meta?.err;

    if (!successful) {
      return res.status(200).json({
        verified: false,
        exists: true,
        successful: false,
        walletVerification: false,
        signature,
        solanaAddress,
        error: 'Transaction failed on-chain',
      });
    }

    // Extract involved accounts
    const accountKeys = tx.transaction.message.accountKeys.map(k => k.toString());

    const walletVerification = accountKeys.includes(solanaAddress);

    //response
    return res.status(200).json({
      verified: walletVerification,
      exists: true,
      successful: true,
      walletVerification,
      signature,
      solanaAddress,
      slot: tx.slot,
      blockTime: tx.blockTime,
    });
  } catch (error) {
    console.error('verifyTransaction error:', error);

    return res.status(500).json({
      verified: false,
      error: 'Internal server error while verifying transaction',
    });
  }
};

module.exports = {
  verifyTransaction,
};
