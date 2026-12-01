import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import Subject from "../models/Subject.model.js";
import Chapter from "../models/Chapter.model.js";
import Topic from "../models/Topic.model.js";
import Exam from "../models/Exam.model.js";

// ==========================================
// SUBJECT CONTROLLERS
// ==========================================

export const getSubjects = asyncHandler(async (req, res) => {
  const { exam, isActive } = req.query;
  const filter = {};

  if (exam) {
    filter.exam = exam;
  }
  if (isActive !== undefined) {
    filter.isActive = isActive === "true";
  }

  const subjects = await Subject.find(filter)
    .populate("exam", "name code")
    .sort({ displayOrder: 1, name: 1 });

  return res
    .status(200)
    .json(new ApiResponse(200, "Subjects retrieved successfully", subjects));
});

export const getSubjectById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const subject = await Subject.findById(id).populate("exam", "name code");

  if (!subject) {
    throw new ApiError(404, "Subject not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, "Subject retrieved successfully", subject));
});

export const createSubject = asyncHandler(async (req, res) => {
  const { name, exam, description, displayOrder, isActive } = req.body;

  if (!name || !name.trim() || !exam) {
    throw new ApiError(400, "Subject name and exam ID are required");
  }

  const examDoc = await Exam.findById(exam);
  if (!examDoc) {
    throw new ApiError(400, "Invalid exam ID");
  }

  const existing = await Subject.findOne({ exam, name: name.trim() });
  if (existing) {
    throw new ApiError(409, "Subject with this name already exists for this exam");
  }

  const subject = await Subject.create({
    name: name.trim(),
    exam,
    description: description || "",
    displayOrder: displayOrder !== undefined ? Number(displayOrder) : 0,
    isActive: isActive !== undefined ? Boolean(isActive) : true,
  });

  const populated = await Subject.findById(subject._id).populate("exam", "name code");

  return res
    .status(201)
    .json(new ApiResponse(201, "Subject created successfully", populated));
});

export const updateSubject = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, exam, description, displayOrder, isActive } = req.body;

  const subject = await Subject.findById(id);
  if (!subject) {
    throw new ApiError(404, "Subject not found");
  }

  if (exam && exam !== subject.exam.toString()) {
    const examDoc = await Exam.findById(exam);
    if (!examDoc) {
      throw new ApiError(400, "Invalid exam ID");
    }
    subject.exam = exam;
  }

  if (name && name.trim() !== subject.name) {
    const targetExam = exam || subject.exam;
    const existing = await Subject.findOne({ exam: targetExam, name: name.trim() });
    if (existing && existing._id.toString() !== id) {
      throw new ApiError(409, "Subject with this name already exists for this exam");
    }
    subject.name = name.trim();
  }

  if (description !== undefined) subject.description = description;
  if (displayOrder !== undefined) subject.displayOrder = Number(displayOrder);
  if (isActive !== undefined) subject.isActive = Boolean(isActive);

  await subject.save();

  const populated = await Subject.findById(subject._id).populate("exam", "name code");

  return res
    .status(200)
    .json(new ApiResponse(200, "Subject updated successfully", populated));
});

export const deleteSubject = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const subject = await Subject.findById(id);
  if (!subject) {
    throw new ApiError(404, "Subject not found");
  }

  // Check dependent chapters
  const chapterCount = await Chapter.countDocuments({ subject: id });
  if (chapterCount > 0) {
    throw new ApiError(
      400,
      `Cannot delete subject because it has ${chapterCount} dependent chapter(s). Please delete chapters first or deactivate the subject.`
    );
  }

  await Subject.findByIdAndDelete(id);

  return res
    .status(200)
    .json(new ApiResponse(200, "Subject deleted successfully", { id }));
});


// ==========================================
// CHAPTER CONTROLLERS
// ==========================================

export const getChapters = asyncHandler(async (req, res) => {
  const { exam, subject, isActive } = req.query;
  const filter = {};

  if (exam) filter.exam = exam;
  if (subject) filter.subject = subject;
  if (isActive !== undefined) filter.isActive = isActive === "true";

  const chapters = await Chapter.find(filter)
    .populate("subject", "name")
    .populate("exam", "name code")
    .sort({ displayOrder: 1, name: 1 });

  return res
    .status(200)
    .json(new ApiResponse(200, "Chapters retrieved successfully", chapters));
});

export const getChapterById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const chapter = await Chapter.findById(id)
    .populate("subject", "name")
    .populate("exam", "name code");

  if (!chapter) {
    throw new ApiError(404, "Chapter not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, "Chapter retrieved successfully", chapter));
});

export const createChapter = asyncHandler(async (req, res) => {
  const { name, subject, exam, description, displayOrder, isActive } = req.body;

  if (!name || !name.trim() || !subject || !exam) {
    throw new ApiError(400, "Chapter name, subject ID, and exam ID are required");
  }

  const subjectDoc = await Subject.findById(subject);
  if (!subjectDoc) {
    throw new ApiError(400, "Invalid subject ID");
  }

  const existing = await Chapter.findOne({ subject, name: name.trim() });
  if (existing) {
    throw new ApiError(409, "Chapter with this name already exists for this subject");
  }

  const chapter = await Chapter.create({
    name: name.trim(),
    subject,
    exam,
    description: description || "",
    displayOrder: displayOrder !== undefined ? Number(displayOrder) : 0,
    isActive: isActive !== undefined ? Boolean(isActive) : true,
  });

  const populated = await Chapter.findById(chapter._id)
    .populate("subject", "name")
    .populate("exam", "name code");

  return res
    .status(201)
    .json(new ApiResponse(201, "Chapter created successfully", populated));
});

export const updateChapter = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, subject, exam, description, displayOrder, isActive } = req.body;

  const chapter = await Chapter.findById(id);
  if (!chapter) {
    throw new ApiError(404, "Chapter not found");
  }

  if (subject && subject !== chapter.subject.toString()) {
    const subjectDoc = await Subject.findById(subject);
    if (!subjectDoc) {
      throw new ApiError(400, "Invalid subject ID");
    }
    chapter.subject = subject;
  }

  if (exam) {
    chapter.exam = exam;
  }

  if (name && name.trim() !== chapter.name) {
    const targetSubject = subject || chapter.subject;
    const existing = await Chapter.findOne({ subject: targetSubject, name: name.trim() });
    if (existing && existing._id.toString() !== id) {
      throw new ApiError(409, "Chapter with this name already exists for this subject");
    }
    chapter.name = name.trim();
  }

  if (description !== undefined) chapter.description = description;
  if (displayOrder !== undefined) chapter.displayOrder = Number(displayOrder);
  if (isActive !== undefined) chapter.isActive = Boolean(isActive);

  await chapter.save();

  const populated = await Chapter.findById(chapter._id)
    .populate("subject", "name")
    .populate("exam", "name code");

  return res
    .status(200)
    .json(new ApiResponse(200, "Chapter updated successfully", populated));
});

export const deleteChapter = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const chapter = await Chapter.findById(id);
  if (!chapter) {
    throw new ApiError(404, "Chapter not found");
  }

  // Check dependent topics
  const topicCount = await Topic.countDocuments({ chapter: id });
  if (topicCount > 0) {
    throw new ApiError(
      400,
      `Cannot delete chapter because it has ${topicCount} dependent topic(s). Please delete topics first or deactivate the chapter.`
    );
  }

  await Chapter.findByIdAndDelete(id);

  return res
    .status(200)
    .json(new ApiResponse(200, "Chapter deleted successfully", { id }));
});


// ==========================================
// TOPIC CONTROLLERS
// ==========================================

export const getTopics = asyncHandler(async (req, res) => {
  const { exam, subject, chapter, isActive } = req.query;
  const filter = {};

  if (exam) filter.exam = exam;
  if (subject) filter.subject = subject;
  if (chapter) filter.chapter = chapter;
  if (isActive !== undefined) filter.isActive = isActive === "true";

  const topics = await Topic.find(filter)
    .populate("chapter", "name")
    .populate("subject", "name")
    .populate("exam", "name code")
    .sort({ displayOrder: 1, name: 1 });

  return res
    .status(200)
    .json(new ApiResponse(200, "Topics retrieved successfully", topics));
});

export const getTopicById = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const topic = await Topic.findById(id)
    .populate("chapter", "name")
    .populate("subject", "name")
    .populate("exam", "name code");

  if (!topic) {
    throw new ApiError(404, "Topic not found");
  }

  return res
    .status(200)
    .json(new ApiResponse(200, "Topic retrieved successfully", topic));
});

export const createTopic = asyncHandler(async (req, res) => {
  const { name, chapter, subject, exam, description, displayOrder, isActive } = req.body;

  if (!name || !name.trim() || !chapter || !subject || !exam) {
    throw new ApiError(400, "Topic name, chapter ID, subject ID, and exam ID are required");
  }

  const chapterDoc = await Chapter.findById(chapter);
  if (!chapterDoc) {
    throw new ApiError(400, "Invalid chapter ID");
  }

  const existing = await Topic.findOne({ chapter, name: name.trim() });
  if (existing) {
    throw new ApiError(409, "Topic with this name already exists for this chapter");
  }

  const topic = await Topic.create({
    name: name.trim(),
    chapter,
    subject,
    exam,
    description: description || "",
    displayOrder: displayOrder !== undefined ? Number(displayOrder) : 0,
    isActive: isActive !== undefined ? Boolean(isActive) : true,
  });

  const populated = await Topic.findById(topic._id)
    .populate("chapter", "name")
    .populate("subject", "name")
    .populate("exam", "name code");

  return res
    .status(201)
    .json(new ApiResponse(201, "Topic created successfully", populated));
});

export const updateTopic = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { name, chapter, subject, exam, description, displayOrder, isActive } = req.body;

  const topic = await Topic.findById(id);
  if (!topic) {
    throw new ApiError(404, "Topic not found");
  }

  if (chapter && chapter !== topic.chapter.toString()) {
    const chapterDoc = await Chapter.findById(chapter);
    if (!chapterDoc) {
      throw new ApiError(400, "Invalid chapter ID");
    }
    topic.chapter = chapter;
  }

  if (subject) topic.subject = subject;
  if (exam) topic.exam = exam;

  if (name && name.trim() !== topic.name) {
    const targetChapter = chapter || topic.chapter;
    const existing = await Topic.findOne({ chapter: targetChapter, name: name.trim() });
    if (existing && existing._id.toString() !== id) {
      throw new ApiError(409, "Topic with this name already exists for this chapter");
    }
    topic.name = name.trim();
  }

  if (description !== undefined) topic.description = description;
  if (displayOrder !== undefined) topic.displayOrder = Number(displayOrder);
  if (isActive !== undefined) topic.isActive = Boolean(isActive);

  await topic.save();

  const populated = await Topic.findById(topic._id)
    .populate("chapter", "name")
    .populate("subject", "name")
    .populate("exam", "name code");

  return res
    .status(200)
    .json(new ApiResponse(200, "Topic updated successfully", populated));
});

export const deleteTopic = asyncHandler(async (req, res) => {
  const { id } = req.params;

  const topic = await Topic.findById(id);
  if (!topic) {
    throw new ApiError(404, "Topic not found");
  }

  await Topic.findByIdAndDelete(id);

  return res
    .status(200)
    .json(new ApiResponse(200, "Topic deleted successfully", { id }));
});
