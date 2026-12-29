const finalUniversityTasks = {

    reward: 5,

    penalty: 5,

    // =====================================
    // ENTREGAS PENDIENTES
    // =====================================

    assignments: [
        {
            id: "quantum",

            name: "Mecánica Cuántica",

            requirement:
                "Informe con resultados y conclusiones.",

            correctFile: "quantumFinal"
        },
        {
            id: "electronics",

            name: "Electrónica",

            requirement:
                "Esquema del circuito y medidas experimentales.",

            correctFile: "electronicsFinal"
        },
        {
            id: "numericalMethods",

            name: "Métodos Numéricos",

            requirement:
                "Código y resultados de ejecución.",

            correctFile: "numericalFinal"
        }
    ],

    // =====================================
    // ARCHIVOS DISPONIBLES
    // =====================================

    files: [
        {
            id: "quantumDraft",

            name: "cuantica_borrador.pdf",

            description: "Sin conclusiones"
        },
        {
            id: "electronicsFinal",

            name: "electronica_final.pdf",

            description: "Esquema y medidas"
        },
        {
            id: "numericalCode",

            name: "metodos_codigo.zip",

            description: "Sin resultados"
        },
        {
            id: "quantumFinal",

            name: "cuantica_final.pdf",

            description: "Resultados y conclusiones"
        },
        {
            id: "electronicsDraft",

            name: "electronica_esquema.pdf",

            description: "Sin medidas experimentales"
        },
        {
            id: "numericalFinal",

            name: "metodos_entrega.zip",

            description: "Código y resultados"
        }
    ],

    // =====================================
    // PISTA POR LOS LIBROS DE FÍSICA
    // =====================================

    hint:
        "Los borradores no sirven como entrega final. " +
        "Comprueba que cada documento incluye " +
        "todos los apartados solicitados."
};