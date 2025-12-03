from fastapi import FastAPI
from app.users import models
from app.core.database import engine
from app.users import router as users_router
from app.auth import router as auth_router  # <-- AGREGAR ESTA LÍNEA

# Mágia: Crea las tablas en la BD automáticamente al iniciar
models.Base.metadata.create_all(bind=engine)

app = FastAPI()

# Registrar ambos routers
app.include_router(auth_router.router, prefix="/auth", tags=["auth"])      # <-- AGREGAR
app.include_router(users_router.router, prefix="/users", tags=["users"])  # <-- MODIFICAR

@app.get("/")
def read_root():
    return {"message": "API funcionando correctamente"}