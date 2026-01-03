import express from 'express'
import { auth } from '../middleware/auth.js'
import { requireRole } from '../middleware/rbac.js'
import { listUserStructures, getStructure, upsertStructure } from '../controllers/salaryController.js'

const router = express.Router()

// Admin manage
router.post('/', auth, requireRole(['ADMIN']), upsertStructure)
router.put('/:id', auth, requireRole(['ADMIN']), upsertStructure)

// HR read-only for any user
router.get('/:id', auth, requireRole(['ADMIN','HR']), getStructure)

// Employee read-only
router.get('/me', auth, listUserStructures)

export default router