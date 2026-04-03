const db = require('../db');

// ADD REPAIR ISSUE
exports.addRepair = (req, res) => {
  const { asset_id, issue } = req.body;

  const sql = `
    INSERT INTO repairs (asset_id, issue, status)
    VALUES (?, ?, 'Pending')
  `;

  db.query(sql, [asset_id, issue], (err, result) => {
    if (err) return res.send(err);

    // optional: mark asset unavailable
    db.query(
      "UPDATE assets SET status='Under Repair' WHERE id=?",
      [asset_id]
    );

    res.send("Repair Added ✅");
  });
};

// GET ALL REPAIRS
exports.getRepairs = (req, res) => {
  db.query("SELECT * FROM repairs", (err, result) => {
    if (err) return res.send(err);
    res.json(result);
  });
};

// UPDATE REPAIR STATUS
exports.updateRepairStatus = (req, res) => {
  const repair_id = req.params.id;
  const { status } = req.body; // Pending / Fixed

  const sql = `
    UPDATE repairs
    SET status = ?
    WHERE id = ?
  `;

  db.query(sql, [status, repair_id], (err, result) => {
    if (err) return res.send(err);

    // if fixed → make asset available again
    if (status === 'Fixed') {
      db.query(
        "UPDATE assets SET status='Available' WHERE id = (SELECT asset_id FROM repairs WHERE id=?)",
        [repair_id]
      );
    }

    res.send("Repair Updated ✅");
  });
};