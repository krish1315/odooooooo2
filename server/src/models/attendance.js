import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/db.js'

export class Attendance extends Model {}
Attendance.init({
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  user_id: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
  date: { type: DataTypes.DATEONLY, allowNull: false },
  check_in: { type: DataTypes.DATE },
  check_out: { type: DataTypes.DATE },
  status: { type: DataTypes.ENUM('PRESENT','ABSENT','HALF_DAY','LEAVE'), defaultValue: 'PRESENT' },
  total_hours: { type: DataTypes.DECIMAL(5,2) },
  notes: { type: DataTypes.STRING(255) },
}, { sequelize, modelName: 'Attendance', tableName: 'attendance', timestamps: true, indexes: [{ unique: true, fields: ['user_id','date'] }] })