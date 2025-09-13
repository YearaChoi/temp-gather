const cron = require('node-cron');
const WeatherService = require('./weatherService');
const Database = require('./database');

class TemperatureScheduler {
    constructor() {
        this.weatherService = new WeatherService();
        this.database = new Database();
        this.isRunning = false;
    }

    async collectTemperatureData() {
        try {
            console.log(`[${new Date().toLocaleString()}] 온도 데이터 수집 시작...`);
            
            let weatherData;
            try {
                weatherData = await this.weatherService.getCurrentWeather();
            } catch (error) {
                console.log('API 호출 실패, 더미 데이터 사용:', error.message);
                weatherData = await this.weatherService.getDummyWeather();
            }

            await this.database.insertTemperatureData(
                weatherData.temperature,
                weatherData.humidity,
                weatherData.location
            );

            console.log(`[${new Date().toLocaleString()}] 온도 데이터 수집 완료: ${weatherData.temperature}°C`);
        } catch (error) {
            console.error('온도 데이터 수집 중 오류 발생:', error.message);
        }
    }

    start() {
        if (this.isRunning) {
            console.log('스케줄러가 이미 실행 중입니다.');
            return;
        }

        console.log('온도 수집 스케줄러 시작 (15분마다 실행)');
        
        // 15분마다 실행 (매시 0분, 15분, 30분, 45분)
        cron.schedule('*/15 * * * *', () => {
            this.collectTemperatureData();
        });

        // 서버 시작 시 즉시 한 번 실행
        this.collectTemperatureData();

        this.isRunning = true;
    }

    stop() {
        if (!this.isRunning) {
            console.log('스케줄러가 실행 중이 아닙니다.');
            return;
        }

        cron.destroy();
        this.isRunning = false;
        console.log('온도 수집 스케줄러 중지');
    }

    async close() {
        this.stop();
        await this.database.close();
    }
}

module.exports = TemperatureScheduler;
