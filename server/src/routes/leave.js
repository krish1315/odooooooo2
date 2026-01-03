import express from 'express'
import { auth } from '../middleware/auth.js'
import { requireRole } from '../middleware/rbac.js'
import { applyLeave, myLeaves, decideLeave, listPendingLeaves } from '../controllers/leaveController.js'

const router = express.Router()

// Employee
router.post('/', auth, requireRole(['EMPLOYEE']), applyLeave)
router.get('/me', auth, myLeaves)

// Admin/HR list pending requests
router.get('/pending', auth, requireRole(['ADMIN','HR']), listPendingLeaves)

// Admin/HR approve/reject
router.put('/:id/decision', auth, requireRole(['ADMIN','HR']), decideLeave)

export default router