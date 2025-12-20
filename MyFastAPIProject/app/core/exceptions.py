from fastapi import Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse


''' Manejador de error del email personalizado '''
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    # Obtenemos el primer error
    error = exc.errors()[0]
    field_name = error.get("loc")[-1]
    message = error.get("msg")

    # Lógica personalizada
    if field_name == "email":
        message = "El email no es válido"
    elif field_name == "password":
        # Personalizamos el mensaje para contraseñas
        message = message.replace("Value error, ", "")

    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={"detail": message},
    )

