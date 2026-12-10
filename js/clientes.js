// Carga los clientes del CSV para que las tarjetas reflejen los datos del proyecto.
const contenedorClientes = document.getElementById("lista-clientes");
const estadoClientes = document.getElementById("estado-clientes");

// Papa Parse convierte las filas del CSV en registros que podemos mostrar.
fetch("datos/clientes.csv")
  .then((respuesta) => {
    if (!respuesta.ok) {
      throw new Error(`No se pudo leer el CSV (HTTP ${respuesta.status}).`);
    }
    return respuesta.text();
  })
  .then((contenidoCsv) => {
    const resultado = Papa.parse(contenidoCsv, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (encabezado) => encabezado.trim()
    });

    if (resultado.errors.length > 0) {
      throw new Error("El archivo de clientes contiene filas que no se han podido leer.");
    }

    const clientes = resultado.data.filter((cliente) => cliente.cliente);
    if (clientes.length === 0) {
      throw new Error("El archivo de clientes no contiene registros.");
    }

    // Se usa textContent para mostrar los datos como texto y no como código HTML.
    contenedorClientes.replaceChildren();
    clientes.forEach((cliente) => {
      const tarjeta = document.createElement("article");
      tarjeta.className = "rounded-xl border border-slate-200 bg-white p-5 shadow-sm";

      const encabezado = document.createElement("div");
      encabezado.className = "flex items-start justify-between gap-3";

      const nombre = document.createElement("h3");
      nombre.className = "text-lg font-semibold text-slate-900";
      nombre.textContent = cliente.cliente;

      const piloto = document.createElement("span");
      piloto.className = cliente.servicio_monitorizacion.includes("Sí")
        ? "shrink-0 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-medium text-emerald-800"
        : "shrink-0 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600";
      piloto.textContent = cliente.servicio_monitorizacion.includes("Sí") ? "Piloto conectado" : "Cliente ARGIA";
      encabezado.append(nombre, piloto);

      const detalle = document.createElement("p");
      detalle.className = "mt-3 text-sm text-slate-600";
      detalle.textContent = `${cliente.tipo} · ${cliente.municipio}`;

      const potencia = document.createElement("p");
      potencia.className = "mt-2 text-sm font-medium text-slate-800";
      potencia.textContent = `Potencia contratada: ${Number(cliente.potencia_contratada_kw).toLocaleString("es-ES")} kW`;

      tarjeta.append(encabezado, detalle, potencia);
      contenedorClientes.append(tarjeta);
    });
  })
  .catch((error) => {
    console.error("Error al cargar los clientes:", error);
    estadoClientes.textContent = "No se pudieron cargar los clientes. Comprueba que datos/clientes.csv esté disponible y revisa la consola del navegador.";
    estadoClientes.className = "rounded-xl border border-red-200 bg-red-50 p-5 text-red-800";
  });
