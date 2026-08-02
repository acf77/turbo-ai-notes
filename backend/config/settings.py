"""Django settings for the Notes API."""

from datetime import timedelta
from pathlib import Path
from urllib.parse import parse_qs, urlparse, urlunparse

import environ

BASE_DIR = Path(__file__).resolve().parent.parent

env = environ.Env(
    DEBUG=(bool, False),
    ALLOWED_HOSTS=(
        list,
        [
            "localhost",
            "127.0.0.1",
            "api",
            ".ssr.trapiche.cloud",
            ".trapiche.cloud",
            ".trapiche.site",
        ],
    ),
    CORS_ALLOWED_ORIGINS=(list, ["http://localhost:3000"]),
    CORS_ALLOW_ALL_ORIGINS=(bool, False),
    ACCESS_TOKEN_LIFETIME_MINUTES=(int, 60),
    REFRESH_TOKEN_LIFETIME_DAYS=(int, 7),
)

environ.Env.read_env(BASE_DIR / ".env")

SECRET_KEY = env("SECRET_KEY", default="django-insecure-dev-only-change-me")
DEBUG = env("DEBUG")
ALLOWED_HOSTS = env("ALLOWED_HOSTS")

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "corsheaders",
    "rest_framework",
    "rest_framework_simplejwt.token_blacklist",
    "users",
    "notes",
]

MIDDLEWARE = [
    "django.middleware.security.SecurityMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"


def build_database_config() -> dict:
    """SQLite by default; switch via DATABASE_URL (+ optional DATABASE_TOKEN)."""
    data_dir = Path(env("DATA_DIR", default=str(BASE_DIR / "data")))
    data_dir.mkdir(parents=True, exist_ok=True)
    database_url = env("DATABASE_URL", default=f"sqlite:///{data_dir / 'db.sqlite3'}")
    database_token = env("DATABASE_TOKEN", default="")

    if database_url.startswith("sqlite"):
        # Support sqlite:///relative/path and sqlite:////absolute/path
        parsed = urlparse(database_url)
        name = parsed.path
        if database_url.startswith("sqlite:///"):
            # Three slashes → path relative to BASE_DIR unless absolute-looking
            relative = database_url.removeprefix("sqlite:///")
            name = relative if Path(relative).is_absolute() else str(BASE_DIR / relative)
        return {
            "default": {
                "ENGINE": "django.db.backends.sqlite3",
                "NAME": name,
            }
        }

    # Postgres / other backends via django-environ
    if database_token and "@" not in urlparse(database_url).netloc:
        # Inject token as password when URL has no credentials
        # e.g. postgres://host/db + DATABASE_TOKEN
        parsed = urlparse(database_url)
        netloc = parsed.netloc
        if parsed.username is None:
            user = env("DATABASE_USER", default="postgres")
            netloc = f"{user}:{database_token}@{parsed.hostname}"
            if parsed.port:
                netloc += f":{parsed.port}"
            database_url = urlunparse(parsed._replace(netloc=netloc))
        else:
            # Username present but empty password → use token as password
            user = parsed.username or "postgres"
            host = parsed.hostname or ""
            port = f":{parsed.port}" if parsed.port else ""
            netloc = f"{user}:{database_token}@{host}{port}"
            database_url = urlunparse(parsed._replace(netloc=netloc))

    config = env.db_url_config(database_url)

    # Optional query params / sslmode for managed Postgres
    parsed = urlparse(database_url)
    qs = parse_qs(parsed.query)
    options = config.setdefault("OPTIONS", {})
    if "sslmode" in qs:
        options["sslmode"] = qs["sslmode"][0]
    if database_token and "password" not in config:
        config["PASSWORD"] = database_token

    return {"default": config}


DATABASES = build_database_config()

AUTH_USER_MODEL = "users.User"

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LANGUAGE_CODE = "en-us"
TIME_ZONE = "UTC"
USE_I18N = True
USE_TZ = True

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

CORS_ALLOWED_ORIGINS = env("CORS_ALLOWED_ORIGINS")
CORS_ALLOW_ALL_ORIGINS = env("CORS_ALLOW_ALL_ORIGINS")
CORS_ALLOW_CREDENTIALS = True
# Trapiche SSR frontends are unique subdomains; allow pattern when not listing each one.
CORS_ALLOWED_ORIGIN_REGEXES = [
    r"^https://[\w-]+\.ssr\.trapiche\.cloud$",
    r"^https://[\w-]+\.trapiche\.site$",
]

REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": (
        "rest_framework_simplejwt.authentication.JWTAuthentication",
    ),
    "DEFAULT_PERMISSION_CLASSES": (
        "rest_framework.permissions.IsAuthenticated",
    ),
}

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=env("ACCESS_TOKEN_LIFETIME_MINUTES")),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=env("REFRESH_TOKEN_LIFETIME_DAYS")),
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": True,
    "AUTH_HEADER_TYPES": ("Bearer",),
}
