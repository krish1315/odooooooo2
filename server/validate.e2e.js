// E2E validation script for Dayflow HRMS backend
// Runs through auth, profiles, attendance, leave, and payroll endpoints and prints a summary

(async () => {
  const base = 'http://localhost:4000'
  async function j(res) {
    if (!res.ok) {
      const txt = await res.text().catch(() => '')
      throw new Error(`HTTP ${res.status} ${res.statusText}: ${txt}`)
    }
    return res.json()
  }

  // Health
  const health = await j(await fetch(base + '/health'))

  // Employee login
  const empLogin = await j(await fetch(base + '/api/auth/login', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'employee@dayflow.local', password: 'password123' })
  }))
  const empToken = empLogin.token
  const empHeaders = { Authorization: 'Bearer ' + empToken, 'Content-Type': 'application/json' }

  // Me
  const me = await j(await fetch(base + '/api/auth/me', { headers: empHeaders }))

  // Profile get & update
  const profBefore = await j(await fetch(base + '/api/profiles/me', { headers: empHeaders }))
  const profAfter = await j(await fetch(base + '/api/profiles/me', {
    method: 'PUT', headers: empHeaders,
    body: JSON.stringify({ profile_picture: 'https://example.com/avatar.svg', phone: '1234567890', address: '123 Main St' })
  }))

  // Attendance: check-out & list
  const checkout = await j(await fetch(base + '/api/attendance/check-out', { method: 'POST', headers: empHeaders }))
  const myAttendance = await j(await fetch(base + '/api/attendance/me', { headers: empHeaders }))

  // Leave: apply & list
  const start = new Date(Date.now() + 2 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  const end = new Date(Date.now() + 4 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  const leaveApply = await j(await fetch(base + '/api/leave', {
    method: 'POST', headers: empHeaders,
    body: JSON.stringify({ type: 'ANNUAL', start_date: start, end_date: end, remarks: 'Family trip' })
  }))
  const myLeaves = await j(await fetch(base + '/api/leave/me', { headers: empHeaders }))

  // Admin login
  const adminLogin = await j(await fetch(base + '/api/auth/login', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@dayflow.local', password: 'admin123' })
  }))
  const adminToken = adminLogin.token
  const adminHeaders = { Authorization: 'Bearer ' + adminToken, 'Content-Type': 'application/json' }

  // Admin endpoints
  const allAttendance = await j(await fetch(base + '/api/attendance/', { headers: adminHeaders }))
  const decide = await j(await fetch(base + `/api/leave/${leaveApply.id}/decision`, {
    method: 'PUT', headers: adminHeaders,
    body: JSON.stringify({ status: 'APPROVED', comment: 'Enjoy' })
  }))

  // Payroll: upsert & my payroll
  const payUp = await j(await fetch(base + '/api/payroll', {
    method: 'POST', headers: adminHeaders,
    body: JSON.stringify({ user_id: me.user.id, period_month: new Date().getMonth() + 1, period_year: new Date().getFullYear(), base_salary: 5000, bonus: 300, deductions: 50, taxes: 500 })
  }))
  const myPayroll = await j(await fetch(base + '/api/payroll/me', { headers: empHeaders }))

  const summary = {
    health,
    empLogin: { user: empLogin.user },
    me,
    profBefore,
    profAfter,
    checkout,
    myAttendanceCount: Array.isArray(myAttendance) ? myAttendance.length : null,
    leaveApply,
    myLeavesCount: Array.isArray(myLeaves) ? myLeaves.length : null,
    adminLogin: { user: adminLogin.user },
    allAttendanceCount: Array.isArray(allAttendance) ? allAttendance.length : null,
    decide,
    payUp,
    myPayrollCount: Array.isArray(myPayroll) ? myPayroll.length : null
  }

  console.log(JSON.stringify(summary, null, 2))
})().catch(err => {
  console.error('E2E validation failed:', err && (err.stack || err.message || err))
  process.exit(1)
})