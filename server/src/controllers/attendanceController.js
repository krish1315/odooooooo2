import { Attendance } from '../models/attendance.js'

// Employee check-in
export async function checkIn(req, res) {
  try {
    const today = new Date().toISOString().slice(0,10)
    const [record, created] = await Attendance.findOrCreate({
      where: { user_id: req.user.id, date: today },
      defaults: { check_in: new Date(), status: 'PRESENT' }
    })
    if (!created && record.check_in) {
      return res.status(400).json({ message: 'Already checked in' })
    }
    await record.update({ check_in: new Date(), status: 'PRESENT' })
    res.json(record)
  } catch (e) {
    res.status(500).json({ message: 'Failed to check in' })
  }
}

// Employee check-out
export async function checkOut(req, res) {
  try {
    const today = new Date().toISOString().slice(0,10)
    const record = await Attendance.findOne({ where: { user_id: req.user.id, date: today } })
    if (!record || !record.check_in) return res.status(400).json({ message: 'Not checked in yet' })
    const now = new Date()
    const hours = (now - new Date(record.check_in)) / (1000 * 60 * 60)
    await record.update({ check_out: now, total_hours: Math.max(0, Math.round(hours*100)/100) })
    res.json(record)
  } catch (e) {
    res.status(500).json({ message: 'Failed to check out' })
  }
}

// Employee views own attendance
export async function myAttendance(req, res) {
  try {
    const rows = await Attendance.findAll({ where: { user_id: req.user.id }, order: [['date','DESC']] })
    res.json(rows)
  } catch (e) {
    res.status(500).json({ message: 'Failed to load attendance' })
  }
}

// Admin views all attendance records
export async function allAttendance(req, res) {
  try {
    const rows = await Attendance.findAll({ order: [['date','DESC']] })
    res.json(rows)
  } catch (e) {
    res.status(500).json({ message: 'Failed to load attendance' })
  }
}

// Admin/HR update attendance record
export async function updateAttendance(req, res) {
  try {
    const { id } = req.params
    const { status, check_in, check_out, notes } = req.body
    const record = await Attendance.findByPk(id)
    if (!record) return res.status(404).json({ message: 'Attendance not found' })
    const updates = {}
    if (status) updates.status = status
    if (check_in) updates.check_in = new Date(check_in)
    if (check_out) updates.check_out = new Date(check_out)
    if (notes !== undefined) updates.notes = notes
    await record.update(updates)
    res.json(record)
  } catch (e) {
    res.status(500).json({ message: 'Failed to update attendance' })
  }
}

// Admin/HR today status overview
export async function todayStatus(req, res) {
  try {
    const today = new Date().toISOString().slice(0,10)
    const rows = await Attendance.findAll({ where: { date: today } })
    // Map to simple { user_id, status }
    res.json(rows.map(r => ({ user_id: r.user_id, status: r.status })))
  } catch (e) {
    res.status(500).json({ message: 'Failed to load status' })
  }
}