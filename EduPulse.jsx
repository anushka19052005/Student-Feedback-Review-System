import { useState, useEffect, useCallback } from "react";

// ─── Mock API (simulates MongoDB backend) ─────────────────────────────────────
const mockDB = {
  courses: [
    { _id: "1", name: "Data Structures & Algorithms", code: "CS301", instructor: "Dr. Sarah Chen", department: "Computer Science", semester: "Fall 2024", description: "Fundamental data structures, complexity analysis, sorting, trees, graphs, and dynamic programming.", feedbackCount: 8, avgRatings: { teaching: "4.6", content: "4.4", difficulty: "3.8", resources: "4.2", overall: "4.5" } },
    { _id: "2", name: "Machine Learning Fundamentals", code: "CS450", instructor: "Prof. James Rivera", department: "Computer Science", semester: "Fall 2024", description: "Introduction to supervised and unsupervised learning, neural networks, and model evaluation.", feedbackCount: 6, avgRatings: { teaching: "4.8", content: "4.7", difficulty: "4.1", resources: "4.5", overall: "4.7" } },
    { _id: "3", name: "Calculus III", code: "MATH301", instructor: "Dr. Emily Watson", department: "Mathematics", semester: "Fall 2024", description: "Multivariable calculus, partial derivatives, multiple integrals, and vector analysis.", feedbackCount: 5, avgRatings: { teaching: "4.2", content: "4.0", difficulty: "4.6", resources: "3.8", overall: "4.1" } },
    { _id: "4", name: "Organic Chemistry", code: "CHEM201", instructor: "Dr. Michael Park", department: "Chemistry", semester: "Fall 2024", description: "Reaction mechanisms, stereochemistry, and organic synthesis pathways.", feedbackCount: 7, avgRatings: { teaching: "3.9", content: "4.3", difficulty: "4.8", resources: "4.0", overall: "4.0" } },
    { _id: "5", name: "Modern Literature", code: "ENG205", instructor: "Prof. Lisa Thompson", department: "English", semester: "Spring 2024", description: "Survey of 20th century literary movements, from modernism to postcolonial perspectives.", feedbackCount: 4, avgRatings: { teaching: "4.9", content: "4.6", difficulty: "2.5", resources: "4.3", overall: "4.8" } },
  ],
  feedbacks: [
    { _id: "f1", courseId: "1", studentName: "Anonymous", isAnonymous: true, ratings: { teaching: 5, content: 4, difficulty: 4, resources: 4, overall: 5 }, comment: "Excellent course! Dr. Chen's explanations of graph algorithms are crystal clear. The problem sets are challenging but very rewarding.", tags: ["engaging", "challenging"], helpful: 12, createdAt: "2024-11-15T10:30:00Z" },
    { _id: "f2", courseId: "1", studentName: "Alex M.", isAnonymous: false, ratings: { teaching: 4, content: 5, difficulty: 3, resources: 5, overall: 4 }, comment: "Great content coverage. Would love more real-world application examples, but the theoretical foundations are solid.", tags: ["well-explained", "practical"], helpful: 8, createdAt: "2024-11-10T14:20:00Z" },
    { _id: "f3", courseId: "2", studentName: "Anonymous", isAnonymous: true, ratings: { teaching: 5, content: 5, difficulty: 4, resources: 5, overall: 5 }, comment: "Prof. Rivera makes complex ML concepts feel intuitive. The hands-on projects with real datasets were incredibly valuable.", tags: ["interactive", "practical"], helpful: 15, createdAt: "2024-11-18T09:15:00Z" },
    { _id: "f4", courseId: "2", studentName: "Jordan K.", isAnonymous: false, ratings: { teaching: 5, content: 4, difficulty: 4, resources: 4, overall: 5 }, comment: "One of the best courses I have taken. The progression from linear regression to neural networks is perfectly paced.", tags: ["well-explained", "rewarding"], helpful: 10, createdAt: "2024-11-12T16:45:00Z" },
    { _id: "f5", courseId: "3", studentName: "Anonymous", isAnonymous: true, ratings: { teaching: 4, content: 4, difficulty: 5, resources: 3, overall: 4 }, comment: "Very challenging material. Dr. Watson is helpful during office hours, but lecture pace is quite fast.", tags: ["challenging", "fast-paced"], helpful: 6, createdAt: "2024-11-08T11:00:00Z" },
    { _id: "f6", courseId: "4", studentName: "Sam T.", isAnonymous: false, ratings: { teaching: 4, content: 5, difficulty: 5, resources: 4, overall: 4 }, comment: "Organic chemistry is tough but Dr. Park is passionate and it shows. The mechanism workshops helped a lot.", tags: ["theoretical", "engaging"], helpful: 9, createdAt: "2024-11-20T13:30:00Z" },
    { _id: "f7", courseId: "5", studentName: "Anonymous", isAnonymous: true, ratings: { teaching: 5, content: 5, difficulty: 2, resources: 4, overall: 5 }, comment: "Prof. Thompson brings literature to life with her discussions. Possibly the most engaging professor I have had.", tags: ["engaging", "interactive"], helpful: 14, createdAt: "2024-11-22T10:00:00Z" },
  ],
  nextId: 6,
  nextFbId: 8,
};

const api = {
  getCourses: async (filters = {}) => {
    let result = [...mockDB.courses];
    if (filters.department) result = result.filter(c => c.department === filters.department);
    if (filters.search) {
      const s = filters.search.toLowerCase();
      result = result.filter(c => c.name.toLowerCase().includes(s) || c.code.toLowerCase().includes(s) || c.instructor.toLowerCase().includes(s));
    }
    return result;
  },
  getCourse: async (id) => {
    const course = mockDB.courses.find(c => c._id === id);
    const feedbacks = mockDB.feedbacks.filter(f => f.courseId === id).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return { ...course, feedbacks };
  },
  addCourse: async (data) => {
    const newCourse = { _id: String(mockDB.nextId++), ...data, feedbackCount: 0, avgRatings: null };
    mockDB.courses.unshift(newCourse);
    return newCourse;
  },
  deleteCourse: async (id) => {
    mockDB.courses = mockDB.courses.filter(c => c._id !== id);
    mockDB.feedbacks = mockDB.feedbacks.filter(f => f.courseId !== id);
  },
  addFeedback: async (data) => {
    const fb = { _id: String(mockDB.nextFbId++), ...data, helpful: 0, createdAt: new Date().toISOString() };
    mockDB.feedbacks.push(fb);
    const courseFbs = mockDB.feedbacks.filter(f => f.courseId === data.courseId);
    const count = courseFbs.length;
    const avg = { teaching: (courseFbs.reduce((s, f) => s + f.ratings.teaching, 0) / count).toFixed(1), content: (courseFbs.reduce((s, f) => s + f.ratings.content, 0) / count).toFixed(1), difficulty: (courseFbs.reduce((s, f) => s + f.ratings.difficulty, 0) / count).toFixed(1), resources: (courseFbs.reduce((s, f) => s + f.ratings.resources, 0) / count).toFixed(1), overall: (courseFbs.reduce((s, f) => s + f.ratings.overall, 0) / count).toFixed(1) };
    const ci = mockDB.courses.findIndex(c => c._id === data.courseId);
    if (ci !== -1) { mockDB.courses[ci].feedbackCount = count; mockDB.courses[ci].avgRatings = avg; }
    return fb;
  },
  markHelpful: async (id) => {
    const fb = mockDB.feedbacks.find(f => f._id === id);
    if (fb) fb.helpful++;
    return fb;
  },
  deleteFeedback: async (id) => {
    mockDB.feedbacks = mockDB.feedbacks.filter(f => f._id !== id);
  },
  getStats: async () => {
    const all = mockDB.feedbacks;
    const avg = all.length ? (all.reduce((s, f) => s + f.ratings.overall, 0) / all.length).toFixed(1) : 0;
    const depts = [...new Set(mockDB.courses.map(c => c.department))];
    const recent = all.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5).map(f => ({ ...f, courseId: mockDB.courses.find(c => c._id === f.courseId) }));
    return { totalCourses: mockDB.courses.length, totalFeedback: all.length, departments: depts.length, overallAvg: avg, recentFeedback: recent };
  }
};

// ─── Components ───────────────────────────────────────────────────────────────

const StarRating = ({ value, onChange, size = 24, readonly = false }) => {
  const [hovered, setHovered] = useState(0);
  return (
    <div style={{ display: "flex", gap: 2 }}>
      {[1, 2, 3, 4, 5].map(i => (
        <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill={(hovered || value) >= i ? "#F59E0B" : "none"}
          stroke={(hovered || value) >= i ? "#F59E0B" : "#4B5563"} strokeWidth={1.5}
          style={{ cursor: readonly ? "default" : "pointer", transition: "all 0.15s" }}
          onMouseEnter={() => !readonly && setHovered(i)}
          onMouseLeave={() => !readonly && setHovered(0)}
          onClick={() => !readonly && onChange && onChange(i)}>
          <polygon points="12,2 15.09,8.26 22,9.27 17,14.14 18.18,21.02 12,17.77 5.82,21.02 7,14.14 2,9.27 8.91,8.26" />
        </svg>
      ))}
    </div>
  );
};

const RatingBar = ({ label, value, color }) => (
  <div style={{ marginBottom: 10 }}>
    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 13, color: "#94A3B8" }}>
      <span>{label}</span>
      <span style={{ color: "#F8FAFC", fontWeight: 600 }}>{value}/5</span>
    </div>
    <div style={{ height: 6, background: "#1E293B", borderRadius: 99, overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${(value / 5) * 100}%`, background: color, borderRadius: 99, transition: "width 0.8s cubic-bezier(0.34, 1.56, 0.64, 1)" }} />
    </div>
  </div>
);

const Tag = ({ label }) => (
  <span style={{ display: "inline-flex", alignItems: "center", padding: "3px 10px", borderRadius: 99, fontSize: 11, fontWeight: 600, background: "rgba(99,102,241,0.15)", color: "#818CF8", border: "1px solid rgba(99,102,241,0.25)", letterSpacing: "0.05em", textTransform: "uppercase" }}>{label}</span>
);

const Modal = ({ open, onClose, title, children }) => {
  if (!open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(2,6,23,0.85)", backdropFilter: "blur(8px)", zIndex: 100, display: "flex", alignItems: "center", justifyContent: "center", padding: 20 }} onClick={onClose}>
      <div style={{ background: "#0F172A", border: "1px solid #1E293B", borderRadius: 20, padding: 32, maxWidth: 580, width: "100%", maxHeight: "90vh", overflowY: "auto", boxShadow: "0 25px 60px rgba(0,0,0,0.6)" }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: "#F8FAFC", fontFamily: "'Sora', sans-serif" }}>{title}</h2>
          <button onClick={onClose} style={{ background: "#1E293B", border: "none", color: "#94A3B8", width: 36, height: 36, borderRadius: 8, cursor: "pointer", fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
};

// ─── Pages ────────────────────────────────────────────────────────────────────

const Dashboard = ({ onNavigate }) => {
  const [stats, setStats] = useState(null);
  useEffect(() => { api.getStats().then(setStats); }, []);

  if (!stats) return <div style={{ display: "flex", justifyContent: "center", padding: 80, color: "#6366F1" }}>Loading...</div>;

  const statCards = [
    { label: "Total Courses", value: stats.totalCourses, icon: "📚", color: "#6366F1", bg: "rgba(99,102,241,0.1)" },
    { label: "Total Reviews", value: stats.totalFeedback, icon: "💬", color: "#10B981", bg: "rgba(16,185,129,0.1)" },
    { label: "Departments", value: stats.departments, icon: "🏫", color: "#F59E0B", bg: "rgba(245,158,11,0.1)" },
    { label: "Avg Rating", value: `${stats.overallAvg}★`, icon: "⭐", color: "#EC4899", bg: "rgba(236,72,153,0.1)" },
  ];

  return (
    <div>
      <div style={{ marginBottom: 40 }}>
        <h1 style={{ fontSize: 36, fontWeight: 800, margin: "0 0 8px", fontFamily: "'Sora', sans-serif", background: "linear-gradient(135deg, #818CF8, #C084FC)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Dashboard</h1>
        <p style={{ color: "#64748B", margin: 0, fontSize: 16 }}>Overview of student feedback across all courses</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 40 }}>
        {statCards.map(s => (
          <div key={s.label} style={{ background: "#0F172A", border: "1px solid #1E293B", borderRadius: 16, padding: "24px 20px", display: "flex", alignItems: "center", gap: 16, transition: "transform 0.2s", cursor: "default" }}
            onMouseEnter={e => e.currentTarget.style.transform = "translateY(-2px)"}
            onMouseLeave={e => e.currentTarget.style.transform = "none"}>
            <div style={{ width: 52, height: 52, borderRadius: 14, background: s.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, flexShrink: 0 }}>{s.icon}</div>
            <div>
              <div style={{ fontSize: 28, fontWeight: 800, color: s.color, fontFamily: "'Sora', sans-serif", lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: 13, color: "#64748B", marginTop: 4 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: "#F8FAFC", fontFamily: "'Sora', sans-serif" }}>Recent Reviews</h2>
          <button onClick={() => onNavigate("courses")} style={{ background: "none", border: "1px solid #6366F1", color: "#818CF8", padding: "8px 16px", borderRadius: 10, cursor: "pointer", fontSize: 13, fontWeight: 600 }}>View All Courses →</button>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {stats.recentFeedback.map(f => (
            <div key={f._id} style={{ background: "#0F172A", border: "1px solid #1E293B", borderRadius: 14, padding: "16px 20px", display: "flex", alignItems: "flex-start", gap: 14 }}>
              <div style={{ width: 42, height: 42, borderRadius: 12, background: "linear-gradient(135deg, #6366F1, #8B5CF6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>
                {f.isAnonymous ? "🎭" : "👤"}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 8, flexWrap: "wrap" }}>
                  <span style={{ fontWeight: 600, color: "#E2E8F0", fontSize: 14 }}>{f.studentName}</span>
                  <span style={{ fontSize: 12, color: "#475569" }}>{new Date(f.createdAt).toLocaleDateString()}</span>
                </div>
                {f.courseId && <div style={{ fontSize: 12, color: "#6366F1", marginTop: 2 }}>{f.courseId.code} · {f.courseId.name}</div>}
                <p style={{ margin: "6px 0 0", fontSize: 13, color: "#94A3B8", lineHeight: 1.5 }}>{f.comment}</p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: 0 }}>
                {"★".repeat(f.ratings.overall)}<span style={{ color: "#F59E0B", fontSize: 14, fontWeight: 700 }}>{f.ratings.overall}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const Courses = ({ onSelectCourse }) => {
  const [courses, setCourses] = useState([]);
  const [search, setSearch] = useState("");
  const [dept, setDept] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", code: "", instructor: "", department: "", semester: "Fall 2024", description: "" });
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    const data = await api.getCourses({ search, department: dept });
    setCourses(data);
    setLoading(false);
  }, [search, dept]);

  useEffect(() => { load(); }, [load]);

  const handleAdd = async () => {
    if (!form.name || !form.code || !form.instructor || !form.department) return;
    await api.addCourse(form);
    setShowAdd(false);
    setForm({ name: "", code: "", instructor: "", department: "", semester: "Fall 2024", description: "" });
    load();
  };

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    await api.deleteCourse(id);
    load();
  };

  const depts = [...new Set(mockDB.courses.map(c => c.department))];
  const ratingColor = (v) => v >= 4.5 ? "#10B981" : v >= 3.5 ? "#F59E0B" : "#EF4444";

  const inputStyle = { width: "100%", background: "#1E293B", border: "1px solid #334155", borderRadius: 10, padding: "10px 14px", color: "#F8FAFC", fontSize: 14, outline: "none", boxSizing: "border-box" };

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 32, flexWrap: "wrap", gap: 16 }}>
        <div>
          <h1 style={{ fontSize: 36, fontWeight: 800, margin: "0 0 8px", fontFamily: "'Sora', sans-serif", background: "linear-gradient(135deg, #34D399, #059669)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Courses</h1>
          <p style={{ color: "#64748B", margin: 0 }}>{courses.length} courses found</p>
        </div>
        <button onClick={() => setShowAdd(true)} style={{ background: "linear-gradient(135deg, #6366F1, #8B5CF6)", border: "none", color: "#fff", padding: "12px 22px", borderRadius: 12, cursor: "pointer", fontWeight: 700, fontSize: 14, display: "flex", alignItems: "center", gap: 8 }}>
          + Add Course
        </button>
      </div>

      <div style={{ display: "flex", gap: 12, marginBottom: 24, flexWrap: "wrap" }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search courses, instructors..." style={{ ...inputStyle, flex: "1 1 240px", maxWidth: 360 }} />
        <select value={dept} onChange={e => setDept(e.target.value)} style={{ ...inputStyle, flex: "0 1 200px" }}>
          <option value="">All Departments</option>
          {depts.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>

      {loading ? <div style={{ textAlign: "center", padding: 60, color: "#6366F1" }}>Loading...</div> :
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: 16 }}>
          {courses.map(c => (
            <div key={c._id} onClick={() => onSelectCourse(c._id)} style={{ background: "#0F172A", border: "1px solid #1E293B", borderRadius: 18, padding: 24, cursor: "pointer", transition: "all 0.2s", position: "relative" }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "#6366F1"; e.currentTarget.style.transform = "translateY(-3px)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "#1E293B"; e.currentTarget.style.transform = "none"; }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 12 }}>
                <div style={{ background: "rgba(99,102,241,0.15)", color: "#818CF8", padding: "4px 10px", borderRadius: 8, fontSize: 12, fontWeight: 700, letterSpacing: "0.08em" }}>{c.code}</div>
                <button onClick={e => handleDelete(c._id, e)} style={{ background: "rgba(239,68,68,0.1)", border: "none", color: "#EF4444", width: 28, height: 28, borderRadius: 7, cursor: "pointer", fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
              </div>
              <h3 style={{ margin: "0 0 6px", fontSize: 17, fontWeight: 700, color: "#F1F5F9", fontFamily: "'Sora', sans-serif", lineHeight: 1.3 }}>{c.name}</h3>
              <p style={{ margin: "0 0 12px", fontSize: 13, color: "#64748B" }}>👤 {c.instructor} · {c.department}</p>
              {c.description && <p style={{ margin: "0 0 16px", fontSize: 13, color: "#475569", lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{c.description}</p>}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 13, color: "#475569" }}>💬 {c.feedbackCount} reviews</span>
                {c.avgRatings ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                    <span style={{ color: "#F59E0B", fontSize: 16 }}>★</span>
                    <span style={{ fontSize: 18, fontWeight: 800, color: ratingColor(parseFloat(c.avgRatings.overall)), fontFamily: "'Sora', sans-serif" }}>{c.avgRatings.overall}</span>
                    <span style={{ fontSize: 12, color: "#475569" }}>/5</span>
                  </div>
                ) : <span style={{ fontSize: 12, color: "#475569" }}>No reviews yet</span>}
              </div>
            </div>
          ))}
        </div>}

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add New Course">
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {[["Course Name", "name"], ["Course Code", "code"], ["Instructor", "instructor"]].map(([label, key]) => (
            <div key={key}>
              <label style={{ display: "block", fontSize: 13, color: "#64748B", marginBottom: 6 }}>{label}</label>
              <input style={inputStyle} value={form[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))} placeholder={label} />
            </div>
          ))}
          <div>
            <label style={{ display: "block", fontSize: 13, color: "#64748B", marginBottom: 6 }}>Department</label>
            <input style={inputStyle} value={form.department} onChange={e => setForm(f => ({ ...f, department: e.target.value }))} placeholder="e.g. Computer Science" />
          </div>
          <div>
            <label style={{ display: "block", fontSize: 13, color: "#64748B", marginBottom: 6 }}>Semester</label>
            <select style={inputStyle} value={form.semester} onChange={e => setForm(f => ({ ...f, semester: e.target.value }))}>
              {["Fall 2024", "Spring 2024", "Fall 2023", "Spring 2025"].map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: "block", fontSize: 13, color: "#64748B", marginBottom: 6 }}>Description</label>
            <textarea style={{ ...inputStyle, resize: "vertical", minHeight: 80 }} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Brief course description..." />
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            <button onClick={() => setShowAdd(false)} style={{ flex: 1, padding: "11px", background: "#1E293B", border: "1px solid #334155", color: "#94A3B8", borderRadius: 10, cursor: "pointer", fontWeight: 600 }}>Cancel</button>
            <button onClick={handleAdd} style={{ flex: 1, padding: "11px", background: "linear-gradient(135deg, #6366F1, #8B5CF6)", border: "none", color: "#fff", borderRadius: 10, cursor: "pointer", fontWeight: 700 }}>Add Course</button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

const CourseDetail = ({ courseId, onBack }) => {
  const [course, setCourse] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ studentName: "", isAnonymous: true, ratings: { teaching: 0, content: 0, difficulty: 0, resources: 0, overall: 0 }, comment: "", tags: [] });
  const [submitting, setSubmitting] = useState(false);
  const [helpedIds, setHelpedIds] = useState([]);

  const load = useCallback(async () => {
    const data = await api.getCourse(courseId);
    setCourse(data);
  }, [courseId]);

  useEffect(() => { load(); }, [load]);

  const ratingFields = [
    { key: "teaching", label: "Teaching Quality", color: "#6366F1" },
    { key: "content", label: "Course Content", color: "#10B981" },
    { key: "difficulty", label: "Difficulty Level", color: "#F59E0B" },
    { key: "resources", label: "Resources", color: "#EC4899" },
    { key: "overall", label: "Overall Experience", color: "#8B5CF6" },
  ];

  const allTags = ["engaging", "challenging", "well-explained", "practical", "theoretical", "fast-paced", "rewarding", "interactive"];

  const handleSubmit = async () => {
    const { ratings } = form;
    if (!Object.values(ratings).every(v => v > 0)) return;
    setSubmitting(true);
    await api.addFeedback({ ...form, courseId, studentName: form.isAnonymous ? "Anonymous" : form.studentName });
    setForm({ studentName: "", isAnonymous: true, ratings: { teaching: 0, content: 0, difficulty: 0, resources: 0, overall: 0 }, comment: "", tags: [] });
    setShowForm(false);
    setSubmitting(false);
    load();
  };

  const handleHelpful = async (id) => {
    if (helpedIds.includes(id)) return;
    await api.markHelpful(id);
    setHelpedIds(h => [...h, id]);
    load();
  };

  if (!course) return <div style={{ textAlign: "center", padding: 60, color: "#6366F1" }}>Loading...</div>;

  const inputStyle = { width: "100%", background: "#1E293B", border: "1px solid #334155", borderRadius: 10, padding: "10px 14px", color: "#F8FAFC", fontSize: 14, outline: "none", boxSizing: "border-box" };

  return (
    <div>
      <button onClick={onBack} style={{ background: "none", border: "none", color: "#6366F1", cursor: "pointer", fontSize: 14, fontWeight: 600, padding: "0 0 20px", display: "flex", alignItems: "center", gap: 6 }}>← Back to Courses</button>

      <div style={{ background: "#0F172A", border: "1px solid #1E293B", borderRadius: 20, padding: 32, marginBottom: 24 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
              <span style={{ background: "rgba(99,102,241,0.15)", color: "#818CF8", padding: "4px 12px", borderRadius: 8, fontSize: 13, fontWeight: 700 }}>{course.code}</span>
              <span style={{ fontSize: 13, color: "#475569" }}>{course.semester}</span>
            </div>
            <h1 style={{ margin: "0 0 8px", fontSize: 28, fontWeight: 800, color: "#F8FAFC", fontFamily: "'Sora', sans-serif" }}>{course.name}</h1>
            <p style={{ margin: "0 0 12px", color: "#64748B", fontSize: 15 }}>👤 {course.instructor} · {course.department}</p>
            {course.description && <p style={{ margin: 0, color: "#94A3B8", fontSize: 14, lineHeight: 1.6, maxWidth: 520 }}>{course.description}</p>}
          </div>
          {course.avgRatings && (
            <div style={{ textAlign: "center", background: "#1E293B", borderRadius: 16, padding: "20px 28px" }}>
              <div style={{ fontSize: 48, fontWeight: 900, color: "#F59E0B", fontFamily: "'Sora', sans-serif", lineHeight: 1 }}>{course.avgRatings.overall}</div>
              <div style={{ color: "#F59E0B", fontSize: 18, margin: "4px 0" }}>{"★".repeat(Math.round(course.avgRatings.overall))}</div>
              <div style={{ fontSize: 13, color: "#64748B" }}>{course.feedbackCount} reviews</div>
            </div>
          )}
        </div>

        {course.avgRatings && (
          <div style={{ marginTop: 24, paddingTop: 24, borderTop: "1px solid #1E293B" }}>
            {ratingFields.map(f => <RatingBar key={f.key} label={f.label} value={course.avgRatings[f.key]} color={f.color} />)}
          </div>
        )}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: "#F8FAFC", fontFamily: "'Sora', sans-serif" }}>Reviews ({course.feedbacks?.length || 0})</h2>
        <button onClick={() => setShowForm(true)} style={{ background: "linear-gradient(135deg, #10B981, #059669)", border: "none", color: "#fff", padding: "10px 20px", borderRadius: 12, cursor: "pointer", fontWeight: 700, fontSize: 14 }}>+ Write Review</button>
      </div>

      {course.feedbacks?.length === 0 && (
        <div style={{ textAlign: "center", padding: 60, background: "#0F172A", border: "1px solid #1E293B", borderRadius: 18, color: "#475569" }}>
          <div style={{ fontSize: 40, marginBottom: 12 }}>📝</div>
          <p style={{ margin: 0 }}>No reviews yet. Be the first to review this course!</p>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
        {course.feedbacks?.map(fb => (
          <div key={fb._id} style={{ background: "#0F172A", border: "1px solid #1E293B", borderRadius: 16, padding: 22 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 14, gap: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div style={{ width: 40, height: 40, borderRadius: 11, background: fb.isAnonymous ? "linear-gradient(135deg, #475569, #334155)" : "linear-gradient(135deg, #6366F1, #8B5CF6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>
                  {fb.isAnonymous ? "🎭" : "👤"}
                </div>
                <div>
                  <div style={{ fontWeight: 600, color: "#E2E8F0", fontSize: 14 }}>{fb.studentName}</div>
                  <div style={{ fontSize: 12, color: "#475569" }}>{new Date(fb.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" })}</div>
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <StarRating value={fb.ratings.overall} readonly size={16} />
                <span style={{ fontSize: 15, fontWeight: 700, color: "#F59E0B" }}>{fb.ratings.overall}</span>
              </div>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: 8, marginBottom: 14, padding: "12px 14px", background: "#1E293B", borderRadius: 10 }}>
              {ratingFields.slice(0, 4).map(f => (
                <div key={f.key} style={{ display: "flex", justifyContent: "space-between", fontSize: 12 }}>
                  <span style={{ color: "#64748B" }}>{f.label}</span>
                  <span style={{ color: f.color, fontWeight: 700 }}>{fb.ratings[f.key]}/5</span>
                </div>
              ))}
            </div>

            {fb.comment && <p style={{ margin: "0 0 14px", fontSize: 14, color: "#94A3B8", lineHeight: 1.6 }}>{fb.comment}</p>}

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {fb.tags?.map(t => <Tag key={t} label={t} />)}
              </div>
              <button onClick={() => handleHelpful(fb._id)} disabled={helpedIds.includes(fb._id)} style={{ display: "flex", alignItems: "center", gap: 6, background: helpedIds.includes(fb._id) ? "rgba(16,185,129,0.15)" : "#1E293B", border: `1px solid ${helpedIds.includes(fb._id) ? "#10B981" : "#334155"}`, color: helpedIds.includes(fb._id) ? "#10B981" : "#64748B", padding: "6px 14px", borderRadius: 8, cursor: helpedIds.includes(fb._id) ? "default" : "pointer", fontSize: 13, fontWeight: 600 }}>
                👍 {fb.helpful} Helpful
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Write a Review">
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div>
            <label style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer", fontSize: 14, color: "#94A3B8" }}>
              <div style={{ width: 20, height: 20, borderRadius: 5, background: form.isAnonymous ? "#6366F1" : "#1E293B", border: `2px solid ${form.isAnonymous ? "#6366F1" : "#334155"}`, display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.2s" }} onClick={() => setForm(f => ({ ...f, isAnonymous: !f.isAnonymous }))}>
                {form.isAnonymous && <span style={{ color: "#fff", fontSize: 12 }}>✓</span>}
              </div>
              Submit anonymously
            </label>
          </div>

          {!form.isAnonymous && (
            <div>
              <label style={{ display: "block", fontSize: 13, color: "#64748B", marginBottom: 6 }}>Your Name</label>
              <input style={inputStyle} value={form.studentName} onChange={e => setForm(f => ({ ...f, studentName: e.target.value }))} placeholder="Your name" />
            </div>
          )}

          <div>
            <label style={{ display: "block", fontSize: 14, color: "#94A3B8", marginBottom: 12, fontWeight: 600 }}>Rate Each Category</label>
            {ratingFields.map(f => (
              <div key={f.key} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <span style={{ fontSize: 13, color: "#64748B", width: 160 }}>{f.label}</span>
                <StarRating value={form.ratings[f.key]} onChange={v => setForm(prev => ({ ...prev, ratings: { ...prev.ratings, [f.key]: v } }))} />
              </div>
            ))}
          </div>

          <div>
            <label style={{ display: "block", fontSize: 13, color: "#64748B", marginBottom: 6 }}>Comment</label>
            <textarea style={{ ...inputStyle, resize: "vertical", minHeight: 90 }} value={form.comment} onChange={e => setForm(f => ({ ...f, comment: e.target.value }))} placeholder="Share your experience with this course..." maxLength={1000} />
          </div>

          <div>
            <label style={{ display: "block", fontSize: 13, color: "#64748B", marginBottom: 8 }}>Tags</label>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {allTags.map(t => (
                <button key={t} onClick={() => setForm(f => ({ ...f, tags: f.tags.includes(t) ? f.tags.filter(x => x !== t) : [...f.tags, t] }))} style={{ padding: "5px 12px", borderRadius: 99, fontSize: 12, fontWeight: 600, cursor: "pointer", transition: "all 0.15s", background: form.tags.includes(t) ? "rgba(99,102,241,0.25)" : "#1E293B", border: `1px solid ${form.tags.includes(t) ? "#6366F1" : "#334155"}`, color: form.tags.includes(t) ? "#818CF8" : "#64748B" }}>
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => setShowForm(false)} style={{ flex: 1, padding: 11, background: "#1E293B", border: "1px solid #334155", color: "#94A3B8", borderRadius: 10, cursor: "pointer", fontWeight: 600 }}>Cancel</button>
            <button onClick={handleSubmit} disabled={submitting || !Object.values(form.ratings).every(v => v > 0)} style={{ flex: 1, padding: 11, background: "linear-gradient(135deg, #10B981, #059669)", border: "none", color: "#fff", borderRadius: 10, cursor: "pointer", fontWeight: 700, opacity: Object.values(form.ratings).every(v => v > 0) ? 1 : 0.5 }}>
              {submitting ? "Submitting..." : "Submit Review"}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [page, setPage] = useState("dashboard");
  const [selectedCourse, setSelectedCourse] = useState(null);

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: "⊞" },
    { id: "courses", label: "Courses", icon: "📚" },
  ];

  const handleSelectCourse = (id) => {
    setSelectedCourse(id);
    setPage("course-detail");
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@400;600;700;800;900&family=DM+Sans:wght@400;500;600&display=swap');
        * { box-sizing: border-box; }
        body { margin: 0; background: #020617; font-family: 'DM Sans', sans-serif; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: #0F172A; }
        ::-webkit-scrollbar-thumb { background: #334155; border-radius: 3px; }
        select option { background: #1E293B; color: #F8FAFC; }
      `}</style>

      <div style={{ display: "flex", minHeight: "100vh", background: "#020617" }}>
        {/* Sidebar */}
        <div style={{ width: 240, background: "#0A0F1E", borderRight: "1px solid #1E293B", display: "flex", flexDirection: "column", padding: "28px 0", position: "sticky", top: 0, height: "100vh" }}>
          <div style={{ padding: "0 20px 32px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, #6366F1, #8B5CF6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>🎓</div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 800, color: "#F8FAFC", fontFamily: "'Sora', sans-serif" }}>EduPulse</div>
                <div style={{ fontSize: 11, color: "#475569", marginTop: -2 }}>Feedback System</div>
              </div>
            </div>
          </div>

          <div style={{ padding: "0 12px", flex: 1 }}>
            {navItems.map(item => (
              <button key={item.id} onClick={() => setPage(item.id)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "11px 14px", borderRadius: 12, border: "none", cursor: "pointer", marginBottom: 4, background: page === item.id ? "rgba(99,102,241,0.15)" : "none", color: page === item.id ? "#818CF8" : "#64748B", fontSize: 14, fontWeight: page === item.id ? 600 : 500, transition: "all 0.15s", textAlign: "left" }}>
                <span style={{ fontSize: 17 }}>{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>

          <div style={{ padding: "20px 16px 0", borderTop: "1px solid #1E293B", margin: "0 12px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: "linear-gradient(135deg, #1E293B, #334155)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>👤</div>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#E2E8F0" }}>Admin User</div>
                <div style={{ fontSize: 11, color: "#475569" }}>admin@university.edu</div>
              </div>
            </div>
          </div>
        </div>

        {/* Main */}
        <div style={{ flex: 1, padding: "40px 48px", maxWidth: "calc(100vw - 240px)", overflowY: "auto" }}>
          <div style={{ maxWidth: 1000, margin: "0 auto" }}>
            {/* Tech stack badge */}
            <div style={{ display: "flex", gap: 8, marginBottom: 28, flexWrap: "wrap" }}>
              {[{ label: "React.js", color: "#61DAFB" }, { label: "Express.js", color: "#68D391" }, { label: "MongoDB", color: "#4DB33D" }, { label: "Node.js", color: "#F6AD55" }].map(b => (
                <span key={b.label} style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px", borderRadius: 99, fontSize: 11, fontWeight: 700, background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: b.color, letterSpacing: "0.05em" }}>
                  ● {b.label}
                </span>
              ))}
            </div>

            {page === "dashboard" && <Dashboard onNavigate={setPage} />}
            {page === "courses" && <Courses onSelectCourse={handleSelectCourse} />}
            {page === "course-detail" && selectedCourse && <CourseDetail courseId={selectedCourse} onBack={() => setPage("courses")} />}
          </div>
        </div>
      </div>
    </>
  );
}
