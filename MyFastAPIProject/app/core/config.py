from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    # Definimos las variables obligatorias. 
    # Si no están en el .env, la app fallará al iniciar (¡esto es bueno!)
    POSTGRES_USER: str
    POSTGRES_PASSWORD: str
    POSTGRES_DB: str
    DATABASE_URL: str

    # Nuevas variables para jwt
    SECRET_KEY: str
    ALGORITHM: str = 'HS256'
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30


    class Config:
        env_file = ".env"

# Instanciamos la configuración
settings = Settings()