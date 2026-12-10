import { Leaf, Atom, FlaskConical, Sigma, BookOpen } from "lucide-react";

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
  UPSC_CSE: {
    title: "UPSC CSE",
    description: "Build your UPSC Civil Services preparation through practice.",
    subjects: [
      {
        name: "General Studies Paper I",
        short: "GS-1",
        icon: BookOpen,
        description: "History, Geography, Society, and Art & Culture.",
        gradient: "from-[#F59E0B] to-[#D97706]",
        paperCode: "UPSC_MAINS_GS1",
      },
      {
        name: "General Studies Paper II",
        short: "GS-2",
        icon: BookOpen,
        description: "Polity, Governance, Constitution, Social Justice, and International Relations.",
        gradient: "from-[#3B82F6] to-[#1D4ED8]",
        paperCode: "UPSC_MAINS_GS2",
      },
      {
        name: "General Studies Paper III",
        short: "GS-3",
        icon: BookOpen,
        description: "Economy, Science & Technology, Environment, Security, and Disaster Management.",
        gradient: "from-[#10B981] to-[#047857]",
        paperCode: "UPSC_MAINS_GS3",
      },
      {
        name: "General Studies Paper IV",
        short: "GS-4",
        icon: BookOpen,
        description: "Ethics, Integrity, and Aptitude.",
        gradient: "from-[#8B5CF6] to-[#6D28D9]",
        paperCode: "UPSC_MAINS_GS4",
      },
    ],
  },

};
