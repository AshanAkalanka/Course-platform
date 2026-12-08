const pool = require('../config/db');
const bcrypt = require('bcryptjs');
const generateToken = require('../utils/generateToken');

const register = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: 'Password must be at least 6 characters long' });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const [existing] = await pool.execute(
            'SELECT id FROM users WHERE email = ?',
            [normalizedEmail]
        );

        if (existing.length > 0) {
            return res.status(400).json({ message: 'An account with this email already exists' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const rawRole = (req.body.role || '').toString().trim().toLowerCase();
        const assignedRole = rawRole === 'instructor' ? 'instructor' : 'student';
        const headline = req.body.headline ? req.body.headline.trim() : null;
        const bio = req.body.bio ? req.body.bio.trim() : null;

        const [result] = await pool.execute(
            'INSERT INTO users (name, email, password, role, headline, bio) VALUES (?, ?, ?, ?, ?, ?)',
            [name.trim(), normalizedEmail, hashedPassword, assignedRole, headline, bio]
        );

        const user = {
            id: result.insertId,
            name: name.trim(),
            email: normalizedEmail,
            role: assignedRole,
            headline,
            bio
        };

        res.status(201).json({
            message: 'User registered successfully',
            token: generateToken(user),
            user
        });
    } catch (error) {
        console.error('register error:', error);
        res.status(500).json({ message: 'Registration failed. Please try again.' });
    }
};

const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const [rows] = await pool.execute(
            'SELECT * FROM users WHERE email = ?',
            [normalizedEmail]
        );

        if (rows.length === 0) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        const user = rows[0];
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid email or password' });
        }

        res.json({
            message: 'Login successful',
            token: generateToken(user),
            user: {
                id: user.id,
                name: user.name,
                email: user.email,
                role: user.role,
                profile_image: user.profile_image
            }
        });
    } catch (error) {
        console.error('login error:', error);
        res.status(500).json({ message: 'Login failed' });
    }
};

const getProfile = async (req, res) => {
    try {
        const [rows] = await pool.execute(
            'SELECT id, name, email, role, headline, bio, profile_image, created_at FROM users WHERE id = ?',
            [req.user.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json(rows[0]);
    } catch (error) {
        console.error('getProfile error:', error);
        res.status(500).json({ message: 'Failed to fetch profile' });
    }
};

const updateProfile = async (req, res) => {
    try {
        const { name, email, headline, bio } = req.body;
        const profileImage = req.file ? `/uploads/${req.file.filename}` : undefined;

        if (!name || !email) {
            return res.status(400).json({ message: 'Name and email are required' });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const [existingRows] = await pool.execute(
            'SELECT id FROM users WHERE email = ? AND id <> ?',
            [normalizedEmail, req.user.id]
        );

        if (existingRows.length > 0) {
            return res.status(400).json({ message: 'Email already in use by another account' });
        }

        const [currentRows] = await pool.execute(
            'SELECT profile_image, headline, bio FROM users WHERE id = ?',
            [req.user.id]
        );

        const nextProfileImage = profileImage !== undefined
            ? profileImage
            : (currentRows[0]?.profile_image || null);

        const nextHeadline = headline !== undefined ? (headline?.trim() || null) : currentRows[0]?.headline;
        const nextBio = bio !== undefined ? (bio?.trim() || null) : currentRows[0]?.bio;

        await pool.execute(
            'UPDATE users SET name = ?, email = ?, headline = ?, bio = ?, profile_image = ? WHERE id = ?',
            [name.trim(), normalizedEmail, nextHeadline, nextBio, nextProfileImage, req.user.id]
        );

        const [rows] = await pool.execute(
            'SELECT id, name, email, role, headline, bio, profile_image FROM users WHERE id = ?',
            [req.user.id]
        );

        res.json({
            message: 'Profile updated successfully',
            user: rows[0]
        });
    } catch (error) {
        console.error('updateProfile error:', error);
        res.status(500).json({ message: 'Failed to update profile' });
    }
};

const updatePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return res.status(400).json({ message: 'Current password and new password are required' });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ message: 'New password must be at least 6 characters long' });
        }

        const [rows] = await pool.execute(
            'SELECT password FROM users WHERE id = ?',
            [req.user.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }

        const isMatch = await bcrypt.compare(currentPassword, rows[0].password);

        if (!isMatch) {
            return res.status(400).json({ message: 'Current password is incorrect' });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);
        await pool.execute(
            'UPDATE users SET password = ? WHERE id = ?',
            [hashedPassword, req.user.id]
        );

        res.json({ message: 'Password updated successfully' });
    } catch (error) {
        console.error('updatePassword error:', error);
        res.status(500).json({ message: 'Failed to update password' });
    }
};

module.exports = { register, login, getProfile, updateProfile, updatePassword };
