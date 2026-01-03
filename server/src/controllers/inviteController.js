import { EmployeeInvite } from '../models/employeeInvite.js'
import { User } from '../models/user.js'

export async function createInvite(req, res){
  try {
    const { email, employee_code, first_name, last_name, department, job_title, date_of_joining } = req.body
    if (!email || !employee_code) return res.status(400).json({ message: 'Email and employee_code are required' })
    const existsUser = await User.findOne({ where: { email } })
    if (existsUser) return res.status(400).json({ message: 'Email already registered' })
    const existsCode = await EmployeeInvite.findOne({ where: { employee_code } })
    if (existsCode) return res.status(400).json({ message: 'Employee code already exists' })
    const invite = await EmployeeInvite.create({ email, employee_code, first_name, last_name, department, job_title, date_of_joining, created_by_user_id: req.user.id })
    res.status(201).json(invite)
  } catch (e) {
    res.status(500).json({ message: 'Failed to create invite' })
  }
}

export async function listInvites(req, res){
  try {
    const rows = await EmployeeInvite.findAll({ order: [['createdAt','DESC']] })
    res.json(rows)
  } catch (e) {
    res.status(500).json({ message: 'Failed to list invites' })
  }
}

export async function selfSignup(req, res){
  // Employee self-registration using email + employee_code + password
  const bcrypt = await import('bcrypt')
  const jwt = await import('jsonwebtoken')
  try {
    const { email, employee_code, password } = req.body
    if (!email || !employee_code || !password) return res.status(400).json({ message: 'Missing fields' })
    const invite = await EmployeeInvite.findOne({ where: { email, employee_code } })
    if (!invite) return res.status(404).json({ message: 'Invite not found' })
    if (invite.used_at) return res.status(400).json({ message: 'Invite already used' })

    const existsUser = await User.findOne({ where: { email } })
    if (existsUser) return res.status(400).json({ message: 'Email already registered' })

    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10)
    const password_hash = await bcrypt.default.hash(password, saltRounds)

    // Generate login_id based on company code and serial
    const company = (process.env.COMPANY_CODE || 'DF').toUpperCase()
    const initials = `${(invite.first_name||'').slice(0,1)}${(invite.last_name||'').slice(0,1)}`.toUpperCase() || 'XX'
    const year = (invite.date_of_joining ? new Date(invite.date_of_joining).getFullYear() : new Date().getFullYear()).toString()
    const count = await User.count()
    const serial = String(count + 1).padStart(4, '0')
    const login_id = `${company}${initials}${year}${serial}`

    const user = await User.create({ email, login_id, password_hash, role: 'EMPLOYEE', status: 'ACTIVE', must_change_password: false })
    const { EmployeeProfile } = await import('../models/employeeProfile.js')
    await EmployeeProfile.create({ user_id: user.id, employee_code: String(invite.employee_code), first_name: invite.first_name || '', last_name: invite.last_name || '', department: invite.department || null, job_title: invite.job_title || null, date_of_joining: invite.date_of_joining || null })

    await invite.update({ used_at: new Date() })

    const token = jwt.default.sign({ sub: user.id, email: user.email, role: user.role, login_id: user.login_id, must_change_password: user.must_change_password }, process.env.JWT_SECRET, { expiresIn: '12h' })
    res.status(201).json({ token, user: { id: user.id, email: user.email, role: user.role, login_id: user.login_id, must_change_password: user.must_change_password } })
  } catch (e) {
    res.status(500).json({ message: 'Failed to signup' })
  }
}