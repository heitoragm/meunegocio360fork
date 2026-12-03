# Imagem do Núcleo (RNF-100): multi-stage e autocontida nesta pasta, implantada no Render.
# Build:  docker build -t meunegocio360-core .
# Toda a configuração vem de variáveis de ambiente (.env.example), nunca da imagem (RNF-022).

# --- Etapa 1: compila o JAR com o Maven Wrapper do projeto ---
FROM eclipse-temurin:17-jdk AS build
WORKDIR /app

# Dependências primeiro: a camada fica em cache enquanto o pom.xml não mudar.
COPY .mvn .mvn
COPY mvnw pom.xml ./
RUN chmod +x mvnw && ./mvnw -q -B dependency:go-offline

COPY src src
# Os testes automatizados pertencem à fase de testes e exigem banco (RNF-016).
RUN ./mvnw -q -B package -DskipTests

# --- Etapa 2: apenas o JRE e o JAR, executados sem privilégios de root ---
FROM eclipse-temurin:17-jre
WORKDIR /app

RUN groupadd --system app && useradd --system --gid app --no-create-home app
COPY --from=build /app/target/*.jar app.jar
USER app

# O heap acompanha o limite de memória do contêiner (as instâncias do Render são pequenas).
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75"

# Porta padrão; no Render a aplicação usa a variável PORT informada por ele (RNF-101).
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
