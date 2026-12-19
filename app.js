
const SUPABASE_URL = "https://vaeqivjhryayijzscnfn.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_m5wfFcAaeXhAOOtC0oCd2w_cvUlb06F";

const { createClient } = await import(
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm"
);

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ==========================================
// CONSULTAR PERFIL
// ==========================================

async function getProfile(userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, grade, role, enabled")
    .eq("id", userId)
    .single();

  if (error) throw error;
  return data;
}

// ==========================================
// INICIO DE SESIÓN
// ==========================================

const loginForm = document.getElementById("login-form");

if (loginForm) {
  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const message = document.getElementById("login-message");
    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    message.textContent = "Verificando acceso...";

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password
      });

      if (error) throw error;

      const profile = await getProfile(data.user.id);

      if (!profile.enabled) {
        await supabase.auth.signOut();
        throw new Error("Tu cuenta está deshabilitada.");
      }

      if (!["teacher", "student"].includes(profile.role)) {
        await supabase.auth.signOut();
        throw new Error("Tu perfil no tiene un rol autorizado.");
      }

      window.location.href = "panel.html";

    } catch (error) {
      message.textContent =
        error.message || "No fue posible iniciar sesión.";

      console.error("Error de inicio de sesión:", error);
    }
  });
}

// ==========================================
// ELEMENTOS DEL PANEL
// ==========================================

const welcome = document.getElementById("student-welcome");
const teacherSection = document.getElementById("teacher-section");
const studentSection = document.getElementById("student-section");

let students = [];

// ==========================================
// PANEL DEL USUARIO
// ==========================================

if (welcome) {

  async function loadPanel() {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      window.location.href = "login.html";
      return;
    }

    try {
      const profile = await getProfile(data.user.id);

      if (!profile.enabled) {
        await supabase.auth.signOut();
        window.location.href = "login.html";
        return;
      }

      welcome.textContent =
        `Bienvenido/a ${profile.full_name} | ` +
        `${profile.role === "teacher" ? "Docente" : "Estudiante"} ` +
        `${profile.grade ? "- Grado " + profile.grade : ""}`;

      if (profile.role === "teacher") {
        if (teacherSection) teacherSection.hidden = false;
        if (studentSection) studentSection.hidden = true;

        await loadStudents();

      } else {
        if (teacherSection) teacherSection.hidden = true;
        if (studentSection) studentSection.hidden = false;
      }

    } catch (error) {
      welcome.textContent = "No fue posible cargar tu perfil.";
      console.error("Error cargando el panel:", error);
    }
  }

  loadPanel();
}

// ==========================================
// REGISTRO DE ESTUDIANTES
// ==========================================

const createStudentForm = document.getElementById("create-student-form");

if (createStudentForm) {
  createStudentForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const message = document.getElementById("create-student-message");
    const button = createStudentForm.querySelector('button[type="submit"]');

    const full_name = document.getElementById("student-name").value.trim();
    const email = document.getElementById("student-email").value.trim();
    const password = document.getElementById("student-password").value;
    const grade = document.getElementById("student-grade").value;

    if (!full_name || !email || !password || !grade) {
      message.textContent = "Completa todos los campos.";
      return;
    }

    if (password.length < 8) {
      message.textContent = "La contraseña debe tener mínimo 8 caracteres.";
      return;
    }

    message.textContent = "Registrando estudiante...";
    button.disabled = true;

    try {
      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        throw new Error("La sesión ha expirado. Inicia sesión nuevamente.");
      }

      const profile = await getProfile(userData.user.id);

      if (!profile.enabled || profile.role !== "teacher") {
        throw new Error("No tienes autorización para registrar estudiantes.");
      }

      const { data, error } = await supabase.functions.invoke(
        "rapid-api",
        {
          body: {
            full_name,
            email,
            password,
            grade
          }
        }
      );

      if (error) {
        let details = error.message;

        try {
          const response = await error.context.json();
          details = response.error || response.message || details;
        } catch {}

        throw new Error(details);
      }

      if (data?.error) {
        throw new Error(data.error);
      }

      message.textContent =
        data?.message || "Estudiante registrado correctamente.";

      createStudentForm.reset();

      await loadStudents();

    } catch (error) {
      message.textContent = "No se pudo registrar: " + error.message;
      console.error("Error registrando estudiante:", error);

    } finally {
      button.disabled = false;
    }
  });
}

// ==========================================
// CONSULTAR ESTUDIANTES
// ==========================================

async function loadStudents() {
  const tableBody = document.getElementById("students-table-body");
  const listMessage = document.getElementById("students-list-message");

  if (!tableBody) return;

  tableBody.innerHTML = `
    <tr>
      <td colspan="4" style="padding:15px">
        Consultando estudiantes...
      </td>
    </tr>
  `;

  if (listMessage) {
    listMessage.textContent = "";
  }

  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, grade, enabled")
      .eq("role", "student")
      .order("full_name", { ascending: true });

    if (error) throw error;

    students = data || [];

    renderStudents();

    if (listMessage) {
      listMessage.textContent = students.length
        ? "Listado actualizado correctamente."
        : "Todavía no hay estudiantes registrados.";
    }

  } catch (error) {
    students = [];

    tableBody.innerHTML = `
      <tr>
        <td colspan="4" style="padding:15px">
          Error al consultar estudiantes.
        </td>
      </tr>
    `;

    if (listMessage) {
      listMessage.textContent =
        "Detalle del error: " + error.message;
    }

    console.error("Error cargando estudiantes:", error);
  }
}

// ==========================================
// MOSTRAR Y FILTRAR ESTUDIANTES
// ==========================================

function renderStudents() {
  const tableBody = document.getElementById("students-table-body");
  const totalElement = document.getElementById("total-students");
  const activeElement = document.getElementById("active-students");

  const searchInput = document.getElementById("student-search");
  const gradeFilter = document.getElementById("student-filter-grade");

  if (!tableBody) return;

  const search = searchInput?.value.trim().toLowerCase() || "";
  const grade = gradeFilter?.value || "";

  if (totalElement) {
    totalElement.textContent = students.length;
  }

  if (activeElement) {
    activeElement.textContent =
      students.filter(student => student.enabled === true).length;
  }

  const filteredStudents = students.filter(student => {
    const matchesName = (student.full_name || "")
      .toLowerCase()
      .includes(search);

    const matchesGrade =
      !grade || String(student.grade) === String(grade);

    return matchesName && matchesGrade;
  });

  tableBody.replaceChildren();

  if (filteredStudents.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");

    cell.colSpan = 4;
    cell.style.padding = "15px";
    cell.textContent = students.length
      ? "No se encontraron estudiantes con esos filtros."
      : "Todavía no hay estudiantes registrados.";

    row.appendChild(cell);
    tableBody.appendChild(row);
    return;
  }

  filteredStudents.forEach((student, index) => {
    const row = document.createElement("tr");

    const numberCell = document.createElement("td");
    numberCell.textContent = index + 1;

    const nameCell = document.createElement("td");
    nameCell.textContent = student.full_name || "Sin nombre";

    const gradeCell = document.createElement("td");
    gradeCell.textContent =
      student.grade === "Primaria"
        ? "Primaria"
        : `Grado ${student.grade}°`;

    const statusCell = document.createElement("td");
    statusCell.textContent =
      student.enabled ? "Habilitado" : "Deshabilitado";

    row.append(numberCell, nameCell, gradeCell, statusCell);
    tableBody.appendChild(row);
  });
}

// ==========================================
// BUSCADOR
// ==========================================

const studentSearch = document.getElementById("student-search");

if (studentSearch) {
  studentSearch.addEventListener("input", renderStudents);
}

// ==========================================
// FILTRO POR GRADO
// ==========================================

const studentFilter = document.getElementById("student-filter-grade");

if (studentFilter) {
  studentFilter.addEventListener("change", renderStudents);
}

// ==========================================
// ACTUALIZAR LISTADO
// ==========================================

const refreshStudents = document.getElementById("refresh-students");

if (refreshStudents) {
  refreshStudents.addEventListener("click", loadStudents);
}

// ==========================================
// CERRAR SESIÓN
// ==========================================

const logout = document.getElementById("logout");

if (logout) {
  logout.addEventListener("click", async () => {
    await supabase.auth.signOut();
    window.location.href = "login.html";
  });
}
