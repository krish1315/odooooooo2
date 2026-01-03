import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { User } from '../models/user.js'
import { EmployeeProfile } from '../models/employeeProfile.js'

export async function signup(req, res) {
  try {
    const { employeeId, email, role='EMPLOYEE', first_name='', last_name='', date_of_joining=null } = req.body
    if (!email || !employeeId) return res.status(400).json({ message: 'Missing fields' })
    // Generate login_id: [CompanyCode][First+Last Initials][YearOfJoining][SerialNo]
    const company = (process.env.COMPANY_CODE || 'DF').toUpperCase()
    const initials = `${(first_name||'').slice(0,1)}${(last_name||'').slice(0,1)}`.toUpperCase() || 'XX'
    const year = (date_of_joining ? new Date(date_of_joining).getFullYear() : new Date().getFullYear()).toString()
    const count = await User.count()
    const serial = String(count + 1).padStart(4, '0')
    const login_id = `${company}${initials}${year}${serial}`

    const exists = await User.findOne({ where: { email } })
    if (exists) return res.status(400).json({ message: 'Email already registered' })

    // Create user with system-generated initial password
    const initialPassword = Math.random().toString(36).slice(-8) + 'A1'
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10)
    const password_hash = await bcrypt.hash(initialPassword, saltRounds)
    const user = await User.create({ email, login_id, password_hash, role, status: 'ACTIVE', must_change_password: true })
    await EmployeeProfile.create({ user_id: user.id, employee_code: String(employeeId), first_name, last_name, date_of_joining })

    const token = jwt.sign({ sub: user.id, email: user.email, role: user.role, login_id: user.login_id, must_change_password: user.must_change_password }, process.env.JWT_SECRET, { expiresIn: '12h' })
    res.status(201).json({ token, user: { id: user.id, email: user.email, role: user.role, login_id: user.login_id, must_change_password: user.must_change_password }, initialPassword })
  } catch (e) {
    res.status(500).json({ message: 'Failed to signup' })
  }
}

export async function login(req, res) {
  const { email, password, login_id } = req.body
  const where = email ? { email } : { login_id }
  const user = await User.findOne({ where })
  if (!user) return res.status(400).json({ message: 'Invalid credentials' })
  const ok = await bcrypt.compare(password, user.password_hash)
  if (!ok) return res.status(400).json({ message: 'Invalid credentials' })
  const token = jwt.sign({ sub: user.id, email: user.email, role: user.role, login_id: user.login_id, must_change_password: user.must_change_password }, process.env.JWT_SECRET, { expiresIn: '12h' })
  await user.update({ last_login: new Date() })
  res.json({ token, user: { id: user.id, email: user.email, role: user.role, login_id: user.login_id, must_change_password: user.must_change_password } })
}

export async function changePassword(req, res) {
  try {
    const { old_password, new_password } = req.body
    if (!old_password || !new_password) return res.status(400).json({ message: 'Both old and new passwords are required' })
    const user = await User.findByPk(req.user.id)
    const ok = await bcrypt.compare(old_password, user.password_hash)
    if (!ok) return res.status(400).json({ message: 'Old password is incorrect' })
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10)
    const password_hash = await bcrypt.hash(new_password, saltRounds)
    await user.update({ password_hash, must_change_password: false })
    const token = jwt.sign({ sub: user.id, email: user.email, role: user.role, login_id: user.login_id, must_change_password: user.must_change_password }, process.env.JWT_SECRET, { expiresIn: '12h' })
    res.json({ message: 'Password updated', token, user: { id: user.id, email: user.email, role: user.role, login_id: user.login_id, must_change_password: user.must_change_password } })
  } catch (e) {
    res.status(500).json({ message: 'Failed to change password' })
  }
}

export async function me(req, res) {
  res.json({ user: req.user })
}