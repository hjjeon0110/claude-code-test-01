# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Configuration

- **IDE**: IntelliJ IDEA
- **Language**: Java 1.8
- **Build system**: Gradle 7.4.2 (wrapper included — use `gradlew`, not `gradle`)

## Common Commands

```bash
# Run all tests
./gradlew test

# Build without tests
./gradlew build -x test

# Clean build outputs
./gradlew clean
```

## Source Layout

```
src/main/java/   # production code
src/test/java/   # JUnit 4 tests
```

## Testing

JUnit 4 (`junit:junit:4.13.2`). Test class naming: `<Subject>Test.java`. Always run `./gradlew test` to verify before marking work done.