# Backend - MyFastAPIProject 🚀

Este es el backend de una aplicación construida con **FastAPI**, que incluye autenticación JWT, gestión de usuarios y una arquitectura modular. Está diseñado para ser escalable, seguro y fácil de mantener.

---

## 📋 Tabla de Contenidos
- [Características](#características)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Requisitos](#requisitos)
- [Instalación](#instalación)
- [Configuración](#configuración)
- [Ejecución](#ejecución)
  - [Ejecución con Docker](#ejecución-con-docker)
- [Rutas Disponibles](#rutas-disponibles)
- [Pruebas](#pruebas)
- [Contribuciones](#contribuciones)
- [Licencia](#licencia)

---

## ✨ Características

- **Autenticación JWT:** Protege rutas con tokens de acceso.
- **Gestión de usuarios:** Registro, login y cambio de contraseña.
- **Arquitectura modular:** Separación de responsabilidades en módulos (`auth`, `users`, `core`).
- **Base de datos relacional:** Conexión a PostgreSQL.
- **Documentación automática:** Swagger UI y ReDoc.
- **Soporte para Docker:** Fácil despliegue con `docker-compose`.

---

## 📂 Estructura del Proyecto

```text
MyFastAPIProject/
├── .env                # Variables de entorno
├── .gitignore          # Archivos ignorados por Git
├── docker-compose.yml  # Orquestador para Docker
├── Dockerfile          # Dockerfile para el backend
├── requirements.txt    # Dependencias del backend
├── app/                # Código fuente
│   ├── auth/           # Módulo de autenticación
│   ├── core/           # Configuración y seguridad
│   ├── users/          # Gestión de usuarios
│   ├── main.py         # Punto de entrada
│   └── __init__.py     # Inicialización del módulo
└── tests/              # Pruebas unitarias