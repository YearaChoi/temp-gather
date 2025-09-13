const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const Database = require('./database');
const TemperatureScheduler = require('./scheduler');

const app = express();
const PORT = process.env.PORT || 3000;

// 미들웨어 설정
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// 데이터베이스 및 스케줄러 초기화
const database = new Database();
const scheduler = new TemperatureScheduler();

// API 엔드포인트들
app.get('/api/temperature/latest', async (req, res) => {
    try {
        const latestData = await database.getLatestTemperature();
        res.json({
            success: true,
            data: latestData
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

app.get('/api/temperature/history', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 100;
        const data = await database.getTemperatureData(limit);
        res.json({
            success: true,
            data: data
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

app.get('/api/temperature/range', async (req, res) => {
    try {
        const { startDate, endDate } = req.query;
        
        if (!startDate || !endDate) {
            return res.status(400).json({
                success: false,
                error: 'startDate와 endDate 파라미터가 필요합니다.'
            });
        }

        const data = await database.getTemperatureDataByDateRange(startDate, endDate);
        res.json({
            success: true,
            data: data
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// CSV 다운로드 엔드포인트
app.get('/api/temperature/csv', async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 1000;
        const { startDate, endDate } = req.query;
        
        let data;
        if (startDate && endDate) {
            data = await database.getTemperatureDataByDateRange(startDate, endDate);
        } else {
            data = await database.getTemperatureData(limit);
        }

        // CSV 헤더
        const csvHeader = 'ID,온도(°C),습도(%),기록시간,지역,생성시간\n';
        
        // CSV 데이터 생성
        const csvData = data.map(row => {
            const recordedAt = new Date(row.recorded_at).toLocaleString('ko-KR');
            const createdAt = new Date(row.created_at).toLocaleString('ko-KR');
            return `${row.id},${row.temperature},${row.humidity || ''},${recordedAt},${row.location},${createdAt}`;
        }).join('\n');

        const csv = csvHeader + csvData;

        // CSV 파일로 응답
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', `attachment; filename="temperature_data_${new Date().toISOString().split('T')[0]}.csv"`);
        res.send('\uFEFF' + csv); // BOM 추가로 한글 깨짐 방지
    } catch (error) {
        res.status(500).json({
            success: false,
            error: error.message
        });
    }
});

// 메인 페이지
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// 서버 시작
app.listen(PORT, () => {
    console.log(`서버가 포트 ${PORT}에서 실행 중입니다.`);
    console.log(`웹 인터페이스: http://localhost:${PORT}`);
    
    // 온도 수집 스케줄러 시작
    scheduler.start();
});

// Graceful shutdown
process.on('SIGINT', async () => {
    console.log('\n서버 종료 중...');
    await scheduler.close();
    await database.close();
    process.exit(0);
});

process.on('SIGTERM', async () => {
    console.log('\n서버 종료 중...');
    await scheduler.close();
    await database.close();
    process.exit(0);
});
