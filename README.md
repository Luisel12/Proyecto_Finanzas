# Proyecto Finanzas Personales

Aplicación web para gestionar finanzas personales de forma simple y práctica.

El objetivo principal es ayudarte a:

- Planificar presupuestos mensuales.
- Registrar y analizar tus gastos.
- Definir objetivos financieros y hacer seguimiento de su progreso.

## Propuesta del Proyecto

Este proyecto combina un frontend moderno y una API backend para que puedas tener una vista clara de tu dinero en un solo lugar.

Con la aplicación puedes:

- Ver un panel con resumen de ingresos, gastos y balance.
- Organizar movimientos por categorías.
- Monitorear hábitos financieros con métricas y visualizaciones.
- Mantener foco en metas como fondo de emergencia, viaje o pago de deudas.

## Funcionalidades Principales

### 1. Presupuestos

- Creación de presupuestos por periodo.
- Control del gasto real frente al presupuesto planificado.
- Alertas visuales cuando te acercas o superas el límite.

### 2. Gestión de Gastos

- Registro de transacciones.
- Consulta de historial y edición de movimientos.
- Resúmenes por categoría para identificar en qué gastas más.

### 3. Objetivos Financieros

- Definición de metas de ahorro.
- Seguimiento del porcentaje de avance.
- Priorización de objetivos a corto y mediano plazo.

## Arquitectura General

- Frontend: React + Vite.
- Backend: FastAPI + SQLAlchemy.
- Base de datos: PostgreSQL.
- Migraciones: Alembic.
- Contenedores: Docker y Docker Compose.

## Estructura del Repositorio

- Finance frontennd/: interfaz de usuario, vistas y componentes.
- Finansas_per/: API, lógica de negocio, modelos, routers y migraciones.

## Ejecución Local

### Backend (FastAPI)

1. Ir a la carpeta del backend:

```bash
cd Finansas_per
```

2. Crear y activar entorno virtual.

3. Instalar dependencias:

```bash
pip install -r requirements.txt
```

4. Levantar la API:

```bash
uvicorn app.main:app --reload
```

### Frontend (React)

1. Ir a la carpeta del frontend:

```bash
cd "Finance frontennd"
```

2. Instalar dependencias:

```bash
npm install
```

3. Ejecutar en desarrollo:

```bash
npm run dev
```

## Objetivo del Producto

Construir una herramienta accesible para mejorar la salud financiera personal, permitiendo tomar mejores decisiones diarias a partir de presupuestos claros, control de gastos y metas concretas.

## Próximas Mejoras

- Reportes mensuales descargables.
- Recomendaciones automáticas de ahorro.
- Recordatorios para mantener el hábito de registro.
- Soporte multiusuario por hogar o grupo.

---

Si este proyecto te ayuda, puedes usarlo como base para tu propio sistema de finanzas personales y adaptarlo a tus necesidades.
