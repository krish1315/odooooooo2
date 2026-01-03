import jwt from 'jsonwebtoken'

export function auth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!token) return res.status(401).json({ message: 'Unauthorized' })
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    req.user = { id: payload.sub, email: payload.email, role: payload.role, login_id: payload.login_id, must_change_password: payload.must_change_password }
    next()
  } catch (e) {
    return res.status(401).json({ message: 'Unauthorized' })
  }
}