const mongoose = require("mongoose");

const tenantSchema = new mongoose.Schema({
  name: { type: String, required: true },
  planType: { type: String, enum: ["free", "pro"], default: "free" }
});

module.exports = mongoose.model("Tenant", tenantSchema);
