import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/db.js'

export class EmployeeProfile extends Model {}
EmployeeProfile.init({
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, unique: true },
  employee_code: { type: DataTypes.STRING(50), allowNull: false, unique: true },
  first_name: { type: DataTypes.STRING(100), allowNull: false },
  last_name: { type: DataTypes.STRING(100), allowNull: false },
  department: { type: DataTypes.STRING(100) },
  job_title: { type: DataTypes.STRING(100) },
  date_of_joining: { type: DataTypes.DATEONLY },
  manager_user_id: { type: DataTypes.INTEGER.UNSIGNED },
  phone: { type: DataTypes.STRING(30) },
  address: { type: DataTypes.STRING(255) },
  profile_picture: { type: DataTypes.STRING(255) },
}, { sequelize, modelName: 'EmployeeProfile', tableName: 'employee_profiles', timestamps: true })