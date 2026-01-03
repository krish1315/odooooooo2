import { Sequelize } from 'sequelize'
import dotenv from 'dotenv'
dotenv.config()

const dialect = (process.env.DB_DIALECT || '').toLowerCase()
const hasHost = !!process.env.DB_HOST

export const sequelize = dialect === 'postgres'
  ? new Sequelize(
      process.env.DB_NAME || 'dayflow_dev',
      process.env.DB_USER || 'postgres',
      process.env.DB_PASS || '',
      {
        host: process.env.DB_HOST || '127.0.0.1',
        port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : undefined,
        dialect: 'postgres',
        logging: false,
      }
    )
  : (dialect === 'mysql' || hasHost)
  ? new Sequelize(
      process.env.DB_NAME || 'dayflow_dev',
      process.env.DB_USER || 'root',
      process.env.DB_PASS || '',
      {
        host: process.env.DB_HOST || '127.0.0.1',
        port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : undefined,
        dialect: 'mysql',
        logging: false,
      }
    )
  : new Sequelize({
      dialect: 'sqlite',
      storage: './dev.sqlite',
      logging: false,
    })