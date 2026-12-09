"""
Validated Action Orchestrator Schema for Lumina.
Generates deterministic, time-indexed timelines connecting AI reasoning to character behavior.
"""

from enum import Enum
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field


class LuminaActionType(str, Enum):
    SPEAK = "SPEAK"
    LISTEN = "LISTEN"
    LOOK_AT_STUDENT = "LOOK_AT_STUDENT"
    SMILE = "SMILE"
    NOD = "NOD"
    WALK_TO_TARGET = "WALK_TO_TARGET"
    TURN = "TURN"
    SIT = "SIT"
    STAND = "STAND"
    POINT = "POINT"
    WRITE_EQUATION = "WRITE_EQUATION"
    DRAW_DIAGRAM = "DRAW_DIAGRAM"
    PLOT_GRAPH = "PLOT_GRAPH"
    ERASE_BOARD = "ERASE_BOARD"
    SHOW_OBJECT = "SHOW_OBJECT"
    MANIPULATE_OBJECT = "MANIPULATE_OBJECT"
    DANCE = "DANCE"
    SING = "SING"
    PLAY_INSTRUMENT = "PLAY_INSTRUMENT"
    DEMONSTRATE_EXERCISE = "DEMONSTRATE_EXERCISE"
    CHANGE_ENVIRONMENT = "CHANGE_ENVIRONMENT"
    PAUSE = "PAUSE"
    REPEAT = "REPEAT"
    SLOW_DOWN = "SLOW_DOWN"


class ActionStep(BaseModel):
    t_ms: int = Field(..., ge=0, description="Start timestamp in milliseconds")
    action: LuminaActionType
    params: Dict[str, Any] = Field(default_factory=dict)


def build_teaching_timeline(
    spoken_explanation: str,
    has_board_content: bool = True,
    has_graph: bool = False,
    requested_activity: Optional[str] = None,
) -> List[Dict[str, Any]]:
    """
    Builds a deterministic, validated action timeline for a teaching/interaction turn.
    """
    timeline: List[ActionStep] = []

    if requested_activity == "dance":
        timeline.append(ActionStep(t_ms=0, action=LuminaActionType.SMILE, params={"intensity": 0.8}))
        timeline.append(ActionStep(t_ms=150, action=LuminaActionType.WALK_TO_TARGET, params={"target": "center_stage"}))
        timeline.append(ActionStep(t_ms=900, action=LuminaActionType.DANCE, params={"style": "freestyle"}))
        timeline.append(ActionStep(t_ms=950, action=LuminaActionType.SPEAK, params={"text": spoken_explanation}))
        return [s.model_dump() for s in timeline]

    if requested_activity == "sing":
        timeline.append(ActionStep(t_ms=0, action=LuminaActionType.STAND, params={"posture": "vocal"}))
        timeline.append(ActionStep(t_ms=200, action=LuminaActionType.SING, params={"scale": "sargam"}))
        timeline.append(ActionStep(t_ms=250, action=LuminaActionType.SPEAK, params={"text": spoken_explanation}))
        return [s.model_dump() for s in timeline]

    if has_board_content:
        timeline.append(ActionStep(t_ms=0, action=LuminaActionType.NOD, params={"duration_ms": 400}))
        timeline.append(ActionStep(t_ms=250, action=LuminaActionType.WALK_TO_TARGET, params={"target": "chalkboard"}))
        timeline.append(ActionStep(t_ms=1100, action=LuminaActionType.TURN, params={"facing": "chalkboard"}))
        timeline.append(ActionStep(t_ms=1400, action=LuminaActionType.WRITE_EQUATION, params={"stage": 1}))
        timeline.append(ActionStep(t_ms=2100, action=LuminaActionType.WRITE_EQUATION, params={"stage": 3}))
        if has_graph:
            timeline.append(ActionStep(t_ms=2900, action=LuminaActionType.PLOT_GRAPH, params={"stage": 5}))
            timeline.append(ActionStep(t_ms=3400, action=LuminaActionType.POINT, params={"target": "diagram"}))
        else:
            timeline.append(ActionStep(t_ms=2900, action=LuminaActionType.DRAW_DIAGRAM, params={"stage": 5}))
            timeline.append(ActionStep(t_ms=3400, action=LuminaActionType.POINT, params={"target": "conclusion"}))
        timeline.append(ActionStep(t_ms=3900, action=LuminaActionType.TURN, params={"facing": "student"}))
        timeline.append(ActionStep(t_ms=4200, action=LuminaActionType.LOOK_AT_STUDENT, params={}))
        timeline.append(ActionStep(t_ms=4250, action=LuminaActionType.SPEAK, params={"text": spoken_explanation}))
    else:
        timeline.append(ActionStep(t_ms=0, action=LuminaActionType.LOOK_AT_STUDENT, params={}))
        timeline.append(ActionStep(t_ms=100, action=LuminaActionType.SMILE, params={"intensity": 0.5}))
        timeline.append(ActionStep(t_ms=150, action=LuminaActionType.SPEAK, params={"text": spoken_explanation}))

    return [s.model_dump() for s in timeline]
