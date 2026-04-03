const express = require('express');
const router = express.Router();

const {
  addRepair,
  getRepairs,
  updateRepairStatus
} = require('../controllers/repairController');

router.post('/add', addRepair);
router.get('/', getRepairs);
router.put('/update/:id', updateRepairStatus);

module.exports = router;