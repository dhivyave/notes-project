const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ["admin", "member"], default: "member" },
  tenantId: { type: mongoose.Schema.Types.ObjectId, ref: "Tenant" }, // optional
  planType: { type: String, enum: ["free", "premium"], default: "free" }
});

module.exports = mongoose.model("User", userSchema);
