import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/db.js'

export class EmployeeInvite extends Model {}
EmployeeInvite.init({
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  email: { type: DataTypes.STRING(191), allowNull: false },
  employee_code: { type: DataTypes.STRING(50), allowNull: false, unique: true },
  first_name: { type: DataTypes.STRING(100) },
  last_name: { type: DataTypes.STRING(100) },
  department: { type: DataTypes.STRING(100) },
  job_title: { type: DataTypes.STRING(100) },
  date_of_joining: { type: DataTypes.DATEONLY },
  created_by_user_id: { type: DataTypes.INTEGER.UNSIGNED },
  used_at: { type: DataTypes.DATE, allowNull: true },
}, { sequelize, modelName: 'EmployeeInvite', tableName: 'employee_invites', timestamps: true })

export default EmployeeInvite