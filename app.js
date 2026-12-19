
const SUPABASE_URL = "https://vaeqivjhryayijzscnfn.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_m5wfFcAaeXhAOOtC0oCd2w_cvUlb06F";

const { createClient } = await import(
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm"
);

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function getProfile(userId) {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, grade, role, enabled")
    .eq("id", userId)
    .single();

  if (error) throw error;
  return data;
}

// INICIO DE SESIÓN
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
    }
  });
}

// PANEL DEL USUARIO
const welcome = document.getElementById("student-welcome");

if (welcome) {
  async function loadPanel() {
    const teacherSection = document.getElementById("teacher-section");
    const studentSection = document.getElementById("student-section");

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

      // Mostrar únicamente la sección correspondiente al rol
      if (profile.role === "teacher") {
        if (teacherSection) teacherSection.hidden = false;
        if (studentSection) studentSection.hidden = true;
      } else {
        if (teacherSection) teacherSection.hidden = true;
        if (studentSection) studentSection.hidden = false;
      }

    } catch (error) {
      welcome.textContent = "No fue posible cargar tu perfil.";
      console.error(error);
    }
  }

  loadPanel();
}

// REGISTRO DE ESTUDIANTES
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
      // Comprobar nuevamente que quien registra sea docente
      const { data: userData, error: userError } =
        await supabase.auth.getUser();

      if (userError || !userData.user) {
        throw new Error("La sesión ha expirado. Inicia sesión nuevamente.");
      }

      const profile = await getProfile(userData.user.id);

      if (!profile.enabled || profile.role !== "teacher") {
        throw new Error("No tienes autorización para registrar estudiantes.");
      }

      // Llamar a la función segura de Supabase
      const { data, error } = await supabase.functions.invoke(
        "crear-estudiante",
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

    } catch (error) {
      message.textContent =
        "No se pudo registrar: " + error.message;
      console.error(error);

    } finally {
      button.disabled = false;
    }
  });
}

// CERRAR SESIÓN
const logout = document.getElementById("logout");

if (logout) {
  logout.addEventListener("click", async () => {
    await supabase.auth.signOut();
    window.location.href = "login.html";
  });
}
