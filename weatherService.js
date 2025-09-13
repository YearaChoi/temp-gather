const axios = require('axios');
require('dotenv').config();

class WeatherService {
    constructor() {
        this.apiKey = process.env.OPENWEATHER_API_KEY;
        this.baseURL = 'https://api.openweathermap.org/data/2.5/weather';
        // 서울시 금천구 좌표
        this.lat = 37.48007704524297;
        this.lon = 126.88638643794371;
    }

    async getCurrentWeather() {
        try {
            if (!this.apiKey || this.apiKey === 'your_api_key_here') {
                throw new Error('OpenWeatherMap API 키가 설정되지 않았습니다. .env 파일을 확인하세요.');
            }

            const response = await axios.get(this.baseURL, {
                params: {
                    lat: this.lat,
                    lon: this.lon,
                    appid: this.apiKey,
                    units: 'metric', // 섭씨 온도
                    lang: 'kr' // 한국어
                }
            });

            return {
                temperature: response.data.main.temp,
                humidity: response.data.main.humidity,
                description: response.data.weather[0].description,
                location: response.data.name,
                timestamp: new Date()
            };
        } catch (error) {
            console.error('날씨 데이터 가져오기 실패:', error.message);
            throw error;
        }
    }

    // 테스트용 더미 데이터 생성 (API 키가 없을 때)
    async getDummyWeather() {
        const baseTemp = 15;
        const variation = Math.random() * 10 - 5; // -5 ~ +5도 변화
        const temperature = Math.round((baseTemp + variation) * 10) / 10;
        const humidity = Math.floor(Math.random() * 30) + 50; // 50-80%

        return {
            temperature: temperature,
            humidity: humidity,
            description: '맑음',
            location: '금천구',
            timestamp: new Date()
        };
    }
}

module.exports = WeatherService;
