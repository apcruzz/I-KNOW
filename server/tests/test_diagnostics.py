import pytest
from pydantic import ValidationError, TypeAdapter
from app.diagnostics import diagnose
from app.models import DiagnosticRequest, SceneCommand


# These tests cover the safety and validation boundaries of the mock service.
def test_symptom_is_a_possibility_and_safe():
    answer = diagnose(
        DiagnosticRequest(appliance_id="pedestal-fan", question="Why will it not spin?")
    ).answer
    assert "not a confirmed diagnosis" in answer
    assert "qualified technician" in answer


def test_hazardous_request_gets_no_instructions():
    answer = diagnose(
        DiagnosticRequest(
            appliance_id="pedestal-fan", question="How do I fix the wire?"
        )
    ).answer
    assert "Never open or repair" in answer


def test_component_question_selects_blades():
    result = diagnose(
        DiagnosticRequest(
            appliance_id="pedestal-fan", question="What do the blades do?"
        )
    )
    assert result.scene_command.componentId == "blades"


def test_scene_commands_reject_invalid_values():
    adapter = TypeAdapter(SceneCommand)
    for command in [
        {"action": "select", "componentId": "unknown"},
        {"action": "explode", "value": 2},
        {"action": "speed", "value": "turbo"},
    ]:
        with pytest.raises(ValidationError):
            adapter.validate_python(command)
