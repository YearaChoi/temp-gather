# Docker 실행 가이드

## 사전 준비

1. **Docker 및 Docker Compose 설치**
   - Docker Desktop 설치 (Windows/Mac)
   - 또는 Docker Engine + Docker Compose 설치 (Linux)

2. **환경 변수 설정**
   ```bash
   cp env.example .env
   ```
   `.env` 파일을 편집하여 데이터베이스 정보와 API 키를 설정하세요.

3. **외부 MariaDB/MySQL 데이터베이스 준비**
   - 로컬 또는 원격 MariaDB/MySQL 서버가 실행 중이어야 합니다
   - `database.sql` 파일을 사용하여 데이터베이스와 테이블을 생성하세요

## 실행 방법

### Docker Compose 사용 (권장)

```bash
# 빌드 및 실행
docker-compose up --build

# 백그라운드 실행
docker-compose up -d --build

# 로그 확인
docker-compose logs -f

# 중지
docker-compose down
```

### Docker 직접 사용

```bash
# 이미지 빌드
docker build -t temp-monitor .

# 컨테이너 실행
docker run -d \
  --name temp-monitor-app \
  -p 3000:3000 \
  --env-file .env \
  temp-monitor

# 로그 확인
docker logs -f temp-monitor-app

# 중지 및 제거
docker stop temp-monitor-app
docker rm temp-monitor-app
```

## 접속

애플리케이션이 실행되면 다음 URL로 접속할 수 있습니다:
- 웹 인터페이스: http://localhost:3000
- API 엔드포인트: http://localhost:3000/api/temperature/latest

## 주의사항

- 데이터베이스는 컨테이너에 포함되지 않으므로 별도로 준비해야 합니다
- `.env` 파일에 올바른 데이터베이스 연결 정보를 설정해야 합니다
- OpenWeatherMap API 키가 필요합니다 