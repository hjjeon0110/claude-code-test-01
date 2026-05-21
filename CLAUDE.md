# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Configuration

- **Language**: Java 8
- **Framework**: Spring Boot 2.7.x
- **Build system**: Gradle 7.4.2 (wrapper — use `./gradlew`, not `gradle`)
- **Database**: H2 in-memory (`jdbc:h2:mem:testdb`)
- **Test framework**: JUnit 5 (via `spring-boot-starter-test`)

## Common Commands

```bash
./gradlew test          # run all tests
./gradlew bootRun       # start the application (port 8080)
./gradlew build -x test # compile without running tests
./gradlew clean         # remove build outputs
```

## Source Layout

```
src/
├── main/
│   ├── java/com/example/   # production code (root package: com.example)
│   └── resources/
│       └── application.properties
└── test/
    └── java/com/example/   # JUnit 5 tests
```

## Key Endpoints

- H2 Console: `http://localhost:8080/h2-console` (JDBC URL: `jdbc:h2:mem:testdb`)

## Architecture

Standard Spring Boot layered architecture: Controller → Service → Repository (JPA). Place each layer in its own sub-package under `com.example` (e.g., `controller`, `service`, `repository`, `domain`).
