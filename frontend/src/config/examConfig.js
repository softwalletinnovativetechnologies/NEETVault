import { Leaf, Atom, FlaskConical, Sigma } from "lucide-react";

export const EXAM_CONFIG = {
  NEET_UG: {
    title: "NEET UG",
    description: "Build your NEET preparation through practice.",
    subjects: [
      {
        name: "Biology",
        short: "BIO",
        icon: Leaf,
        description: "Practice NCERT-focused Biology questions chapter by chapter.",
        gradient: "from-[#0DB58A] to-[#079B85]",
        paperCode: "BIOLOGY",
      },
      {
        name: "Physics",
        short: "PHY",
        icon: Atom,
        description: "Build concepts and improve your Physics problem-solving accuracy.",
        gradient: "from-[#397CF4] to-[#4849E9]",
        paperCode: "PHYSICS",
      },
      {
        name: "Chemistry",
        short: "CHE",
        icon: FlaskConical,
        description: "Strengthen Physical, Organic and Inorganic Chemistry through practice.",
        gradient: "from-[#9255F4] to-[#922FEA]",
        paperCode: "CHEMISTRY",
      },
    ],
  },
  JEE_MAIN: {
    title: "JEE Main",
    description: "Build your JEE Main preparation through practice.",
    subjects: [
      {
        name: "Physics",
        short: "PHY",
        icon: Atom,
        description: "Build concepts and improve your Physics problem-solving accuracy.",
        gradient: "from-[#397CF4] to-[#4849E9]",
        paperCode: "PHYSICS",
      },
      {
        name: "Chemistry",
        short: "CHE",
        icon: FlaskConical,
        description: "Strengthen Physical, Organic and Inorganic Chemistry through practice.",
        gradient: "from-[#9255F4] to-[#922FEA]",
        paperCode: "CHEMISTRY",
      },
      {
        name: "Mathematics",
        short: "MAT",
        icon: Sigma,
        description: "Improve mathematical concepts, problem-solving speed and accuracy.",
        gradient: "from-[#F43939] to-[#E94848]",
        paperCode: "MATHEMATICS",
      },
    ],
  },
  JEE_ADVANCED: {
    title: "JEE Advanced",
    description: "Build your JEE Advanced preparation through practice.",
    subjects: [
      {
        name: "Physics",
        short: "PHY",
        icon: Atom,
        description: "Build concepts and improve your Physics problem-solving accuracy.",
        gradient: "from-[#397CF4] to-[#4849E9]",
        paperCode: "PHYSICS",
      },
      {
        name: "Chemistry",
        short: "CHE",
        icon: FlaskConical,
        description: "Strengthen Physical, Organic and Inorganic Chemistry through practice.",
        gradient: "from-[#9255F4] to-[#922FEA]",
        paperCode: "CHEMISTRY",
      },
      {
        name: "Mathematics",
        short: "MAT",
        icon: Sigma,
        description: "Improve mathematical concepts, problem-solving speed and accuracy.",
        gradient: "from-[#F43939] to-[#E94848]",
        paperCode: "MATHEMATICS",
      },
    ],
  },
};
