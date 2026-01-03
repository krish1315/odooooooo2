import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { sequelize } from './config/db.js'
import authRoutes from './routes/auth.js'
import profileRoutes from './routes/profiles.js'
import attendanceRoutes from './routes/attendance.js'
import leaveRoutes from './routes/leave.js'
import payrollRoutes from './routes/payroll.js'
import bcrypt from 'bcrypt'
import './models/index.js'
import { User } from './models/user.js'
import { EmployeeProfile } from './models/employeeProfile.js'
import { Attendance } from './models/attendance.js'
import leaveBalanceRoutes from './routes/leaveBalances.js'
import salaryRoutes from './routes/salary.js'
import invitesRoutes from './routes/invites.js'

dotenv.config()

const app = express()
// Strengthen CORS to explicitly allow frontend dev origins and headers
const allowedOrigins = ['http://localhost:5175','http://localhost:5174','http://localhost:5173']
app.use(cors({
  origin: (origin, callback) => {
    if (!origin) return callback(null, true) // allow non-browser requests
    if (allowedOrigins.includes(origin)) return callback(null, true)
    // Fallback: allow other localhost origins as well
    if (/^http:\/\/localhost:\d+$/i.test(origin)) return callback(null, true)
    return callback(null, true)
  },
  methods: ['GET','POST','PUT','DELETE','OPTIONS'],
  allowedHeaders: ['Content-Type','Authorization'],
  credentials: false,
  preflightContinue: false,
  optionsSuccessStatus: 204,
}))
// Ensure OPTIONS preflight is handled
app.options('*', cors())
app.use(express.json())

app.get('/health', (req, res) => res.json({ ok: true }))
app.use('/api/auth', authRoutes)
app.use('/api/profiles', profileRoutes)
app.use('/api/attendance', attendanceRoutes)
app.use('/api/leave', leaveRoutes)
app.use('/api/payroll', payrollRoutes)
app.use('/api/leave-balances', leaveBalanceRoutes)
app.use('/api/salary', salaryRoutes)
app.use('/api/invites', invitesRoutes)

const PORT = process.env.PORT || 4000

async function seedDemo() {
  const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS || '10', 10)
  const ensureUser = async (email, role, password) => {
    const exists = await User.findOne({ where: { email } })
    if (!exists) {
      const password_hash = await bcrypt.hash(password, saltRounds)
      return User.create({ email, role, password_hash, status: 'ACTIVE' })
    }
    return exists
  }
  const admin = await ensureUser('admin@dayflow.local', 'ADMIN', 'admin123')
  const hr = await ensureUser('hr@dayflow.local', 'HR', 'password123')
  const emp1 = await ensureUser('employee1@dayflow.local', 'EMPLOYEE', 'password123')
  const emp2 = await ensureUser('employee2@dayflow.local', 'EMPLOYEE', 'password123')

  // Seed minimal profiles, avoid duplicates by checking both user_id and employee_code
  const ensureProfile = async (user, code, first, last, managerId=null) => {
    const existsByUser = await EmployeeProfile.findOne({ where: { user_id: user.id } })
    const existsByCode = await EmployeeProfile.findOne({ where: { employee_code: code } })
    if (existsByUser || existsByCode) return
    await EmployeeProfile.create({ user_id: user.id, employee_code: code, first_name: first, last_name: last, department: 'Engineering', job_title: 'Developer', manager_user_id: managerId })
  }
  await ensureProfile(admin, 'EMP-ADMIN', 'Ada', 'Admin', null)
  await ensureProfile(hr, 'EMP-HR', 'Henry', 'HR', admin?.id)
  await ensureProfile(emp1, 'EMP-001', 'Eve', 'Employee', hr?.id)
  await ensureProfile(emp2, 'EMP-002', 'Ethan', 'Employee', hr?.id)

  // Seed sample attendance for employees
  const today = new Date().toISOString().slice(0,10)
  const seedAttendance = async (user) => {
    const existsAtt = await Attendance.findOne({ where: { user_id: user.id, date: today } })
    if (!existsAtt) await Attendance.create({ user_id: user.id, date: today, status: 'PRESENT', check_in: new Date() })
  }
  await seedAttendance(emp1)
  await seedAttendance(emp2)
}

async function ensureDevColumns() {
  if (sequelize.getDialect() !== 'sqlite') return
  // Add profile_picture to employee_profiles if missing
  const epCols = await sequelize.query("PRAGMA table_info('employee_profiles')", { type: sequelize.QueryTypes.SELECT })
  const hasProfilePic = epCols.some(c => c.name === 'profile_picture')
  if (!hasProfilePic) {
    await sequelize.query("ALTER TABLE employee_profiles ADD COLUMN profile_picture VARCHAR(255)")
  }
  // Add decision_comment to leave_requests if missing
  const lrCols = await sequelize.query("PRAGMA table_info('leave_requests')", { type: sequelize.QueryTypes.SELECT })
  const hasDecision = lrCols.some(c => c.name === 'decision_comment')
  if (!hasDecision) {
    await sequelize.query("ALTER TABLE leave_requests ADD COLUMN decision_comment VARCHAR(255)")
  }
  // Add missing columns to users for dev convenience
  const userCols = await sequelize.query("PRAGMA table_info('users')", { type: sequelize.QueryTypes.SELECT })
  const hasLoginId = userCols.some(c => c.name === 'login_id')
  const hasMustChange = userCols.some(c => c.name === 'must_change_password')
  const hasLastLogin = userCols.some(c => c.name === 'last_login')
  if (!hasLoginId) {
    await sequelize.query("ALTER TABLE users ADD COLUMN login_id VARCHAR(100)")
  }
  if (!hasMustChange) {
    await sequelize.query("ALTER TABLE users ADD COLUMN must_change_password TINYINT DEFAULT 0")
  }
  if (!hasLastLogin) {
    await sequelize.query("ALTER TABLE users ADD COLUMN last_login DATETIME")
  }
}

async function start() {
  try {
    await sequelize.authenticate()
    await sequelize.sync()
    await ensureDevColumns()
    // Seed demo data, but don't fail server start if it errors
    try {
      await seedDemo()
    } catch (seedErr) {
      console.error('Seed demo failed:', seedErr)
    }
    app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`))
  } catch (e) {
    console.error('Failed to start server', e)
    process.exit(1)
  }
}

start()