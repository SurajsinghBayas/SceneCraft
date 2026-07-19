"""
Langfuse Cloud setup — core client for manual trace/span tracking.

We use direct httpx calls (not LangChain), so we use Langfuse's
core client API instead of the LangChain CallbackHandler.

All LANGFUSE_* keys are loaded from .env
"""
import os
from dotenv import load_dotenv
from langfuse import Langfuse

load_dotenv()


def get_langfuse_client() -> Langfuse:
    """Return a configured Langfuse client."""
    return Langfuse(
        public_key=os.environ["LANGFUSE_PUBLIC_KEY"],
        secret_key=os.environ["LANGFUSE_SECRET_KEY"],
        host=os.environ.get("LANGFUSE_HOST", "https://cloud.langfuse.com"),
    )
