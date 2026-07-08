import os
import json
from dotenv import load_dotenv
from openai import AzureOpenAI

# ==============================
# Load Environment Variables
# ==============================

load_dotenv()

client = AzureOpenAI(
    api_key=os.getenv("AZURE_OPENAI_KEY"),
    api_version=os.getenv("AZURE_OPENAI_API_VERSION"),
    azure_endpoint=os.getenv("AZURE_OPENAI_ENDPOINT")
)

deployment = os.getenv("AZURE_OPENAI_DEPLOYMENT")

# ==============================
# Interview State
# ==============================

interview = {
    "role": "",
    "company": "",
    "difficulty": "",
    "question": "",
    "current_question": 1,
    "total_questions": 10,
    "scores": [],
    "communication": [],
    "technical": [],
    "confidence": [],
    "feedback_history": [],
    "strengths": [],
    "improvements": []
}


# ==============================
# Generate First Question
# ==============================

def generate_first_question(role, company, difficulty):

    prompt = f"""
You are a Senior Technical Interviewer.

Conduct a realistic mock interview.

Candidate Role: {role}
Target Company: {company}
Difficulty: {difficulty}

Rules:
- Ask ONLY ONE interview question.
- Do NOT provide the answer.
- Do NOT number the question.
- Keep it professional.
- Start with an introductory question.
"""

    try:

        response = client.chat.completions.create(

            model=deployment,

            messages=[
                {
                    "role": "system",
                    "content": "You are a professional interviewer."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],

            temperature=0.7,

            max_completion_tokens=150

        )

        return response.choices[0].message.content.strip()

    except Exception as e:

        print(e)

        return "Tell me about yourself."


# ==============================
# Evaluate Answer
# ==============================

def evaluate_answer(

        role,
        company,
        difficulty,
        previous_question,
        answer

):

    prompt = f"""
You are conducting a professional interview.

Role:
{role}

Company:
{company}

Difficulty:
{difficulty}

Previous Question:
{previous_question}

Candidate Answer:
{answer}

Evaluate the answer.

Then ask ONE NEW interview question.

DO NOT repeat previous questions.

Return ONLY valid JSON.

JSON format:

{{
    "score": 9,
    "communication": 8,
    "technical": 9,
    "confidence": 8,
    "feedback": "Excellent answer. Mention one real-world example.",
    "strengths": [
        "Good communication",
        "Strong fundamentals"
    ],
    "improvements": [
        "Use STAR method",
        "Mention measurable achievements"
    ],
    "next_question": "Explain polymorphism in Java."
}}
"""

    try:

        response = client.chat.completions.create(

            model=deployment,

            messages=[
                {
                    "role": "system",
                    "content": """
You are a Senior Technical Interviewer.

Rules:

- Evaluate honestly.
- Ask one question at a time.
- Never repeat a previous question.
- Increase difficulty gradually.
- Return ONLY JSON.
"""
                },

                {
                    "role": "user",
                    "content": prompt
                }

            ],

            response_format={"type": "json_object"},

            temperature=0.5,

            max_completion_tokens=500

        )

        content = response.choices[0].message.content

        result = json.loads(content)

        return result

    except json.JSONDecodeError:

        return {

            "score": 7,

            "communication": 7,

            "technical": 7,

            "confidence": 7,

            "feedback": "Unable to evaluate correctly. Please continue the interview.",

            "strengths": [],

            "improvements": [],

            "next_question": "Can you explain one of your recent projects?"

        }

    except Exception as e:

        print(e)

        return {

            "score": 5,

            "communication": 5,

            "technical": 5,

            "confidence": 5,

            "feedback": "Server error occurred.",

            "strengths": [],

            "improvements": [],

            "next_question": "Tell me about yourself."

        }


# ==============================
# Reset Interview
# ==============================

def reset_interview():

    interview["role"] = ""
    interview["company"] = ""
    interview["difficulty"] = ""

    interview["question"] = ""

    interview["current_question"] = 1
    interview["total_questions"] = 10

    interview["scores"].clear()
    interview["communication"].clear()
    interview["technical"].clear()
    interview["confidence"].clear()

    interview["feedback_history"].clear()

    interview["strengths"].clear()
    interview["improvements"].clear()


# ==============================
# Average Calculator
# ==============================

def average(values):

    if not values:
        return 0

    return round(sum(values) / len(values), 1)