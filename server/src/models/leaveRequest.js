import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/db.js'

export class LeaveRequest extends Model {}
LeaveRequest.init({
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  type: { type: DataTypes.ENUM('ANNUAL','SICK','UNPAID','OTHER'), allowNull: false },
  start_date: { type: DataTypes.DATEONLY, allowNull: false },
  end_date: { type: DataTypes.DATEONLY, allowNull: false },
  days: { type: DataTypes.DECIMAL(5,2), allowNull: false },
  status: { type: DataTypes.ENUM('PENDING','APPROVED','REJECTED','CANCELLED'), defaultValue: 'PENDING' },
  approver_id: { type: DataTypes.INTEGER.UNSIGNED },
  decision_comment: { type: DataTypes.STRING(255) },
  reason: { type: DataTypes.TEXT },
}, { sequelize, modelName: 'LeaveRequest', tableName: 'leave_requests', timestamps: true, indexes: [{ fields: ['user_id','status'] }, { fields: ['start_date','end_date'] }] })