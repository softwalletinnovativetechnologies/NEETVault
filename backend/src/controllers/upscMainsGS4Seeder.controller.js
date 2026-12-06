import mongoose from "mongoose";
import UPSCSyllabus from "../models/UPSCSyllabus.model.js";
import Exam from "../models/Exam.model.js";

import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

export const seedGS4Syllabus = asyncHandler(async (req, res) => {
    const upscExam = await Exam.findOne({ code: "UPSC_CSE" });
    if (!upscExam) {
      return res.status(404).json(new ApiResponse(404, "UPSC Exam not found"));
    }

    const gs4Data = {
      exam: upscExam._id,
      paper: "MAINS_GS4",
      subject: "Ethics, Integrity and Aptitude",
      topics: [
        {
          name: "Ethics and Human Interface",
          description: "Essence, determinants and consequences of ethics in human actions; dimensions of ethics; ethics in private and public relationships; human values and lessons from the lives and teachings of great leaders, reformers and administrators; role of family, society and educational institutions in inculcating values.",
          conceptExplanation: "Ethics is the study of moral principles that govern human behavior. It involves distinguishing between right and wrong, good and bad, and just and unjust actions. It is the science of conduct.",
          importantFacts: ["Ethics is a branch of philosophy.", "It deals with moral values and principles.", "Determinants: Conscience, Law, Religion, Culture."],
          revisionPoints: ["Understand the difference between ethics and morality.", "Analyze the role of various institutions in value inculcation.", "Ethics in public vs private life."],
          order: 1
        },
        {
          name: "Attitude",
          description: "Content, structure and function of attitude; influence and relation of attitude with thought and behaviour; moral and political attitudes; social influence and persuasion.",
          conceptExplanation: "Attitude is a psychological tendency that is expressed by evaluating a particular entity with some degree of favor or disfavor. It is a learned predisposition.",
          importantFacts: ["Attitude has three components: Cognitive (Beliefs), Affective (Feelings), and Behavioral (Actions) - CAB model."],
          revisionPoints: ["Understand how attitudes are formed and changed.", "Analyze the role of social influence and persuasion in governance."],
          order: 2
        },
        {
          name: "Aptitude and Foundational Values for Civil Services",
          description: "Integrity, impartiality and non-partisanship, objectivity, dedication to public service, empathy, tolerance and compassion towards weaker sections.",
          conceptExplanation: "Foundational values are the core principles that guide the conduct of civil servants in their professional life, ensuring public trust and effective service delivery.",
          importantFacts: ["Integrity: Honesty + Consistency.", "Impartiality: Neutrality in decision-making.", "Empathy: Understanding others perspectives."],
          revisionPoints: ["Understand the importance of each value in public administration.", "Examples of these values in action."],
          order: 3
        },
        {
          name: "Emotional Intelligence",
          description: "Concepts of emotional intelligence; utilities and application in administration and governance.",
          conceptExplanation: "Emotional Intelligence (EI) is the ability to recognize, understand, and manage our own emotions and the emotions of others. It is crucial for leadership and conflict resolution.",
          importantFacts: ["Daniel Goleman 5 components: Self-awareness, Self-regulation, Motivation, Empathy, Social skills."],
          revisionPoints: ["Understand the components of EI.", "Application of EI in administrative decision-making."],
          order: 4
        },
        {
          name: "Contributions of Moral Thinkers and Philosophers",
          description: "Indian and world moral thinkers and philosophers; their contributions to ethics and human values.",
          conceptExplanation: "Moral thinkers provide the philosophical foundation for ethical behavior, guiding individuals and societies towards virtuous living.",
          importantFacts: ["Indian: Gandhi (Satyagraha), Buddha (Eightfold Path), Ambedkar (Social Justice), Kautilya (Arthashastra/Governance), Vivekananda (Service to Man is Service to God).", "Western: Aristotle (Virtue Ethics), Kant (Categorical Imperative), Rawls (Justice as Fairness), Socrates (Socratic Method), Bentham/Mill (Utilitarianism)."],
          revisionPoints: ["Study the key contributions of Indian and Western thinkers.", "Apply their philosophies to modern administrative dilemmas."],
          order: 5
        },
        {
          name: "Public/Civil Service Values and Ethics in Public Administration",
          description: "Status and problems; ethical concerns and dilemmas; laws, rules, regulations and conscience as sources of ethical guidance; accountability and ethical governance; strengthening ethical and moral values in governance; ethical issues in international relations and funding; corporate governance.",
          conceptExplanation: "Ethics in public administration ensures that public officials act in the best interest of the public, maintaining integrity and accountability.",
          importantFacts: ["Accountability is a cornerstone of good governance.", "Ethical dilemmas arise when values conflict."],
          revisionPoints: ["Understand the ethical dilemmas faced by civil servants.", "Mechanisms for strengthening ethics in governance."],
          order: 6
        },
        {
          name: "Probity in Governance",
          description: "Concept of public service; philosophical basis of governance and probity; information sharing and transparency; Right to Information; Codes of Ethics; Codes of Conduct; Citizen Charters; work culture; quality of service delivery; utilization of public funds; challenges of corruption.",
          conceptExplanation: "Probity is the quality of having strong moral principles and honesty in public life, essential for maintaining public trust.",
          importantFacts: ["Transparency and accountability are essential for probity.", "RTI Act is a key tool for transparency."],
          revisionPoints: ["Understand the mechanisms for ensuring probity in governance.", "Challenges of corruption and ways to mitigate them."],
          order: 7
        },
        {
          name: "Case Studies",
          description: "All relevant GS4 syllabus-based case studies; administrative dilemmas; ethical conflicts; public service decision-making; corruption and accountability; conflict of interest; disaster and crisis administration; vulnerable sections and social justice.",
          conceptExplanation: "Case studies help in applying ethical principles to real-world situations, testing the ability to balance conflicting values.",
          importantFacts: ["Case studies require a structured approach: Stakeholders, Ethical Issues, Options, Decision, Justification."],
          revisionPoints: ["Practice analyzing case studies using the stakeholder approach.", "Focus on ethical reasoning and justification."],
          order: 8
        }
      ]
    };

    await UPSCSyllabus.findOneAndUpdate({ paper: "MAINS_GS4" }, gs4Data, { upsert: true, new: true });
    return res.status(201).json(new ApiResponse(201, "GS4 Syllabus seeded successfully with comprehensive notes for all 8 areas"));
});
