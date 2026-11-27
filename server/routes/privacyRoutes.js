const express = require('express');
const router = express.Router();
const { recordConsent, getConsents, exportUserData, requestDataDeletion } = require('../controllers/privacyController');
const { protect } = require('../middleware/auth');

router.use(protect);

router.route('/consent')
  .get(getConsents)
  .post(recordConsent);

router.get('/export', exportUserData);
router.post('/delete-request', requestDataDeletion);

module.exports = router;
