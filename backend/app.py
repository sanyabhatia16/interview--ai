from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from services import (
    generate_first_question,
    evaluate_answer,
    interview
)

app = FastAPI(title="InterviewPrep AI")


# -----------------------------
# CORS
# -----------------------------

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# -----------------------------
# Request Models
# -----------------------------

class InterviewRequest(BaseModel):
    role: str
    company: str
    difficulty: str
    total_questions: int = 10


class AnswerRequest(BaseModel):
    answer: str


# -----------------------------
# Home
# -----------------------------

@app.get("/")
def home():
    return {
        "status": "success",
        "message": "InterviewPrep AI Backend Running 🚀"
    }


# -----------------------------
# Start Interview
# -----------------------------

@app.post("/start-interview")
def start_interview(req: InterviewRequest):

    # Reset Interview

    interview["role"] = req.role
    interview["company"] = req.company
    interview["difficulty"] = req.difficulty

    interview["current_question"] = 1
    interview["total_questions"] = req.total_questions

    interview["scores"].clear()
    interview["communication"].clear()
    interview["technical"].clear()
    interview["confidence"].clear()

    interview["strengths"].clear()
    interview["improvements"].clear()

    interview["feedback_history"] = []

    # Generate First Question

    first_question = generate_first_question(
        req.role,
        req.company,
        req.difficulty
    )

    interview["question"] = first_question

    return {

        "finished": False,

        "question_number": 1,

        "total_questions": req.total_questions,

        "question": first_question

    }


# -----------------------------
# Next Question
# -----------------------------

@app.post("/next-question")
def next_question(req: AnswerRequest):

    result = evaluate_answer(

        interview["role"],

        interview["company"],

        interview["difficulty"],

        interview["question"],

        req.answer

    )

    interview["scores"].append(result["score"])

    interview["communication"].append(
        result["communication"]
    )

    interview["technical"].append(
        result["technical"]
    )

    interview["confidence"].append(
        result["confidence"]
    )

    interview["feedback_history"].append(
        result["feedback"]
    )

    interview["strengths"].extend(
        result.get("strengths", [])
    )

    interview["improvements"].extend(
        result.get("improvements", [])
    )

    interview["current_question"] += 1

    # -------------------------
    # Interview Finished
    # -------------------------

    if interview["current_question"] > interview["total_questions"]:

        overall = round(
            sum(interview["scores"]) /
            len(interview["scores"]),
            1
        )

        communication = round(
            sum(interview["communication"]) /
            len(interview["communication"]),
            1
        )

        technical = round(
            sum(interview["technical"]) /
            len(interview["technical"]),
            1
        )

        confidence = round(
            sum(interview["confidence"]) /
            len(interview["confidence"]),
            1
        )

        return {

            "finished": True,

            "overall_score": overall,

            "communication": communication,

            "technical": technical,

            "confidence": confidence,

            "questions_attempted": len(interview["scores"]),

            "strengths": list(set(interview["strengths"])),

            "improvements": list(set(interview["improvements"])),

            "feedback_history": interview["feedback_history"]

        }

    # Save Next Question

    interview["question"] = result["next_question"]

    return {

        "finished": False,

        "question_number": interview["current_question"],

        "total_questions": interview["total_questions"],

        "question": result["next_question"],

        "score": result["score"],

        "communication": result["communication"],

        "technical": result["technical"],

        "confidence": result["confidence"],

        "feedback": result["feedback"]

    }