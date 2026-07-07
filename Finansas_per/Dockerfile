FROM python:3.11-slim

WORKDIR /app

# Copiar archivos de dependencias
COPY requirements.txt .

# Instalar dependencias
RUN pip install --no-cache-dir -r requirements.txt

# Copiar código de la aplicación
COPY app/ ./app/
COPY migrations/ ./migrations/
COPY alembic.ini .

# Exponer puerto
EXPOSE 8000

# Ejecutar migraciones y luego arrancar la app
CMD alembic upgrade head && uvicorn app.main:app --host 0.0.0.0 --port 8000