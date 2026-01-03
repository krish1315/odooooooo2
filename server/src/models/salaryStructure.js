import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/db.js'

export class SalaryStructure extends Model {}
SalaryStructure.init({
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  name: { type: DataTypes.STRING(100), allowNull: false },
  effective_from: { type: DataTypes.DATEONLY },
  effective_to: { type: DataTypes.DATEONLY },
  status: { type: DataTypes.ENUM('ACTIVE','DRAFT','INACTIVE'), defaultValue: 'ACTIVE' },
}, { sequelize, modelName: 'SalaryStructure', tableName: 'salary_structures', timestamps: true })

export default SalaryStructure