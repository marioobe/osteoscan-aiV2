"""
Konfigurasi terpusat aplikasi.
Semua nilai sensitif (password, API key) diambil dari file .env,
JANGAN PERNAH hardcode nilai asli di file ini.
"""
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # Database
    database_url: str

    # Cloudinary
    cloudinary_cloud_name: str
    cloudinary_api_key: str
    cloudinary_api_secret: str

    # JWT
    jwt_secret_key: str
    jwt_algorithm: str = "HS256"
    jwt_expire_minutes: int = 120

    # Rate limiting
    rate_limit_upload: str = "5/day"

    # CORS
    frontend_url: str = "http://localhost:3000"

    # Model AI
    active_model_path: str = "app/ml/model_versions/osteo_model_v1.keras"

    class Config:
        env_file = ".env"


settings = Settings()
