const mariadb = require('mariadb');
require('dotenv').config();

class Database {
    constructor() {
        this.pool = mariadb.createPool({
            host: process.env.DB_HOST,
            port: process.env.DB_PORT,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME,
            connectionLimit: 5
        });
    }

    async getConnection() {
        try {
            return await this.pool.getConnection();
        } catch (error) {
            console.error('데이터베이스 연결 실패:', error.message);
            throw error;
        }
    }

    async insertTemperatureData(temperature, humidity, location = '금천구') {
        const conn = await this.getConnection();
        try {
            const result = await conn.query(
                'INSERT INTO temperature_data (temperature, humidity, location) VALUES (?, ?, ?)',
                [temperature, humidity, location]
            );
            console.log(`온도 데이터 저장 완료: ${temperature}°C, 습도: ${humidity}%`);
            return result;
        } catch (error) {
            console.error('온도 데이터 저장 실패:', error.message);
            throw error;
        } finally {
            conn.release();
        }
    }

    async getTemperatureData(limit = 100) {
        const conn = await this.getConnection();
        try {
            const rows = await conn.query(
                'SELECT * FROM temperature_data ORDER BY recorded_at DESC LIMIT ?',
                [limit]
            );
            return rows;
        } catch (error) {
            console.error('온도 데이터 조회 실패:', error.message);
            throw error;
        } finally {
            conn.release();
        }
    }

    async getTemperatureDataByDateRange(startDate, endDate) {
        const conn = await this.getConnection();
        try {
            const rows = await conn.query(
                'SELECT * FROM temperature_data WHERE recorded_at BETWEEN ? AND ? ORDER BY recorded_at ASC',
                [startDate, endDate]
            );
            return rows;
        } catch (error) {
            console.error('기간별 온도 데이터 조회 실패:', error.message);
            throw error;
        } finally {
            conn.release();
        }
    }

    async getLatestTemperature() {
        const conn = await this.getConnection();
        try {
            const rows = await conn.query(
                'SELECT * FROM temperature_data ORDER BY recorded_at DESC LIMIT 1'
            );
            return rows[0] || null;
        } catch (error) {
            console.error('최신 온도 데이터 조회 실패:', error.message);
            throw error;
        } finally {
            conn.release();
        }
    }

    async close() {
        await this.pool.end();
    }
}

module.exports = Database;
