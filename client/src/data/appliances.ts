export type ComponentId =
  | "front-grille"
  | "rear-grille"
  | "blades"
  | "motor-housing"
  | "motor-assembly"
  | "shaft"
  | "stand"
  | "base"
  | "controls";
export interface ApplianceComponent {
  id: ComponentId;
  name: string;
  category: string;
  description: string;
  fact: string;
}
// The model descriptor leaves room for a future GLB loader alongside procedural scenes.
export interface Appliance {
  id: string;
  name: string;
  category: string;
  model: { kind: "procedural" | "glb"; source: string };
  components: ApplianceComponent[];
}
// Learning content is separate from geometry so components can be described consistently.
export const fan: Appliance = {
  id: "pedestal-fan",
  name: "Pedestal fan",
  category: "Electric fans",
  model: { kind: "procedural", source: "pedestal-fan" },
  components: [
    {
      id: "front-grille",
      name: "Front grille",
      category: "Protection",
      description:
        "The front grille forms a protective barrier around the spinning blades.",
      fact: "The grille lets air flow through while keeping objects away from the blades.",
    },
    {
      id: "rear-grille",
      name: "Rear grille",
      category: "Protection",
      description:
        "The rear grille protects the back of the blade area and helps support the guard.",
      fact: "Both halves of the grille work together as a safety guard.",
    },
    {
      id: "blades",
      name: "Fan blades",
      category: "Airflow",
      description: "The angled blades push air forward as they rotate.",
      fact: "Moving air across your skin helps you feel cooler.",
    },
    {
      id: "motor-housing",
      name: "Motor housing",
      category: "Motor",
      description:
        "The housing covers and supports the motor at the back of the fan.",
      fact: "The housing also helps protect internal parts from accidental contact.",
    },
    {
      id: "motor-assembly",
      name: "Motor assembly",
      category: "Motor",
      description:
        "The electric motor converts electrical energy into rotational motion.",
      fact: "The motor is the part that makes the blades turn.",
    },
    {
      id: "shaft",
      name: "Motor shaft",
      category: "Motor",
      description:
        "The shaft transfers the motor’s rotation to the fan blades.",
      fact: "The blades and shaft rotate together.",
    },
    {
      id: "stand",
      name: "Stand",
      category: "Structure",
      description: "The stand holds the fan head above the base.",
      fact: "Its height helps direct airflow into the room.",
    },
    {
      id: "base",
      name: "Base",
      category: "Structure",
      description: "The wide base supports the fan and helps keep it stable.",
      fact: "A wider footprint makes the fan less likely to tip.",
    },
    {
      id: "controls",
      name: "Speed controls",
      category: "Controls",
      description:
        "The controls let a user choose whether the fan is off or how fast it spins.",
      fact: "Different settings change the speed of the motor.",
    },
  ],
};
// Resolve selections against the defined components rather than accepting arbitrary IDs.
export const componentById = (id: string) =>
  fan.components.find((component) => component.id === id);
