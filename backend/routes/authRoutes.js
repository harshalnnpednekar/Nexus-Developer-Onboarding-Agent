const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');
const User = require('../models/User');

// Tightened rate limiting for security
const loginLimiter = rateLimit({
  windowMs: 5 * 60 * 1000, 
  max: 5, // Limit each IP to 5 login requests per windowMs
  handler: (req, res) => {
    res.status(429).json({ message: "Too many login attempts, try again in 5 minutes." });
  }
});

const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, 
  max: 3, // Limit each IP to 3 registration requests per 15 mins
  handler: (req, res) => {
    res.status(429).json({ message: "Too many accounts created from this IP, please try again after 15 minutes." });
  }
});

const router = express.Router();

// POST /register
router.post('/register', registerLimiter, async (req, res) => {
    const { email, password, name, role } = req.body;

    if (!email || !password || !name) {
        return res.status(400).json({ message: 'Email, password, and name are required' });
    }

    try {
        // Check if email already exists
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ message: 'Email already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        
        const newUser = await User.create({
            email,
            password: hashedPassword,
            name,
            role: role === 'hr' ? 'hr' : 'employee'
        });

        res.status(201).json({ message: 'User registered successfully', userId: newUser.id });
    } catch (err) {
        console.error('Registration error:', err);
        res.status(500).json({ message: 'Server error during registration' });
    }
});

// POST /login
router.post('/login', loginLimiter, async (req, res) => {
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: 'Email and password are required' });
    }

    try {
        console.log(`🔐 [AUTH]: Login attempt for ${email}`);

        // Find user by email
        const user = await User.findOne({ where: { email } });
        if (!user) {
            console.log(`❌ [AUTH DEBUG]: User account not found in database: ${email}`);
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        console.log(`👤 [AUTH DEBUG]: User found: ${user.email} (Role: ${user.role})`);

        // Compare password
        const valid = await bcrypt.compare(password, user.password);
        if (!valid) {
            console.log(`❌ [AUTH DEBUG]: Password mismatch for user: ${email}`);
            // Security Tip: In production, don't tell the user which part failed, but log it for admins.
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        console.log(`✅ [AUTH DEBUG]: Password verified for ${email}`);

        // Generate token
        const secret = process.env.JWT_SECRET || 'nexus_super_secret_key';
        const token = jwt.sign(
            { id: user.id, role: user.role, name: user.name }, 
            secret, 
            { expiresIn: '8h' }
        );

        res.json({ 
            token, 
            user: { 
                id: user.id, 
                name: user.name, 
                role: user.role, 
                email: user.email 
            } 
        });
    } catch (err) {
        console.error('🔥 [AUTH ERROR]: Login exception:', err);
        res.status(500).json({ message: 'Server error during login' });
    }
});

module.exports = router;
