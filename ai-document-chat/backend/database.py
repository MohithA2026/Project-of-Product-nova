import os

from pymongo import MongoClient
from dotenv import load_dotenv

load_dotenv()

MONGO_URL = os.getenv("MONGO_URL")

client = MongoClient(MONGO_URL)

db = client[os.getenv("DATABASE_NAME", "document_chat")]

users = db["users"]
documents = db["documents"]
conversations = db["conversations"]
messages = db["messages"]