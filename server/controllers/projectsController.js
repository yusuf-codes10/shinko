import pool from "../db/pool.js";
import { countCompletedTasksByProject } from "../repositories/project.repository.js";

export const getAllUserProjects = async (req, res, next) => {
  const userId = req.user.id;
  try {
    const { rows } = await pool.query(
      `SELECT p.*,
        COUNT(t.id) FILTER (WHERE t.status = 'done')::int AS completed_count,
        COUNT(t.id)::int AS total_count
       FROM project p
       LEFT JOIN task t ON t.project_id = p.id
       WHERE p.user_id = $1
       GROUP BY p.id`,
      [userId],
    );

    res.status(200).json(rows);
  } catch (error) {
    console.log(error);
    next(error);
  }
};

export const createNewProject = async (req, res, next) => {
  const { name, description } = req.body;
  const userId = req.user.id;

  if (!name) {
    const error = new Error("Name and description are required!");
    error.status = 400;
    return next(error);
  }

  try {
    const { rows } = await pool.query(
      `INSERT INTO project (name, user_id, created_at, description)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [name, userId, new Date(), description],
    );

    res.status(201).json(rows[0]);
  } catch (error) {
    console.log(error);
    next(error);
  }
};

// controllers/projectsController.js
export const getCompletedTasksCount = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;
  console.log("projectId:", id, "userId:", userId); // 👈 add this to verify values
  const count = await countCompletedTasksByProject(userId, id);
  res.json({ count });
};

export const deleteProject = async (req, res, next) => {
  const projectId = req.params.id;
  const userId = req.user.id;
  try {
    const result = await pool.query(
      `DELETE
       FROM project p
       WHERE p.id = $1 AND p.user_id = $2`,
      [projectId, userId],
    );

    // checking if the project deleted or not
    if (result.rowCount === 0) {
      return res.status(404).json({ msg: "project not found" });
    }
    res.status(200).json({ msg: "project deleted!" });
  } catch (error) {
    console.log(error);
    next(error);
  }
};
