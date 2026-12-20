from typing import List, Union
from pydantic import AnyHttpUrl, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    PROJECT_NAME: str = "Thambapanni Nanaka API"
    PROJECT_DESCRIPTION: str = (
        "Antique currency, banknotes and coins e-commerce & gallery backend engine."
    )
    VERSION: str = "1.0.0"
    APP_ENV: str = "development"
    DEBUG: bool = True
    PORT: int = 8000
    HOST: str = "0.0.0.0"

    # CORS
    CORS_ORIGINS: Union[str, List[str]] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://localhost:3000",
    ]

    @field_validator("CORS_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: Union[str, List[str]]) -> List[str]:
        if isinstance(v, str) and not v.startswith("["):
            return [i.strip() for i in v.split(",") if i.strip()]
        elif isinstance(v, list):
            return v
        return ["*"]

    # Supabase
    SUPABASE_URL: str = "https://placeholder-supabase-url.supabase.co"
    SUPABASE_KEY: str = "placeholder-supabase-key"

    # Cloudinary
    CLOUDINARY_CLOUD_NAME: str = ""
    CLOUDINARY_API_KEY: str = ""
    CLOUDINARY_API_SECRET: str = ""
    CLOUDINARY_URL: str = ""

    @field_validator(
        "SUPABASE_URL",
        "SUPABASE_KEY",
        "CLOUDINARY_CLOUD_NAME",
        "CLOUDINARY_API_KEY",
        "CLOUDINARY_API_SECRET",
        "CLOUDINARY_URL",
        mode="before",
    )
    @classmethod
    def strip_env_whitespace(cls, v):
        if isinstance(v, str):
            return v.strip()
        return v

    @field_validator("SUPABASE_URL", mode="after")
    @classmethod
    def fix_known_supabase_typo(cls, v: str) -> str:
        if "rwatywlucdmakmmjcjfj" in v:
            return v.replace("rwatywlucdmakmmjcjfj", "rwatywlucdmakmmjcfjf")
        return v

    # Admin Authentication
    ADMIN_SECRET: str = "change_this_secret_in_production"

    # WhatsApp Inquiries
    WHATSAPP_PHONE_NUMBER: str = "94770000000"
    DEFAULT_CURRENCY_SYMBOL: str = "LKR"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=True,
    )


settings = Settings()
