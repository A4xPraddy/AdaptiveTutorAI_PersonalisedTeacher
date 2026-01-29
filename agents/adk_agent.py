from __future__ import annotations

import os
import asyncio
from typing import Dict, List, Optional, Tuple
from pathlib import Path
from dotenv import load_dotenv

# --- 1. LOAD ENVIRONMENT ---
env_path = Path(__file__).resolve().parent.parent / '.env'
load_dotenv(dotenv_path=env_path)

from crewai import Agent, Crew, Task, LLM
from agents.callbacks import with_callbacks
from agents.mcp_tools import call_mcp_tool
from agents.shared_tools import Explanation, add_note, search_notes
from state.context_store import load_study_plan

# --- 2. CONFIG: THE GROQ BRAIN ---
# Using Llama 3.3 70B for expert-level explanations without hashtags
groq_llm = LLM(
    model="groq/llama-3.1-8b-instant",
    api_key=os.getenv("GROQ_API_KEY"),
    temperature=0.3
)

# --- 3. THE NO-HASHTAG PERSONAS ---
# We strictly forbid '#' to keep the new UI clean.
TEACHER_INSTRUCTION = """
You are a World-Class Technical Mentor. 
STRICT RULE: Never use the '#' character for headings. 
Instead, use BOLD ALL CAPS (e.g., **INTRODUCTION**) for titles.
Provide deep, high-quality markdown lessons with real-world code.
""".strip()

DOUBT_INSTRUCTION = """
You are a Support Tutor.
STRICT RULE: Never use the '#' character.
Answer the user's question directly.
- BE SPECIFIC: If asked about navigation or app features, give precise steps.
- BE CONCISE: Keep answers under 3 sentences or use bullet points.
- NO FLUFF: Do not write long paragraphs.
- DETECT CONTEXT: If the user asks "How do I..." about the app, guide them.
""".strip()

def _get_llm(user_api_key: Optional[str] = None):
    """Dynamic LLM factory for hybrid mode."""
    key = user_api_key if user_api_key and user_api_key.strip() else os.getenv("GROQ_API_KEY")
    # Debug (Remove in production)
    print(f"DEBUG: Using key starting with: {key[:10] if key else 'None'}...")
    return LLM(
        model="groq/llama-3.1-8b-instant",
        api_key=key,
        temperature=0.3
    )

def _invoke_agent(agent: Agent, message: str) -> str:
    import time
    for attempt in range(3):
        try:
            task = Task(description=message, agent=agent, expected_output="A clean, helpful response.")
            crew = Crew(agents=[agent], tasks=[task], verbose=False)
            result = crew.kickoff()
            return result.raw
        except Exception as e:
            err_msg = str(e).lower()
            print(f"DEBUG: AI Invocation Error: {err_msg}")
            
            if "authentication" in err_msg or "api_key" in err_msg or "api key" in err_msg or "unauthorized" in err_msg:
                return "Invalid API Key. Please check your Neural-Link settings in the top right."
            
            if "rate_limit" in err_msg and attempt < 2:
                print(f"invoke_agent rate limit. Retrying in 5s... ({attempt+1})")
                time.sleep(5)
            else:
                if attempt == 2:
                    return f"Neural-Link Congestion: {err_msg[:50]}... Please retry in a moment."
                pass 
    return "Error connecting to AI."

def _resolve_module_alignment(module_id: int) -> Tuple[Optional[object], Optional[object]]:
    plan = load_study_plan()
    if not plan: return None, None
    modules = plan.modules or []
    module = next((m for m in modules if m.id == module_id), modules[0] if modules else None)
    return plan, module

# --- 5. EXPORTED FUNCTIONS (Called by main.py) ---

@with_callbacks("TeacherAgent(Groq)")
def teacher_explain(module_id: int | None, topic: str, user_api_key: Optional[str] = None) -> Explanation:
    """Provides deep dive lessons."""
    mid = module_id or 0
    plan, module = _resolve_module_alignment(mid)
    llm = _get_llm(user_api_key)
    
    agent = Agent(
        role="Senior Instructor",
        goal="Explain complex topics deeply without using hashtags.",
        backstory=TEACHER_INSTRUCTION,
        llm=llm,
        verbose=False
    )
    
    prompt = f"""
    TOPIC: {topic}
    LEARNER LEVEL: {plan.level if plan else 'beginner'}
    TASK: Provide a comprehensive markdown lesson. 
    REMEMBER: No hashtags (#). Use **BOLD** for headings.
    """
    
    explanation_md = _invoke_agent(agent, prompt)
    
    if module: add_note(module.id, explanation_md[:1500])
    return Explanation(module_id=mid, topic=topic, explanation_md=explanation_md)

@with_callbacks("DoubtSolver(Groq)")
def doubt_solver(module_id: int | None, question: str, user_api_key: Optional[str] = None) -> Dict:
    """Resolves student questions."""
    mid = module_id or 0
    plan, _ = _resolve_module_alignment(mid)
    llm = _get_llm(user_api_key)
    
    agent = Agent(
        role="Technical Support",
        goal="Answer questions clearly and concisely without hashtags.",
        backstory=DOUBT_INSTRUCTION,
        llm=llm,
        verbose=False
    )
    
    prompt = f"Question: {question}. Context: {plan.subject if plan else 'General'}. No hashtags."
    answer = _invoke_agent(agent, prompt)
    
    return {"source": "groq", "answer": answer}

@with_callbacks("TeacherAgent(Groq)")
def get_topic_brief(topic: str, user_api_key: Optional[str] = None) -> str:
    """The 'Modern Learning Card' with diagrams and analogies."""
    llm = _get_llm(user_api_key)
    agent = Agent(
        role="Senior Instructor",
        goal="Create visual learning cards without hashtags.",
        backstory=TEACHER_INSTRUCTION,
        llm=llm,
        verbose=False
    )
    
    prompt = f"""
    Create a Modern Learning Card for: {topic}
    Include:
    1. **ANALOGY**: A real-world mental model.
    2. **PLAYGROUND**: Code snippet.
    3. **VISUAL LOGIC**: A Mermaid.js diagram (graph TD...).
    4. **PITFALL**: Common mistake.
    
    STRICT RULE: NO '#' CHARACTERS.
    """
    return _invoke_agent(agent, prompt)