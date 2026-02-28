import User from '../models/User.js';
import Patient from '../models/Patient.js';
import generateToken from '../utils/generateToken.js';

// @desc    Register new user
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, role, phone } = req.body;
    const userExists = await User.findOne({ email }) || await Patient.findOne({ email });

    if (userExists) return res.status(400).json({ message: 'User already exists' });

    let newUser;
    if (role === 'patient') {
      newUser = await Patient.create({ name, email, password, phone, role: 'patient' });
    } else {
      newUser = await User.create({ name, email, password, role, phone });
    }

    res.status(201).json({
      _id: newUser._id,
      name: newUser.name,
      role: newUser.role,
      token: generateToken(newUser._id, newUser.role)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Login user (Includes Hardcoded Admin)
export const loginUser = async (req, res) => {
  try {
    const { email, password, userType } = req.body;

    // Hardcoded Admin Logic
    if (email === "admin@clinic.com" && password === "admin123") {
      return res.json({
        _id: "admin_root",
        name: "Super Admin",
        email: "admin@clinic.com",
        role: "admin",
        token: generateToken("admin_root", "admin")
      });
    }

    let user;
    if (userType === 'patient') {
      user = await Patient.findOne({ email }).select('+password');
    } else {
      user = await User.findOne({ email }).select('+password');
    }

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    res.json({
      _id: user._id,
      name: user.name,
      role: user.role,
      token: generateToken(user._id, user.role)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get Current User (THE MISSING FUNCTION)
export const getMe = async (req, res) => {
  try {
    // req.user humein protect middleware se milta hai
    res.json(req.user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};