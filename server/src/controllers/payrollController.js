import { Payroll } from '../models/payroll.js'
import { Attendance } from '../models/attendance.js'
import { LeaveRequest } from '../models/leaveRequest.js'
import { SalaryStructure } from '../models/salaryStructure.js'
import { SalaryComponent } from '../models/salaryComponent.js'

// Admin creates or updates payroll
export async function upsertPayroll(req, res) {
  try {
    const { user_id, period_month, period_year, base_salary, bonus=0, deductions=0, taxes=0, status='DRAFT', paid_on=null } = req.body
    const net_pay = Number(base_salary) + Number(bonus) - Number(deductions) - Number(taxes)
    const [row] = await Payroll.upsert({ user_id, period_month, period_year, base_salary, bonus, deductions, taxes, net_pay, status, paid_on })
    res.json(row)
  } catch (e) {
    res.status(500).json({ message: 'Failed to upsert payroll' })
  }
}

// Employee view own payroll
export async function myPayroll(req, res) {
  try {
    const rows = await Payroll.findAll({ where: { user_id: req.user.id }, order: [['period_year','DESC'],['period_month','DESC']] })
    res.json(rows)
  } catch (e) {
    res.status(500).json({ message: 'Failed to load payroll' })
  }
}

// Admin recalculates payroll based on attendance and approved unpaid leaves
export async function recalcPayroll(req, res) {
  try {
    const { user_id, period_month, period_year } = req.body
    if (!user_id || !period_month || !period_year) {
      return res.status(400).json({ message: 'user_id, period_month, and period_year are required' })
    }

    const monthStart = new Date(Number(period_year), Number(period_month) - 1, 1)
    const monthEnd = new Date(Number(period_year), Number(period_month), 0) // last day of the target month
    const calendarDays = monthEnd.getDate()

    // Resolve base salary from ACTIVE salary structure effective during period, if any
    let baseSalary = 0
    const activeStructure = await SalaryStructure.findOne({
      where: {
        user_id,
        status: 'ACTIVE'
      },
      include: [{ model: SalaryComponent, as: 'components' }],
      order: [['effective_from','DESC']]
    })
    if (activeStructure && activeStructure.components && activeStructure.components.length > 0) {
      const earnings = activeStructure.components.filter(c => c.type === 'EARNING').reduce((sum, c) => sum + Number(c.amount || 0), 0)
      const deductionsComp = activeStructure.components.filter(c => c.type === 'DEDUCTION').reduce((sum, c) => sum + Number(c.amount || 0), 0)
      baseSalary = Math.max(0, Math.round((earnings - deductionsComp) * 100) / 100)
    } else {
      // Fallback to existing payroll base for the period if exists
      const existing = await Payroll.findOne({ where: { user_id, period_month, period_year } })
      if (existing) baseSalary = Number(existing.base_salary || 0)
    }

    // Attendance-based unpaid days (ABSENT + HALF_DAY 0.5)
    const attendanceRows = await Attendance.findAll({
      where: {
        user_id,
        date: {
          // Sequelize operators are available via sequelize, but we can use raw query-friendly string bounds since it's DATEONLY
          // This relies on the ORM translating between them; if needed, fallback to literal range.
        }
      },
      order: [['date','ASC']]
    })
    let absentDays = 0
    let halfDays = 0
    for (const r of attendanceRows) {
      const d = new Date(r.date)
      if (d >= monthStart && d <= monthEnd) {
        if (r.status === 'ABSENT') absentDays += 1
        if (r.status === 'HALF_DAY') halfDays += 1
      }
    }

    // Approved UNPAID leave overlap days in the month
    const unpaidLeaves = await LeaveRequest.findAll({ where: { user_id, status: 'APPROVED', type: 'UNPAID' } })
    let unpaidLeaveDays = 0
    for (const lr of unpaidLeaves) {
      const s = new Date(lr.start_date)
      const e = new Date(lr.end_date)
      const overlapStart = s > monthStart ? s : monthStart
      const overlapEnd = e < monthEnd ? e : monthEnd
      const overlapMs = overlapEnd - overlapStart
      if (overlapMs >= 0) {
        const days = Math.floor(overlapMs / (1000*60*60*24)) + 1
        unpaidLeaveDays += days
      }
    }

    // Compute deductions by daily proration
    const dailyRate = calendarDays > 0 ? (Number(baseSalary) / calendarDays) : 0
    const autoDeductions = Math.round((dailyRate * (absentDays + (halfDays * 0.5) + unpaidLeaveDays)) * 100) / 100

    // Preserve existing manual fields if present
    const existing = await Payroll.findOrCreate({
      where: { user_id, period_month, period_year },
      defaults: { base_salary: baseSalary, bonus: 0, deductions: autoDeductions, taxes: 0, net_pay: 0, status: 'DRAFT' }
    })
    const row = existing[0]
    const bonus = Number(row.bonus || 0)
    const taxes = Number(row.taxes || 0)

    const finalBase = baseSalary || Number(row.base_salary || 0)
    const finalDeductions = autoDeductions
    const net_pay = Math.round((Number(finalBase) + bonus - finalDeductions - taxes) * 100) / 100

    await row.update({ base_salary: finalBase, deductions: finalDeductions, net_pay })

    res.json({
      user_id,
      period_month,
      period_year,
      base_salary: finalBase,
      bonus,
      deductions: finalDeductions,
      taxes,
      net_pay,
      details: {
        calendarDays,
        absentDays,
        halfDays,
        unpaidLeaveDays,
        dailyRate
      }
    })
  } catch (e) {
    res.status(500).json({ message: 'Failed to recalc payroll' })
  }
}

export async function listPayrolls(req, res) {
  try {
    const { user_id, period_month, period_year } = req.query
    const where = {}
    if (user_id) where.user_id = Number(user_id)
    if (period_month) where.period_month = Number(period_month)
    if (period_year) where.period_year = Number(period_year)

    const rows = await Payroll.findAll({
      where,
      order: [['period_year','DESC'],['period_month','DESC']]
    })
    res.json(rows)
  } catch (e) {
    res.status(500).json({ message: 'Failed to list payroll' })
  }
}