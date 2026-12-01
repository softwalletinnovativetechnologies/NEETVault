import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import StudentProfile from "../models/StudentProfile.model.js";
import Subject from "../models/Subject.model.js";
import Chapter from "../models/Chapter.model.js";
import Topic from "../models/Topic.model.js";
import StudentSyllabusProgress from "../models/StudentSyllabusProgress.model.js";

// Helper to get student's active exam
const getStudentActiveExam = async (userId) => {
  const profile = await StudentProfile.findOne({ user: userId }).populate("activeExam");
  if (!profile || !profile.activeExam) {
    throw new ApiError(400, "Active examination not set. Please select an active exam first.");
  }
  return profile.activeExam;
};

// Get complete syllabus tree with student's progress for the active exam
export const getStudentSyllabus = asyncHandler(async (req, res) => {
  const studentId = req.user._id;
  const activeExam = await getStudentActiveExam(studentId);
  const examId = activeExam._id;

  // Fetch active subjects for exam
  const subjects = await Subject.find({ exam: examId, isActive: true }).sort({ displayOrder: 1, name: 1 });
  const subjectIds = subjects.map((s) => s._id);

  // Fetch active chapters for subjects
  const chapters = await Chapter.find({ subject: { $in: subjectIds }, isActive: true }).sort({ displayOrder: 1, name: 1 });
  const chapterIds = chapters.map((c) => c._id);

  // Fetch active topics for chapters
  const topics = await Topic.find({ chapter: { $in: chapterIds }, isActive: true }).sort({ displayOrder: 1, name: 1 });
  const topicIds = topics.map((t) => t._id);

  // Fetch student progress records for this exam
  const progressRecords = await StudentSyllabusProgress.find({
    student: studentId,
    exam: examId,
    topic: { $in: topicIds },
  });

  const completedTopicIds = new Set(
    progressRecords.filter((p) => p.isCompleted).map((p) => p.topic.toString())
  );

  // Structure the tree
  const syllabusTree = subjects.map((subj) => {
    const subjChapters = chapters.filter((c) => c.subject.toString() === subj._id.toString());
    let subjTotalTopics = 0;
    let subjCompletedTopics = 0;

    const formattedChapters = subjChapters.map((chap) => {
      const chapTopics = topics.filter((t) => t.chapter.toString() === chap._id.toString());
      let chapTotalTopics = chapTopics.length;
      let chapCompletedTopics = 0;

      const formattedTopics = chapTopics.map((top) => {
        const isCompleted = completedTopicIds.has(top._id.toString());
        if (isCompleted) {
          chapCompletedTopics++;
          subjCompletedTopics++;
        }
        return {
          _id: top._id,
          name: top.name,
          description: top.description,
          displayOrder: top.displayOrder,
          isCompleted,
        };
      });

      subjTotalTopics += chapTotalTopics;

      const chapPercentage = chapTotalTopics > 0 ? Math.round((chapCompletedTopics / chapTotalTopics) * 100) : 0;

      return {
        _id: chap._id,
        name: chap.name,
        description: chap.description,
        displayOrder: chap.displayOrder,
        totalTopics: chapTotalTopics,
        completedTopics: chapCompletedTopics,
        completionPercentage: chapPercentage,
        topics: formattedTopics,
      };
    });

    const subjPercentage = subjTotalTopics > 0 ? Math.round((subjCompletedTopics / subjTotalTopics) * 100) : 0;

    return {
      _id: subj._id,
      name: subj.name,
      description: subj.description,
      displayOrder: subj.displayOrder,
      totalTopics: subjTotalTopics,
      completedTopics: subjCompletedTopics,
      completionPercentage: subjPercentage,
      chapters: formattedChapters,
    };
  });

  // Calculate overall statistics
  const overallTotalTopics = syllabusTree.reduce((acc, s) => acc + s.totalTopics, 0);
  const overallCompletedTopics = syllabusTree.reduce((acc, s) => acc + s.completedTopics, 0);
  const overallPercentage = overallTotalTopics > 0 ? Math.round((overallCompletedTopics / overallTotalTopics) * 100) : 0;

  return res.status(200).json(
    new ApiResponse(200, "Student syllabus retrieved successfully", {
      activeExam: {
        _id: activeExam._id,
        name: activeExam.name,
        code: activeExam.code,
      },
      overallStats: {
        totalTopics: overallTotalTopics,
        completedTopics: overallCompletedTopics,
        remainingTopics: overallTotalTopics - overallCompletedTopics,
        completionPercentage: overallPercentage,
      },
      subjects: syllabusTree,
    })
  );
});

// Toggle topic completion status
export const toggleTopicProgress = asyncHandler(async (req, res) => {
  const studentId = req.user._id;
  const { topicId, isCompleted } = req.body;

  if (!topicId || isCompleted === undefined) {
    throw new ApiError(400, "Topic ID and completion status are required");
  }

  const topic = await Topic.findById(topicId);
  if (!topic || !topic.isActive) {
    throw new ApiError(404, "Topic not found or inactive");
  }

  const activeExam = await getStudentActiveExam(studentId);
  const examId = activeExam._id;

  let progress = await StudentSyllabusProgress.findOne({
    student: studentId,
    exam: examId,
    topic: topicId,
  });

  if (!progress) {
    progress = await StudentSyllabusProgress.create({
      student: studentId,
      exam: examId,
      topic: topicId,
      isCompleted: Boolean(isCompleted),
      completedAt: isCompleted ? new Date() : null,
    });
  } else {
    progress.isCompleted = Boolean(isCompleted);
    progress.completedAt = isCompleted ? new Date() : null;
    await progress.save();
  }

  return res.status(200).json(
    new ApiResponse(200, "Topic progress updated successfully", {
      topicId: topic._id,
      isCompleted: progress.isCompleted,
      completedAt: progress.completedAt,
    })
  );
});
