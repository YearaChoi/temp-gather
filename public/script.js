class TemperatureMonitor {
    constructor() {
        this.chart = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadCurrentTemperature();
        this.loadTemperatureHistory();
        this.initializeChart();
        
        // 30초마다 현재 온도 업데이트
        setInterval(() => {
            this.loadCurrentTemperature();
        }, 30000);
    }

    setupEventListeners() {
        document.getElementById('refreshChart').addEventListener('click', () => {
            this.loadTemperatureHistory();
        });

        document.getElementById('refreshTable').addEventListener('click', () => {
            this.loadTemperatureHistory();
        });

        document.getElementById('timeRange').addEventListener('change', () => {
            this.loadTemperatureHistory();
        });

        document.getElementById('recordLimit').addEventListener('change', () => {
            this.loadTemperatureHistory();
        });

        document.getElementById('downloadCSV').addEventListener('click', () => {
            this.downloadCSV();
        });
    }

    async loadCurrentTemperature() {
        try {
            const response = await fetch('/api/temperature/latest');
            const result = await response.json();
            
            if (result.success && result.data) {
                this.updateCurrentTemperatureDisplay(result.data);
            }
        } catch (error) {
            console.error('현재 온도 로드 실패:', error);
        }
    }

    async loadTemperatureHistory() {
        try {
            const limit = document.getElementById('recordLimit').value;
            const response = await fetch(`/api/temperature/history?limit=${limit}`);
            const result = await response.json();
            
            if (result.success && result.data) {
                this.updateChart(result.data);
                this.updateTable(result.data);
                this.updateStatistics(result.data);
            }
        } catch (error) {
            console.error('온도 기록 로드 실패:', error);
        }
    }

    updateCurrentTemperatureDisplay(data) {
        const tempElement = document.getElementById('currentTemp');
        const humidityElement = document.getElementById('currentHumidity');
        const lastUpdateElement = document.getElementById('lastUpdate');

        tempElement.textContent = data.temperature;
        tempElement.className = 'temperature ' + this.getTemperatureClass(data.temperature);
        
        humidityElement.textContent = data.humidity || '--';
        
        const updateTime = new Date(data.recorded_at).toLocaleString('ko-KR');
        lastUpdateElement.textContent = updateTime;
    }

    getTemperatureClass(temperature) {
        if (temperature < 0) return 'temp-cold';
        if (temperature < 10) return 'temp-cold';
        if (temperature < 20) return 'temp-mild';
        if (temperature < 30) return 'temp-warm';
        return 'temp-hot';
    }

    updateStatistics(data) {
        if (data.length === 0) return;

        const temperatures = data.map(d => d.temperature);
        const maxTemp = Math.max(...temperatures);
        const minTemp = Math.min(...temperatures);
        const avgTemp = (temperatures.reduce((a, b) => a + b, 0) / temperatures.length).toFixed(1);

        document.getElementById('maxTemp').textContent = maxTemp + '°C';
        document.getElementById('minTemp').textContent = minTemp + '°C';
        document.getElementById('avgTemp').textContent = avgTemp + '°C';
        document.getElementById('recordCount').textContent = data.length;
    }

    updateTable(data) {
        const tbody = document.getElementById('dataTableBody');
        tbody.innerHTML = '';

        data.forEach(item => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${new Date(item.recorded_at).toLocaleString('ko-KR')}</td>
                <td class="${this.getTemperatureClass(item.temperature)}">${item.temperature}°C</td>
                <td>${item.humidity || '--'}%</td>
                <td>${item.location}</td>
            `;
            tbody.appendChild(row);
        });
    }

    initializeChart() {
        const ctx = document.getElementById('temperatureChart').getContext('2d');
        
        this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [{
                    label: '온도 (°C)',
                    data: [],
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    borderWidth: 2,
                    fill: true,
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    }
                },
                scales: {
                    x: {
                        display: true,
                        title: {
                            display: true,
                            text: '시간'
                        }
                    },
                    y: {
                        display: true,
                        title: {
                            display: true,
                            text: '온도 (°C)'
                        }
                    }
                },
                interaction: {
                    intersect: false,
                    mode: 'index'
                }
            }
        });
    }

    updateChart(data) {
        if (!this.chart) return;

        // 시간 범위 필터링
        const timeRange = parseInt(document.getElementById('timeRange').value);
        const now = new Date();
        const cutoffTime = new Date(now.getTime() - (timeRange * 60 * 60 * 1000));
        
        const filteredData = data.filter(item => 
            new Date(item.recorded_at) >= cutoffTime
        );

        // 데이터 정렬 (시간순)
        filteredData.sort((a, b) => new Date(a.recorded_at) - new Date(b.recorded_at));

        const labels = filteredData.map(item => 
            new Date(item.recorded_at).toLocaleString('ko-KR', {
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })
        );

        const temperatures = filteredData.map(item => item.temperature);

        this.chart.data.labels = labels;
        this.chart.data.datasets[0].data = temperatures;
        this.chart.update();
    }

    async downloadCSV() {
        try {
            // 다운로드 버튼 상태 변경
            const downloadBtn = document.getElementById('downloadCSV');
            const originalText = downloadBtn.textContent;
            downloadBtn.textContent = '다운로드 중...';
            downloadBtn.disabled = true;

            // 현재 설정된 필터 값들 가져오기
            const limit = document.getElementById('recordLimit').value;
            
            // CSV 다운로드 URL 생성
            let downloadUrl = `/api/temperature/csv?limit=${limit}`;
            
            // 날짜 범위가 있다면 추가 (향후 확장 가능)
            // const startDate = document.getElementById('startDate')?.value;
            // const endDate = document.getElementById('endDate')?.value;
            // if (startDate && endDate) {
            //     downloadUrl += `&startDate=${startDate}&endDate=${endDate}`;
            // }

            // 파일 다운로드 실행
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.download = `temperature_data_${new Date().toISOString().split('T')[0]}.csv`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            // 성공 메시지 표시
            this.showNotification('CSV 파일이 다운로드되었습니다!', 'success');

        } catch (error) {
            console.error('CSV 다운로드 실패:', error);
            this.showNotification('CSV 다운로드에 실패했습니다.', 'error');
        } finally {
            // 버튼 상태 복원
            const downloadBtn = document.getElementById('downloadCSV');
            downloadBtn.textContent = '📥 CSV 다운로드';
            downloadBtn.disabled = false;
        }
    }

    showNotification(message, type = 'info') {
        // 알림 요소 생성
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.textContent = message;
        
        // 스타일 적용
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 600;
            z-index: 1000;
            opacity: 0;
            transform: translateX(100%);
            transition: all 0.3s ease;
            max-width: 300px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        `;

        // 타입별 배경색 설정
        switch(type) {
            case 'success':
                notification.style.background = 'linear-gradient(135deg, #28a745, #20c997)';
                break;
            case 'error':
                notification.style.background = 'linear-gradient(135deg, #dc3545, #e74c3c)';
                break;
            default:
                notification.style.background = 'linear-gradient(135deg, #667eea, #764ba2)';
        }

        // DOM에 추가
        document.body.appendChild(notification);

        // 애니메이션 실행
        setTimeout(() => {
            notification.style.opacity = '1';
            notification.style.transform = 'translateX(0)';
        }, 100);

        // 3초 후 제거
        setTimeout(() => {
            notification.style.opacity = '0';
            notification.style.transform = 'translateX(100%)';
            setTimeout(() => {
                if (notification.parentNode) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// 페이지 로드 시 초기화
document.addEventListener('DOMContentLoaded', () => {
    new TemperatureMonitor();
});
