import { SalaryStructure } from '../models/salaryStructure.js'
import { SalaryComponent } from '../models/salaryComponent.js'

export async function listUserStructures(req, res) {
  try {
    const rows = await SalaryStructure.findAll({ where: { user_id: req.user.id }, order: [['createdAt','DESC']] })
    res.json(rows)
  } catch (e) {
    res.status(500).json({ message: 'Failed to load salary structures' })
  }
}

export async function getStructure(req, res) {
  try {
    const row = await SalaryStructure.findByPk(req.params.id, { include: [{ model: SalaryComponent, as: 'components' }] })
    if (!row) return res.status(404).json({ message: 'Not found' })
    res.json(row)
  } catch (e) {
    res.status(500).json({ message: 'Failed to load structure' })
  }
}

export async function upsertStructure(req, res) {
  try {
    const { user_id, name, effective_from=null, effective_to=null, status='ACTIVE', components=[] } = req.body
    const [structure] = await SalaryStructure.upsert({ id: req.params.id || undefined, user_id, name, effective_from, effective_to, status })
    if (Array.isArray(components)) {
      // Replace components
      await SalaryComponent.destroy({ where: { structure_id: structure.id } })
      for (const c of components) {
        await SalaryComponent.create({ structure_id: structure.id, name: c.name, type: c.type, amount: c.amount })
      }
    }
    const withComps = await SalaryStructure.findByPk(structure.id, { include: [{ model: SalaryComponent, as: 'components' }] })
    res.json(withComps)
  } catch (e) {
    res.status(500).json({ message: 'Failed to save structure' })
  }
}