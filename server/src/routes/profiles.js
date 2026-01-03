import express from 'express'
import { auth } from '../middleware/auth.js'
import { requireRole } from '../middleware/rbac.js'
import { getMyProfile, updateMyProfile, getProfileByUserId, adminUpdateProfile, listProfiles } from '../controllers/profileController.js'

const router = express.Router()

// Employee
router.get('/me', auth, getMyProfile)
router.put('/me', auth, updateMyProfile)

// Admin/HR list all profiles
router.get('/', auth, requireRole(['ADMIN','HR']), listProfiles)

// Admin/HR view profile by user
router.get('/:userId', auth, requireRole(['ADMIN','HR']), getProfileByUserId)
// Admin-only update profile
router.put('/:userId', auth, requireRole(['ADMIN']), adminUpdateProfile)

export default router