from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from app import ask_data          # loading the index happens here, once

api = FastAPI()
api.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"],
                   allow_methods=["*"], allow_headers=["*"])

class Q(BaseModel):
    question: str = Field(min_length=3, max_length=500)

@api.post("/ask")
def ask_endpoint(q: Q):
    try:
        return ask_data(q.question)
    except Exception as e:
        print("ask failed:", e)
        raise HTTPException(502, "The answer model failed, possibly Groq's rate limit. Wait a minute and retry.")