import { LeaveBalance } from '../models/leaveBalance.js'

export async function getMyBalance(req, res) {
  try {
    let row = await LeaveBalance.findOne({ where: { user_id: req.user.id } })
    if (!row) row = await LeaveBalance.create({ user_id: req.user.id })
    res.json(row)
  } catch (e) {
    res.status(500).json({ message: 'Failed to get balance' })
  }
}

export async function getUserBalance(req, res) {
  try {
    const row = await LeaveBalance.findOne({ where: { user_id: req.params.user_id } })
    if (!row) return res.status(404).json({ message: 'Balance not found' })
    res.json(row)
  } catch (e) {
    res.status(500).json({ message: 'Failed to get balance' })
  }
}

export async function setUserBalance(req, res) {
  try {
    const { annual_balance=0, sick_balance=0 } = req.body
    const [row] = await LeaveBalance.upsert({ user_id: req.params.user_id, annual_balance, sick_balance })
    res.json(row)
  } catch (e) {
    res.status(500).json({ message: 'Failed to set balance' })
  }
}