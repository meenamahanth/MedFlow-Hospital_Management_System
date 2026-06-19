# Use Maven image to build the Spring Boot backend application
FROM maven:3.9.11-eclipse-temurin-21 AS build

# Set working directory
WORKDIR /app

# Copy backend pom.xml and download dependencies first for better Docker layer caching
COPY backend/pom.xml .
RUN mvn dependency:go-offline -B

# Copy backend source code
COPY backend/src ./src

# Build the application (skip tests for faster Render builds)
RUN mvn clean package -DskipTests

# Use JRE image to run the application
FROM eclipse-temurin:21-jre

# Set working directory
WORKDIR /app

# Copy the jar file from the build stage
COPY --from=build /app/target/*.jar app.jar

# Expose the Spring Boot port
EXPOSE 8080

# Run the application
ENTRYPOINT ["java", "-jar", "app.jar"]
