"""
Isolated Sandboxed Code Execution Engine for Lumina.
Runs Python code in a restricted subprocess with AST import filtering and a strict timeout.
"""

import ast
import subprocess
import sys
import tempfile
import time
import os
from typing import Any, Dict

FORBIDDEN_MODULES = {
    "os", "sys", "subprocess", "socket", "shutil", "pathlib",
    "ctypes", "multiprocessing", "threading", "http", "urllib",
    "requests", "httpx", "importlib", "builtins", "pty", "fcntl",
}

FORBIDDEN_CALLS = {"open", "eval", "exec", "compile", "__import__", "input"}


def validate_code_safety(code: str) -> str | None:
    try:
        tree = ast.parse(code)
    except SyntaxError as e:
        return f"SyntaxError at line {e.lineno}: {e.msg}"

    for node in ast.walk(tree):
        if isinstance(node, ast.Import):
            for alias in node.names:
                root = alias.name.split(".")[0]
                if root in FORBIDDEN_MODULES:
                    return f"Security policy: import of '{root}' is not permitted in sandbox."
        elif isinstance(node, ast.ImportFrom):
            root = (node.module or "").split(".")[0]
            if root in FORBIDDEN_MODULES:
                return f"Security policy: import from '{root}' is not permitted in sandbox."
        elif isinstance(node, ast.Call):
            if isinstance(node.func, ast.Name) and node.func.id in FORBIDDEN_CALLS:
                return f"Security policy: call to '{node.func.id}()' is not permitted in sandbox."
    return None


def execute_python_sandbox(code: str, timeout_sec: float = 2.0) -> Dict[str, Any]:
    code = (code or "").strip()
    if not code:
        return {"ok": False, "stdout": "", "stderr": "Empty code input", "exit_code": 1, "elapsed_ms": 0}
    if len(code) > 4000:
        return {"ok": False, "stdout": "", "stderr": "Code exceeds 4000 character limit", "exit_code": 1, "elapsed_ms": 0}

    safety_err = validate_code_safety(code)
    if safety_err:
        return {"ok": False, "stdout": "", "stderr": safety_err, "exit_code": 1, "elapsed_ms": 0}

    t0 = time.perf_counter()
    with tempfile.TemporaryDirectory() as tmpdir:
        script_path = os.path.join(tmpdir, "sandbox_run.py")
        with open(script_path, "w", encoding="utf-8") as f:
            f.write(code)

        try:
            proc = subprocess.run(
                [sys.executable, "-I", "-S", script_path],
                cwd=tmpdir,
                capture_output=True,
                text=True,
                timeout=timeout_sec,
                env={"PYTHONIOENCODING": "utf-8"},
            )
            elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)
            return {
                "ok": proc.returncode == 0,
                "stdout": proc.stdout[:4000],
                "stderr": proc.stderr[:2000],
                "exit_code": proc.returncode,
                "elapsed_ms": elapsed_ms,
            }
        except subprocess.TimeoutExpired:
            elapsed_ms = round((time.perf_counter() - t0) * 1000, 2)
            return {
                "ok": False,
                "stdout": "",
                "stderr": f"Execution timed out after {timeout_sec}s",
                "exit_code": 124,
                "elapsed_ms": elapsed_ms,
            }
