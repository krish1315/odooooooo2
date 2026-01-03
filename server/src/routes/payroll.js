import express from 'express'
import { auth } from '../middleware/auth.js'
import { requireRole } from '../middleware/rbac.js'
import { upsertPayroll, myPayroll, recalcPayroll, listPayrolls } from '../controllers/payrollController.js'

const router = express.Router()

// Admin list
router.get('/', auth, requireRole(['ADMIN']), listPayrolls)

// Admin create/update
router.post('/', auth, requireRole(['ADMIN']), upsertPayroll)
router.post('/recalc', auth, requireRole(['ADMIN']), recalcPayroll)

// Employee read-only
router.get('/me', auth, myPayroll)

export default router