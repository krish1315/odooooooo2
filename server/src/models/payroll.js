import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/db.js'

export class Payroll extends Model {}
Payroll.init({
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  period_month: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false },
  period_year: { type: DataTypes.SMALLINT.UNSIGNED, allowNull: false },
  base_salary: { type: DataTypes.DECIMAL(10,2), allowNull: false },
  bonus: { type: DataTypes.DECIMAL(10,2), allowNull: false, defaultValue: 0 },
  deductions: { type: DataTypes.DECIMAL(10,2), allowNull: false, defaultValue: 0 },
  taxes: { type: DataTypes.DECIMAL(10,2), allowNull: false, defaultValue: 0 },
  net_pay: { type: DataTypes.DECIMAL(10,2), allowNull: false },
  status: { type: DataTypes.ENUM('DRAFT','LOCKED','PAID'), allowNull: false, defaultValue: 'DRAFT' },
  paid_on: { type: DataTypes.DATEONLY },
}, { sequelize, modelName: 'Payroll', tableName: 'payroll', timestamps: true, indexes: [{ unique: true, fields: ['user_id','period_month','period_year'] }, { fields: ['period_year','period_month'] }] })