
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
      message.textContent = error.message ||
        "No fue posible iniciar sesión.";
    }
  });
}

// PANEL DEL USUARIO
const welcome = document.getElementById("student-welcome");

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

    } catch {
      welcome.textContent = "No fue posible cargar tu perfil.";
    }
  }

  loadPanel();
}

// CERRAR SESIÓN
const logout = document.getElementById("logout");

if (logout) {
  logout.addEventListener("click", async () => {
    await supabase.auth.signOut();
    window.location.href = "login.html";
  });
}
