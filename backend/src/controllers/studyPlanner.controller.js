import StudyPlannerService from "../services/studyPlanner.service.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";

export const createTask = asyncHandler(async (req, res) => {
  const task = await StudyPlannerService.createTask(req.user._id, req.body);
  return res.status(201).json(new ApiResponse(201, "Study task created successfully.", task));
});

export const getTasks = asyncHandler(async (req, res) => {
  const tasks = await StudyPlannerService.getTasks(req.user._id, req.query);
  return res.status(200).json(new ApiResponse(200, "Study tasks fetched successfully.", tasks));
});

export const updateTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const task = await StudyPlannerService.updateTask(req.user._id, id, req.body);
  return res.status(200).json(new ApiResponse(200, "Study task updated successfully.", task));
});

export const deleteTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await StudyPlannerService.deleteTask(req.user._id, id);
  return res.status(200).json(new ApiResponse(200, "Study task deleted successfully.", result));
});

export const rescheduleTask = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const task = await StudyPlannerService.rescheduleTask(req.user._id, id, req.body);
  return res.status(200).json(new ApiResponse(200, "Study task rescheduled successfully.", task));
});

export const createNote = asyncHandler(async (req, res) => {
  const note = await StudyPlannerService.createNote(req.user._id, req.body);
  return res.status(201).json(new ApiResponse(201, "Study note created successfully.", note));
});

export const getNotes = asyncHandler(async (req, res) => {
  const notes = await StudyPlannerService.getNotes(req.user._id, req.query);
  return res.status(200).json(new ApiResponse(200, "Study notes fetched successfully.", notes));
});

export const updateNote = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const note = await StudyPlannerService.updateNote(req.user._id, id, req.body);
  return res.status(200).json(new ApiResponse(200, "Study note updated successfully.", note));
});

export const deleteNote = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const result = await StudyPlannerService.deleteNote(req.user._id, id);
  return res.status(200).json(new ApiResponse(200, "Study note deleted successfully.", result));
});

export const getPlannerSummary = asyncHandler(async (req, res) => {
  const summary = await StudyPlannerService.getPlannerSummary(req.user._id);
  return res.status(200).json(new ApiResponse(200, "Study planner summary fetched successfully.", summary));
});
