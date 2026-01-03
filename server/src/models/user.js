import { DataTypes, Model } from 'sequelize'
import { sequelize } from '../config/db.js'

export class User extends Model {}
User.init({
  id: { type: DataTypes.INTEGER.UNSIGNED, autoIncrement: true, primaryKey: true },
  email: { type: DataTypes.STRING(191), allowNull: false, unique: true },
  // Added: company login identifier for RBAC login
  login_id: { type: DataTypes.STRING(100), allowNull: true, unique: true },
  password_hash: { type: DataTypes.STRING(100), allowNull: false },
  role: { type: DataTypes.ENUM('ADMIN','HR','EMPLOYEE'), allowNull: false, defaultValue: 'EMPLOYEE' },
  status: { type: DataTypes.ENUM('ACTIVE','INACTIVE'), allowNull: false, defaultValue: 'ACTIVE' },
  // Added: enforce password change on first login
  must_change_password: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
  last_login: { type: DataTypes.DATE, allowNull: true },
}, { sequelize, modelName: 'User', tableName: 'users', timestamps: true })