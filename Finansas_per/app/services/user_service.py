from sqlalchemy.orm import Session
from app.models.user import User
from app.schemas.user import UserCreate, UserUpdate
from passlib.context import CryptContext

# Configurar el contexto de hashing de contraseñas
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

class UserService:
    @staticmethod
    def hash_password(password: str) -> str:
        return pwd_context.hash(password)
    
    @staticmethod
    def verify_password(plain_password: str, hashed_password: str) -> bool:
        return pwd_context.verify(plain_password, hashed_password)
    
    @staticmethod
    def get_user_by_email(db: Session, email: str):
        return db.query(User).filter(User.email == email).first()
    
    @staticmethod
    def get_user_by_username(db: Session, username: str):
        return db.query(User).filter(User.username == username).first()
    
    @staticmethod
    def create_user(db: Session, user: UserCreate):
        # Verificar si el usuario ya existe
        if UserService.get_user_by_email(db, user.email):
            raise ValueError("El email ya está registrado")
        
        if UserService.get_user_by_username(db, user.username):
            raise ValueError("El nombre de usuario ya está en uso")
        
        # Crear el nuevo usuario
        hashed_password = UserService.hash_password(user.password)
        db_user = User(
            email=user.email,
            username=user.username,
            hashed_password=hashed_password,
            first_name=user.first_name,
            last_name=user.last_name
        )
        
        db.add(db_user)
        db.commit()
        db.refresh(db_user)
        return db_user

    @staticmethod
    def update_profile(db: Session, user: User, data: UserUpdate) -> User:
        for field, value in data.model_dump(exclude_unset=True).items():
            setattr(user, field, value)
        db.commit()
        db.refresh(user)
        return user

    @staticmethod
    def get_user_by_email_or_username(db: Session, identifier: str):
        """Find a user by email or username (whichever matches)."""
        return (
            db.query(User)
            .filter((User.email == identifier) | (User.username == identifier))
            .first()
        )

    @staticmethod
    def authenticate_user(db: Session, identifier: str, password: str):
        """Return the User if credentials are valid, otherwise None.
        
        `identifier` can be either the user's email or username.
        """
        user = UserService.get_user_by_email_or_username(db, identifier)
        if not user:
            return None
        if not UserService.verify_password(password, user.hashed_password):
            return None
        return user