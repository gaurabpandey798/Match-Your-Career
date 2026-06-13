import os
from dotenv import load_dotenv

# Explicitly load .env file from the backend folder
env_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), ".env")
load_dotenv(dotenv_path=env_path)

class Settings:
    GROQ_API_KEY: str = os.getenv("GROQ_API_KEY", "")
    PROJECT_NAME: str = "MYC"
    HOST: str = "127.0.0.1"
    PORT: int = 8000
    
settings = Settings()
