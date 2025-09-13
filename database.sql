-- 온도 모니터링 데이터베이스 스키마
CREATE DATABASE IF NOT EXISTS yc_temp;
USE yc_temp;

-- 온도 데이터 테이블
CREATE TABLE IF NOT EXISTS temperature_data (
    id INT AUTO_INCREMENT PRIMARY KEY,
    temperature DECIMAL(5,2) NOT NULL COMMENT '온도 (섭씨)',
    humidity INT COMMENT '습도 (%)',
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '기록 시간',
    location VARCHAR(50) DEFAULT '금천구' COMMENT '지역',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '생성 시간'
);

-- 인덱스 생성 (성능 최적화)
CREATE INDEX idx_recorded_at ON temperature_data(recorded_at);
CREATE INDEX idx_location ON temperature_data(location);

-- 샘플 데이터 (선택사항)
INSERT INTO temperature_data (temperature, humidity, location) VALUES 
(15.5, 65, '금천구'),
(16.2, 62, '금천구'),
(14.8, 68, '금천구');
