import express from 'express'
import { auth } from '../middleware/auth.js'
import { requireRole } from '../middleware/rbac.js'
import { createInvite, listInvites, selfSignup } from '../controllers/inviteController.js'

const router = express.Router()

// Admin/HR create an employee invite (employee ID generation)
router.post('/', auth, requireRole(['ADMIN','HR']), createInvite)
// Admin/HR list invites if needed
router.get('/', auth, requireRole(['ADMIN','HR']), listInvites)
// Public: employee self signup using email + employee_code + password
router.post('/self-signup', selfSignup)

export default router