import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/db.js'

export class LeaveBalance extends Model {}
LeaveBalance.init({
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, unique: true },
  annual_balance: { type: DataTypes.DECIMAL(5,2), defaultValue: 0 },
  sick_balance: { type: DataTypes.DECIMAL(5,2), defaultValue: 0 },
}, { sequelize, modelName: 'LeaveBalance', tableName: 'leave_balances', timestamps: true })

export default LeaveBalance