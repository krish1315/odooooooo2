import { User } from './user.js'
import { EmployeeProfile } from './employeeProfile.js'
import { Attendance } from './attendance.js'
import { LeaveRequest } from './leaveRequest.js'
import { Payroll } from './payroll.js'
import { LeaveBalance } from './leaveBalance.js'
import { SalaryStructure } from './salaryStructure.js'
import { SalaryComponent } from './salaryComponent.js'
import { EmployeeInvite } from './employeeInvite.js'

// Associations
User.hasOne(EmployeeProfile, { foreignKey: 'user_id', as: 'profile', onDelete: 'CASCADE' })
EmployeeProfile.belongsTo(User, { foreignKey: 'user_id', as: 'user' })
// Fix: manager relationship belongs on EmployeeProfile, not User
EmployeeProfile.belongsTo(User, { foreignKey: 'manager_user_id', as: 'manager' })

User.hasMany(Attendance, { foreignKey: 'user_id', as: 'attendance', onDelete: 'CASCADE' })
Attendance.belongsTo(User, { foreignKey: 'user_id', as: 'user' })

User.hasMany(LeaveRequest, { foreignKey: 'user_id', as: 'leaveRequests', onDelete: 'CASCADE' })
LeaveRequest.belongsTo(User, { foreignKey: 'user_id', as: 'requester' })
LeaveRequest.belongsTo(User, { foreignKey: 'approver_id', as: 'approver' })

User.hasMany(Payroll, { foreignKey: 'user_id', as: 'payrolls', onDelete: 'CASCADE' })
Payroll.belongsTo(User, { foreignKey: 'user_id', as: 'user' })

// Leave balances
User.hasOne(LeaveBalance, { foreignKey: 'user_id', as: 'leaveBalance', onDelete: 'CASCADE' })
LeaveBalance.belongsTo(User, { foreignKey: 'user_id', as: 'user' })

// Salary associations
User.hasMany(SalaryStructure, { foreignKey: 'user_id', as: 'salaryStructures', onDelete: 'CASCADE' })
SalaryStructure.belongsTo(User, { foreignKey: 'user_id', as: 'user' })
SalaryStructure.hasMany(SalaryComponent, { foreignKey: 'structure_id', as: 'components', onDelete: 'CASCADE' })
SalaryComponent.belongsTo(SalaryStructure, { foreignKey: 'structure_id', as: 'structure' })

export { User, EmployeeProfile, Attendance, LeaveRequest, Payroll, LeaveBalance, SalaryStructure, SalaryComponent, EmployeeInvite }