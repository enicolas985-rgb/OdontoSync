const API = "http://127.0.0.1:8000/api";

// Función que usarán todas las pantallas para llamar al backend
export async function pedir(ruta, opciones = {}) {
  const token = localStorage.getItem("token");

  const respuesta = await fetch(API + ruta, {
    ...opciones,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const datos = await respuesta.json().catch(() => ({}));

  if (respuesta.status === 401) {
    localStorage.removeItem("token");
    window.location.href = "/login";
    throw new Error("Debes iniciar sesión para continuar.");
  }

  if (!respuesta.ok) {
    throw new Error(datos.mensaje || datos.message || "Ocurrió un error");
  }
  return datos;
}
