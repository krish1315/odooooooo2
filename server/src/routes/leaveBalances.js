import express from 'express'
import { auth } from '../middleware/auth.js'
import { requireRole } from '../middleware/rbac.js'
import { getMyBalance, getUserBalance, setUserBalance } from '../controllers/leaveBalanceController.js'

const router = express.Router()

router.get('/me', auth, getMyBalance)
router.get('/:user_id', auth, requireRole(['ADMIN','HR']), getUserBalance)
router.put('/:user_id', auth, requireRole(['ADMIN','HR']), setUserBalance)

export default router