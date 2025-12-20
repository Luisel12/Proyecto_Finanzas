from fastapi import FastAPI, Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from app.users import models
from app.core.database import engine
from app.users import router as users_router
from app.auth import router as auth_router  # <-- AGREGAR ESTA LÍNEA
from app.core.exceptions import validation_exception_handler # Importamos la función

# Mágia: Crea las tablas en la BD automáticamente al iniciar
models.Base.metadata.create_all(bind=engine)

app = FastAPI()



# Registrar ambos routers
app.include_router(auth_router.router, prefix="/auth", tags=["auth"])      # <-- AGREGAR
app.include_router(users_router.router, prefix="/users", tags=["users"])  # <-- MODIFICAR


# Registramos el manejador de excepciones aquí
app.add_exception_handler(RequestValidationError, validation_exception_handler)



@app.get("/")
def read_root():
    return {"message": "API funcionando correctamente"}