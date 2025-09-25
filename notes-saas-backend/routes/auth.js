const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/user");

const router = express.Router();

// Register
router.post("/register", async (req, res) => {
  const { email, password, role, tenantId, planType } = req.body;

  try {
    if (await User.findOne({ email })) {
      return res.status(400).json({ msg: "Email already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = new User({ email, passwordHash, role, tenantId, planType });
    await newUser.save();

    // const token = jwt.sign(
    //   {
    //     userid: newUser._id,
    //     tenantId: newUser.tenantId,
    //     role: newUser.role,
    //     planType: newUser.planType
    //   },
    //   process.env.JWT_SECRET,
    //   { expiresIn: "1d" }
    // );
    const token = jwt.sign(
  {
    userId: newUser._id,   // ✅ fixed: use userId (same as login)
    tenantId: newUser.tenantId,
    role: newUser.role,
    planType: newUser.planType
  },
  process.env.JWT_SECRET,
  { expiresIn: "1d" }
);

    res.json({ token });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

// Login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ msg: "Invalid email" });

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) return res.status(401).json({ msg: "Invalid password" });

    const token = jwt.sign(
      {
        userId: user._id,
        tenantId: user.tenantId,
        role: user.role,
        planType: user.planType
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    res.json({ token });
  } catch (err) {
    res.status(500).json({ msg: err.message });
  }
});

module.exports = router;
