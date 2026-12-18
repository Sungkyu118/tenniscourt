# syntax=docker/dockerfile:1

# ---------- 1단계: 빌드 ----------
FROM eclipse-temurin:27-jdk AS build
WORKDIR /workspace

# 의존성 정의 파일을 먼저 복사해 Docker 레이어 캐시를 활용한다.
COPY gradlew ./
COPY gradle ./gradle
COPY settings.gradle.kts build.gradle.kts ./
RUN chmod +x ./gradlew \
 && ./gradlew --no-daemon --quiet dependencies --configuration runtimeClasspath || true
# 위 단계는 의존성 캐시 워밍업 목적이므로 실패해도 빌드를 계속한다.

COPY src ./src
# 테스트는 GitHub Actions(CI)에서 이미 수행하므로 이미지 빌드에서는 제외한다.
RUN ./gradlew --no-daemon clean bootJar -x test \
 && rm -f build/libs/*-plain.jar

# ---------- 2단계: 실행 ----------
FROM eclipse-temurin:27-jre-alpine AS runtime
WORKDIR /app

# 루트가 아닌 사용자로 실행한다.
RUN addgroup -S app && adduser -S -G app app

COPY --from=build /workspace/build/libs/*.jar app.jar
USER app

# 컨테이너에 할당된 메모리에 맞춰 JVM 힙을 잡는다.
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75.0"

# Render는 PORT 환경 변수를 주입한다. application.yaml의 ${PORT:8080}이 이를 읽는다.
EXPOSE 8080

ENTRYPOINT ["java", "-jar", "/app/app.jar"]
