// Configuración de Supabase: completa estos valores después de crear tu proyecto.
const SUPABASE_URL = "https://vaeqivjhryayijzscnfn.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_m5wfFcAaeXhAOOtC0oCd2w_cvUlb06F";

const onLoginPage = document.getElementById("login-form");
const message = document.getElementById("login-message");
const configured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

if (onLoginPage) {
  onLoginPage.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!configured) {
      message.textContent = "El diseño está listo. Falta conectar Supabase para activar los inicios de sesión seguros.";
      message.className = "form-message warning";
      return;
    }
    try {
      const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
      const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      const email = document.getElementById("email").value.trim();
      const password = document.getElementById("password").value;
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      location.href = "panel.html";
    } catch (error) {
      message.textContent = "No fue posible iniciar sesión. Verifica tus datos o solicita ayuda al docente.";
      message.className = "form-message warning";
    }
  });
}

const welcome = document.getElementById("student-welcome");
if (welcome) {
  if (!configured) {
    welcome.textContent = "La conexión de acceso aún no está configurada. Esta pantalla es una vista inicial.";
  } else {
    import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm").then(({ createClient }) => {
      const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
      supabase.auth.getUser().then(({ data, error }) => {
        if (error || !data.user) location.href = "login.html";
        else welcome.textContent = `Sesión iniciada: ${data.user.email}.`;
      });
    });
  }
}
const logout = document.getElementById("logout");
if (logout && configured) {
  logout.addEventListener("click", async () => {
    const { createClient } = await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm");
    const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    await supabase.auth.signOut();
    location.href = "login.html";
  });
}
