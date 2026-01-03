import express from 'express'
import { auth } from '../middleware/auth.js'
import { requireRole } from '../middleware/rbac.js'
import { checkIn, checkOut, myAttendance, allAttendance, updateAttendance, todayStatus } from '../controllers/attendanceController.js'

const router = express.Router()

// Employee actions
router.post('/check-in', auth, checkIn)
router.post('/check-out', auth, checkOut)
router.get('/me', auth, myAttendance)

// Admin view all
router.get('/', auth, requireRole(['ADMIN','HR']), allAttendance)

// Admin/HR update record
router.put('/:id', auth, requireRole(['ADMIN','HR']), updateAttendance)

// Admin/HR today status overview
router.get('/status/today', auth, requireRole(['ADMIN','HR']), todayStatus)

export default router