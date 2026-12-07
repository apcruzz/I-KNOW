from .models import DiagnosticRequest, DiagnosticResponse, SelectCommand


def diagnose(request: DiagnosticRequest) -> DiagnosticResponse:
    """Answer common fan questions without presenting repair instructions as advice."""
    question = request.question.lower()
    safety = "This is a virtual learning activity. Never open or repair an electrical appliance yourself; ask a supervising adult or qualified technician."
    # Handle potentially hazardous requests before offering educational explanations.
    if any(
        word in question
        for word in [
            "repair",
            "fix",
            "wire",
            "electric shock",
            "plug",
            "disassemble",
            "voltage",
        ]
    ):
        return DiagnosticResponse(
            answer=f"{safety} A technician can assess the appliance safely; a symptom alone cannot confirm a fault."
        )
    if any(
        word in question
        for word in [
            "not spin",
            "won't spin",
            "not working",
            "broken",
            "stopped",
            "noise",
        ]
    ):
        return DiagnosticResponse(
            answer=f"A fan that does not spin or makes an unusual noise could have several possible causes, such as an obstruction or a motor problem. These are possibilities, not a confirmed diagnosis. {safety}"
        )
    # Safe component questions may also highlight the relevant part in the viewer.
    if "blade" in question:
        return DiagnosticResponse(
            answer="The motor turns the angled blades, which push air forward. Moving air helps people feel cooler. Explore the highlighted blades in the model!",
            scene_command=SelectCommand(action="select", componentId="blades"),
        )
    if "motor" in question:
        return DiagnosticResponse(
            answer="The motor converts electrical energy into motion, turning the shaft and blades. This model shows a simplified motor assembly.",
            scene_command=SelectCommand(action="select", componentId="motor-assembly"),
        )
    return DiagnosticResponse(
        answer="A fan uses an electric motor to turn angled blades. The blades move air, while the grilles provide a protective barrier. Select a component to learn more. For real appliances, always ask an adult for help."
    )
