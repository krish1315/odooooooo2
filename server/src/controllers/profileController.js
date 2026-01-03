import { EmployeeProfile } from '../models/employeeProfile.js'
import { User } from '../models/user.js'

// Employee: view own full profile
export async function getMyProfile(req, res) {
  try {
    const profile = await EmployeeProfile.findOne({
      where: { user_id: req.user.id },
      include: [{ model: User, as: 'user', attributes: ['id','email','role','status'] }]
    })
    if (!profile) return res.status(404).json({ message: 'Profile not found' })
    res.json(profile)
  } catch (e) {
    res.status(500).json({ message: 'Failed to load profile' })
  }
}

// Employee: edit limited fields
export async function updateMyProfile(req, res) {
  const allowed = ['phone','address','profile_picture']
  const updates = {}
  for (const k of allowed) if (k in req.body) updates[k] = req.body[k]
  try {
    const profile = await EmployeeProfile.findOne({ where: { user_id: req.user.id } })
    if (!profile) return res.status(404).json({ message: 'Profile not found' })
    await profile.update(updates)
    res.json(profile)
  } catch (e) {
    res.status(500).json({ message: 'Failed to update profile' })
  }
}

// Admin: view profile by user
export async function getProfileByUserId(req, res) {
  try {
    const profile = await EmployeeProfile.findOne({ where: { user_id: req.params.userId } })
    if (!profile) return res.status(404).json({ message: 'Profile not found' })
    res.json(profile)
  } catch (e) {
    res.status(500).json({ message: 'Failed to load profile' })
  }
}

// Admin: edit all employee details
export async function adminUpdateProfile(req, res) {
  try {
    const profile = await EmployeeProfile.findOne({ where: { user_id: req.params.userId } })
    if (!profile) return res.status(404).json({ message: 'Profile not found' })
    await profile.update(req.body)
    res.json(profile)
  } catch (e) {
    res.status(500).json({ message: 'Failed to update profile' })
  }
}

export async function listProfiles(req, res) {
  try {
    const rows = await EmployeeProfile.findAll({ order: [['first_name','ASC']] })
    res.json(rows)
  } catch (e) {
    res.status(500).json({ message: 'Failed to list profiles' })
  }
}