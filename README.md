# 서울시 금천구 온도 모니터링 서비스

서울시 금천구의 현재 온도를 15분 단위로 자동 수집하고 웹 인터페이스로 확인할 수 있는 Node.js 기반 서비스입니다.

## 주요 기능

- 🌡️ **실시간 온도 수집**: 15분마다 자동으로 온도 데이터 수집
- 📊 **데이터 시각화**: Chart.js를 사용한 온도 변화 그래프
- 📱 **반응형 웹 UI**: 모바일과 데스크톱에서 모두 사용 가능
- 🗄️ **데이터 저장**: MariaDB를 사용한 안정적인 데이터 저장
- 📈 **통계 정보**: 최고/최저/평균 온도 및 기록 수 표시

## 기술 스택

- **Backend**: Node.js, Express.js
- **Database**: MariaDB
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Charts**: Chart.js
- **Weather API**: OpenWeatherMap API
- **Scheduling**: node-cron

## 설치 및 실행

### 1. 의존성 설치

```bash
npm install
```

### 2. MariaDB 설정

MariaDB를 설치하고 데이터베이스를 생성하세요:

```sql
-- MariaDB에 접속하여 실행
mysql -u root -p < database.sql
```

### 3. 환경 변수 설정

`.env` 파일을 편집하여 데이터베이스 정보와 API 키를 설정하세요:

```env
# MariaDB 설정
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=temperature_monitor

# OpenWeatherMap API 키 (https://openweathermap.org/api 에서 발급받으세요)
OPENWEATHER_API_KEY=your_api_key_here

# 서버 설정
PORT=3000
```

### 4. OpenWeatherMap API 키 발급

1. [OpenWeatherMap](https://openweathermap.org/api)에 가입
2. 무료 API 키 발급 (하루 1000회 호출 제한)
3. `.env` 파일에 API 키 입력

### 5. 서버 실행

```bash
# 개발 모드 (nodemon 사용)
npm run dev

# 프로덕션 모드
npm start
```

### 6. 웹 인터페이스 접속

브라우저에서 `http://localhost:3000`에 접속하여 온도 모니터링 대시보드를 확인하세요.

## 프로젝트 구조

```
외기온도_스크립트/
├── server.js              # Express 서버 메인 파일
├── weatherService.js      # 날씨 API 연동 서비스
├── database.js            # MariaDB 연결 및 쿼리 관리
├── scheduler.js           # 15분마다 데이터 수집 스케줄러
├── database.sql           # 데이터베이스 스키마
├── package.json           # 프로젝트 의존성
├── .env                   # 환경 변수 설정
├── public/                # 정적 파일 (웹 UI)
│   ├── index.html         # 메인 HTML 페이지
│   ├── style.css          # CSS 스타일
│   └── script.js          # JavaScript 기능
└── README.md              # 프로젝트 문서
```

## API 엔드포인트

- `GET /api/temperature/latest` - 최신 온도 데이터 조회
- `GET /api/temperature/history?limit=100` - 온도 기록 조회
- `GET /api/temperature/range?startDate=2024-01-01&endDate=2024-01-31` - 기간별 온도 데이터 조회

## 주요 기능 설명

### 자동 데이터 수집
- 15분마다 OpenWeatherMap API를 호출하여 현재 온도 수집
- API 호출 실패 시 더미 데이터로 대체하여 서비스 중단 방지
- 수집된 데이터는 MariaDB에 자동 저장

### 웹 대시보드
- **현재 온도**: 실시간 온도, 습도, 마지막 업데이트 시간
- **통계 정보**: 오늘의 최고/최저/평균 온도 및 기록 수
- **온도 그래프**: 시간대별 온도 변화를 시각화
- **데이터 테이블**: 최근 기록을 테이블 형태로 표시

### 반응형 디자인
- 모바일과 데스크톱에서 모두 최적화된 UI
- 터치 친화적인 인터페이스
- 실시간 데이터 업데이트

## 문제 해결

### 데이터베이스 연결 오류
- MariaDB 서비스가 실행 중인지 확인
- `.env` 파일의 데이터베이스 정보가 올바른지 확인
- 데이터베이스가 생성되었는지 확인

### API 키 오류
- OpenWeatherMap API 키가 올바른지 확인
- API 호출 한도가 초과되지 않았는지 확인
- 네트워크 연결 상태 확인

### 서버 실행 오류
- Node.js 버전이 14 이상인지 확인
- 필요한 포트(3000)가 사용 가능한지 확인
- 의존성 패키지가 모두 설치되었는지 확인

## 라이선스

MIT License

## 기여하기

버그 리포트나 기능 제안은 언제든 환영합니다!
