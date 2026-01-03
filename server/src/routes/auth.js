import express from 'express'
import { signup, login, me, changePassword } from '../controllers/authController.js'
import { auth } from '../middleware/auth.js'
import { requireRole } from '../middleware/rbac.js'

const router = express.Router()

// Only Admin/HR can create users (employees)
router.post('/signup', auth, requireRole(['ADMIN','HR']), signup)

// Login supports email or login_id
router.post('/login', login)

// Authenticated user info
router.get('/me', auth, me)

// Change password (requires old and new passwords)
router.post('/change-password', auth, changePassword)

export default router