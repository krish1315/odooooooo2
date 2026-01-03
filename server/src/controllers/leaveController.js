import { LeaveRequest } from '../models/leaveRequest.js'
import { LeaveBalance } from '../models/leaveBalance.js'
import { Attendance } from '../models/attendance.js'
import { Op } from 'sequelize'

// Employee applies for leave
export async function applyLeave(req, res) {
  try {
    const { type, start_date, end_date, remarks } = req.body
    const days = Math.max(0, (new Date(end_date) - new Date(start_date)) / (1000*60*60*24) + 1)
    const row = await LeaveRequest.create({ user_id: req.user.id, type, start_date, end_date, days, status: 'PENDING', reason: remarks })
    res.status(201).json(row)
  } catch (e) {
    res.status(500).json({ message: 'Failed to apply leave' })
  }
}

// Employee views own leave
export async function myLeaves(req, res) {
  try {
    const rows = await LeaveRequest.findAll({ where: { user_id: req.user.id }, order: [['createdAt','DESC']] })
    res.json(rows)
  } catch (e) {
    res.status(500).json({ message: 'Failed to load leaves' })
  }
}

// Admin/HR list pending leaves
export async function listPendingLeaves(req, res) {
  try {
    const rows = await LeaveRequest.findAll({ where: { status: 'PENDING' }, order: [['createdAt','DESC']] })
    res.json(rows)
  } catch (e) {
    res.status(500).json({ message: 'Failed to load pending leaves' })
  }
}

// Admin approves/rejects
export async function decideLeave(req, res) {
  try {
    const { status, comment } = req.body
    if (!['APPROVED','REJECTED'].includes(status)) return res.status(400).json({ message: 'Invalid status' })
    const row = await LeaveRequest.findByPk(req.params.id)
    if (!row) return res.status(404).json({ message: 'Leave not found' })

    if (status === 'APPROVED') {
      // Annual leave continues to use balance pot
      if (row.type === 'ANNUAL') {
        let lb = await LeaveBalance.findOne({ where: { user_id: row.user_id } })
        if (!lb) lb = await LeaveBalance.create({ user_id: row.user_id })
        const available = Number(lb.annual_balance)
        if (Number(row.days) > available) {
          return res.status(400).json({ message: 'Insufficient annual leave balance' })
        }
        await lb.update({ annual_balance: available - Number(row.days) })
      } else if (row.type === 'SICK') {
        // Enforce monthly sick leave limit of 5 days per calendar month
        const LIMIT_PER_MONTH = 5
        const start = new Date(row.start_date)
        const end = new Date(row.end_date)
        // Fetch all approved sick leaves for this user that overlap the requested range
        const existing = await LeaveRequest.findAll({
          where: {
            user_id: row.user_id,
            type: 'SICK',
            status: 'APPROVED',
            start_date: { [Op.lte]: end },
            end_date: { [Op.gte]: start },
          }
        })
        const usedPerMonth = {}
        const monthKey = (d) => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`
        // Sum previously approved sick days per month (by intersection)
        for (const reqRow of existing) {
          const s = new Date(reqRow.start_date)
          const e = new Date(reqRow.end_date)
          // Iterate months spanning the existing leave
          for (let dt = new Date(s.getFullYear(), s.getMonth(), 1); dt <= e; dt.setMonth(dt.getMonth()+1)) {
            const mStart = new Date(dt.getFullYear(), dt.getMonth(), 1)
            const mEnd = new Date(dt.getFullYear(), dt.getMonth()+1, 0)
            const interStart = s > mStart ? s : mStart
            const interEnd = e < mEnd ? e : mEnd
            if (interStart <= interEnd) {
              const days = Math.floor((interEnd - interStart) / (1000*60*60*24)) + 1
              const key = monthKey(mStart)
              usedPerMonth[key] = (usedPerMonth[key] || 0) + days
            }
          }
        }
        // Validate the new request per month
        for (let dt = new Date(start.getFullYear(), start.getMonth(), 1); dt <= end; dt.setMonth(dt.getMonth()+1)) {
          const mStart = new Date(dt.getFullYear(), dt.getMonth(), 1)
          const mEnd = new Date(dt.getFullYear(), dt.getMonth()+1, 0)
          const interStart = start > mStart ? start : mStart
          const interEnd = end < mEnd ? end : mEnd
          if (interStart <= interEnd) {
            const newDaysThisMonth = Math.floor((interEnd - interStart) / (1000*60*60*24)) + 1
            const key = monthKey(mStart)
            const used = usedPerMonth[key] || 0
            if (used + newDaysThisMonth > LIMIT_PER_MONTH) {
              const available = Math.max(0, LIMIT_PER_MONTH - used)
              return res.status(400).json({ message: `Sick leave limit exceeded for ${key}. Available: ${available} day(s) this month.` })
            }
          }
        }
        // No deduction from LeaveBalance for sick leave; monthly limits are enforced via approved requests
      }
      // Mark attendance as LEAVE for the date range
      const start = new Date(row.start_date)
      const end = new Date(row.end_date)
      for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().slice(0,10)
        const [att] = await Attendance.findOrCreate({ where: { user_id: row.user_id, date: dateStr }, defaults: { status: 'LEAVE', notes: `Leave: ${row.type}` } })
        await att.update({ status: 'LEAVE', notes: `Leave: ${row.type}` })
      }
    }

    await row.update({ status, approver_id: req.user.id, decision_comment: comment })
    res.json(row)
  } catch (e) {
    res.status(500).json({ message: 'Failed to decide leave' })
  }
}