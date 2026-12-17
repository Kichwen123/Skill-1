import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { MdCode, MdSchool, MdEdit, MdDelete } from "react-icons/md";

// Backend base URL (matches app.use("/api/v1/...") in server.js)
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4002/api/v1";

const request = async (path, method = "GET", body) => {
  let res;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      credentials: "include", // sends your sBridge login cookie
      headers: { "Content-Type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach the server. Is the backend running?");
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    throw new Error(
      `Unexpected server response (status ${res.status}). Check that the API URL points to your backend.`
    );
  }

  if (!res.ok) throw new Error(data?.message || "Something went wrong");
  return data;
};

const emptyProject = { title: "", description: "", technologies: "", link: "" };

const Skills = () => {
  const [skills, setSkills] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  const [skillName, setSkillName] = useState("");
  const [editingSkillId, setEditingSkillId] = useState(null);

  const [projectForm, setProjectForm] = useState(emptyProject);
  const [editingProjectId, setEditingProjectId] = useState(null);

  /* ---------------- LOADERS (read from MongoDB) ---------------- */

  const fetchSkills = async () => {
    const data = await request("/skills");
    setSkills(data);
  };

  const fetchProjects = async () => {
    const data = await request("/projects");
    setProjects(data);
  };

  useEffect(() => {
    const load = async () => {
      try {
        await Promise.all([fetchSkills(), fetchProjects()]);
      } catch (err) {
        toast.error(err.message);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  /* ---------------- SKILLS ---------------- */

  const resetSkillForm = () => {
    setSkillName("");
    setEditingSkillId(null);
  };

  const handleSkillSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingSkillId) {
        await request(`/skills/${editingSkillId}`, "PUT", { name: skillName });
        toast.success("Skill updated");
      } else {
        await request("/skills", "POST", { name: skillName });
        toast.success("Skill added");
      }
      resetSkillForm();
      await fetchSkills(); // reload "My Skills" from MongoDB
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleEditSkill = (skill) => {
    setEditingSkillId(skill._id);
    setSkillName(skill.name);
  };

  const handleDeleteSkill = async (id) => {
    if (!window.confirm("Delete this skill?")) return;

    try {
      await request(`/skills/${id}`, "DELETE");
      toast.success("Skill deleted");
      if (editingSkillId === id) resetSkillForm();
      await fetchSkills();
    } catch (err) {
      toast.error(err.message);
    }
  };

  /* ---------------- PROJECTS ---------------- */

  const resetProjectForm = () => {
    setProjectForm(emptyProject);
    setEditingProjectId(null);
  };

  const handleProjectChange = (e) => {
    setProjectForm({ ...projectForm, [e.target.name]: e.target.value });
  };

  const handleProjectSubmit = async (e) => {
    e.preventDefault();

    try {
      if (editingProjectId) {
        await request(`/projects/${editingProjectId}`, "PUT", projectForm);
        toast.success("Project updated");
      } else {
        await request("/projects", "POST", projectForm);
        toast.success("Project added");
      }
      resetProjectForm();
      await fetchProjects(); // reload "My Projects" from MongoDB
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleEditProject = (project) => {
    setEditingProjectId(project._id);
    setProjectForm({
      title: project.title,
      description: project.description,
      technologies: project.technologies.join(", "),
      link: project.link || "",
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteProject = async (id) => {
    if (!window.confirm("Delete this project?")) return;

    try {
      await request(`/projects/${id}`, "DELETE");
      toast.success("Project deleted");
      if (editingProjectId === id) resetProjectForm();
      await fetchProjects();
    } catch (err) {
      toast.error(err.message);
    }
  };

  /* ---------------- UI ---------------- */

  return (
    <div className="p-3">
      <div className="mb-4">
        <h3 className="fw-bold mb-1">My Skills & Projects</h3>
        <p className="text-muted mb-0">
          Showcase your skills and completed projects to potential employers.
        </p>
      </div>

      {/* ADD / EDIT SKILL */}
      <div className="border rounded-3 p-3 mb-4">
        <h5 className="fw-semibold mb-3">
          <MdSchool size={22} className="me-2" />
          {editingSkillId ? "Edit Skill" : "Add New Skill"}
        </h5>

        <form onSubmit={handleSkillSubmit}>
          <div className="mb-3">
            <label className="form-label">Skill Name</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. React, PHP, UI Design"
              value={skillName}
              onChange={(e) => setSkillName(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn text-white"
            style={{ backgroundColor: "#3368A0" }}
          >
            {editingSkillId ? "Update Skill" : "Add Skill"}
          </button>

          {editingSkillId && (
            <button
              type="button"
              className="btn btn-outline-secondary ms-2"
              onClick={resetSkillForm}
            >
              Cancel
            </button>
          )}
        </form>
      </div>

      {/* ADD / EDIT PROJECT */}
      <div className="border rounded-3 p-3 mb-4">
        <h5 className="fw-semibold mb-3">
          <MdCode size={22} className="me-2" />
          {editingProjectId ? "Edit Project" : "Add New Project"}
        </h5>

        <form onSubmit={handleProjectSubmit}>
          <div className="mb-3">
            <label className="form-label">Project Title</label>
            <input
              type="text"
              name="title"
              className="form-control"
              placeholder="e.g. Job Application System"
              value={projectForm.title}
              onChange={handleProjectChange}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Project Description</label>
            <textarea
              name="description"
              className="form-control"
              rows="3"
              placeholder="Describe your project..."
              value={projectForm.description}
              onChange={handleProjectChange}
              required
            ></textarea>
          </div>

          <div className="mb-3">
            <label className="form-label">Technologies Used</label>
            <input
              type="text"
              name="technologies"
              className="form-control"
              placeholder="e.g. React, Node.js, MongoDB"
              value={projectForm.technologies}
              onChange={handleProjectChange}
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Project Link (Optional)</label>
            <input
              type="url"
              name="link"
              className="form-control"
              placeholder="https://github.com/username/project"
              value={projectForm.link}
              onChange={handleProjectChange}
            />
          </div>

          <button
            type="submit"
            className="btn text-white"
            style={{ backgroundColor: "#3368A0" }}
          >
            {editingProjectId ? "Update Project" : "Add Project"}
          </button>

          {editingProjectId && (
            <button
              type="button"
              className="btn btn-outline-secondary ms-2"
              onClick={resetProjectForm}
            >
              Cancel
            </button>
          )}
        </form>
      </div>

      {/* MY SKILLS */}
      <div className="mb-4">
        <h5 className="fw-semibold mb-3">My Skills</h5>

        <div className="border rounded-3 p-3">
          {loading ? (
            <p className="text-muted mb-0">Loading...</p>
          ) : skills.length === 0 ? (
            <p className="text-muted mb-0">
              Your acquired skills will appear here.
            </p>
          ) : (
            <ul className="list-group list-group-flush">
              {skills.map((skill) => (
                <li
                  key={skill._id}
                  className="list-group-item d-flex justify-content-between align-items-center px-0"
                >
                  <span>{skill.name}</span>
                  <div>
                    <button
                      className="btn btn-sm btn-outline-primary me-2"
                      onClick={() => handleEditSkill(skill)}
                      title="Edit"
                    >
                      <MdEdit size={18} />
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDeleteSkill(skill._id)}
                      title="Delete"
                    >
                      <MdDelete size={18} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* MY PROJECTS */}
      <div>
        <h5 className="fw-semibold mb-3">My Projects</h5>

        <div className="border rounded-3 p-3">
          {loading ? (
            <p className="text-muted mb-0">Loading...</p>
          ) : projects.length === 0 ? (
            <p className="text-muted mb-0">
              Your completed projects will appear here.
            </p>
          ) : (
            projects.map((project) => (
              <div key={project._id} className="border-bottom pb-3 mb-3">
                <div className="d-flex justify-content-between align-items-start">
                  <h6 className="fw-bold mb-1">{project.title}</h6>
                  <div>
                    <button
                      className="btn btn-sm btn-outline-primary me-2"
                      onClick={() => handleEditProject(project)}
                      title="Edit"
                    >
                      <MdEdit size={18} />
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDeleteProject(project._id)}
                      title="Delete"
                    >
                      <MdDelete size={18} />
                    </button>
                  </div>
                </div>

                <p className="mb-2">{project.description}</p>

                {project.technologies.map((tech) => (
                  <span key={tech} className="badge bg-secondary me-1">
                    {tech}
                  </span>
                ))}

                {project.link && (
                  <div className="mt-2">
                    <a href={project.link} target="_blank" rel="noreferrer">
                      View project
                    </a>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Skills;