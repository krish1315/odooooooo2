import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/db.js'

export class SalaryComponent extends Model {}
SalaryComponent.init({
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  structure_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  name: { type: DataTypes.STRING(100), allowNull: false },
  type: { type: DataTypes.ENUM('EARNING','DEDUCTION'), allowNull: false },
  amount: { type: DataTypes.DECIMAL(10,2), allowNull: false },
}, { sequelize, modelName: 'SalaryComponent', tableName: 'salary_components', timestamps: true })

export default SalaryComponent