import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent

SECRET_KEY = os.environ.get("SECRET_KEY", "dev-secret-key-change-in-prod")
DEBUG = os.environ.get("DEBUG", "1") == "1"
ALLOWED_HOSTS = ["*"]

INSTALLED_APPS = [
    "django.contrib.contenttypes",
    "django.contrib.auth",
    "rest_framework",
    "corsheaders",
    "tickets",
]

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.common.CommonMiddleware",
]

ROOT_URLCONF = "core.urls"

DATABASES = {
    "default": {
        "ENGINE": "django.db.backends.postgresql",
        "NAME": "tickets_db",
        "USER": "tickets_user",
        "PASSWORD": "tickets_pass",
        "HOST": os.environ.get("DB_HOST", "db"),
        "PORT": "5432",
    }
}

# Parse DATABASE_URL if provided
database_url = os.environ.get("DATABASE_URL")
if database_url:
    import re
    match = re.match(r"postgres://(\w+):(\w+)@([\w.]+):(\d+)/(\w+)", database_url)
    if match:
        DATABASES["default"].update({
            "USER": match.group(1),
            "PASSWORD": match.group(2),
            "HOST": match.group(3),
            "PORT": match.group(4),
            "NAME": match.group(5),
        })

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

REST_FRAMEWORK = {
    "DEFAULT_RENDERER_CLASSES": ["rest_framework.renderers.JSONRenderer"],
}

CORS_ALLOW_ALL_ORIGINS = True

USE_TZ = True
