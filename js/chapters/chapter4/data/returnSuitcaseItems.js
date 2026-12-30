// =====================================
// MALETA DE VUELTA A ASTURIAS
// =====================================

function createReturnSuitcaseData(saveData) {

    const inventory = saveData?.inventory ?? [];

    const decisions = saveData?.decisions ?? {};

    const items = [
        {
            id: "passport",
            name: "Pasaporte",

            weight: 0,
            required: true,
            carryOn: true,

            description:
                "El pasaporte que Amanda llevará consigo durante el viaje.",

            comment:
                "Marcelo: Mejor llevarlo siempre a mano. Nunca se sabe."
        },
        {
            id: "wallet",
            name: "Cartera",

            weight: 0,
            required: true,
            carryOn: true,

            description:
                "La cartera de Tromsø, con el DNI y las tarjetas.",

            comment:
                "Amanda: El DNI y las tarjetas van aquí."
        },
        {
            id: "clothes",
            name: "Ropa",

            weight: 8,
            required: true,

            description:
                "Ropa para pasar las vacaciones de Navidad en Asturias.",

            comment:
                "Marcelo: Ocho kilos de ropa para unas vacaciones. Nada ha cambiado."
        },
        {
            id: "laptop",
            name: "Portátil",

            weight: 2,
            required: true,

            description:
                "Para estudiar, ver películas y organizar futuros viajes.",

            comment:
                "Amanda: Igual aprovecho las vacaciones para estudiar un poco."
        },
        {
            id: "christmasGifts",
            name: "Regalos de Navidad",

            weight: 4,
            required: false,

            description:
                "Algunos regalos para la familia y los amigos.",

            comment:
                "Marcelo: A ver si entre todos esos regalos hay alguno para mí."
        },
        {
            id: "italianFood",
            name: "Productos italianos",

            weight: 5,
            required: false,

            description:
                "Pasta, dulces y otros productos comprados en Italia.",

            comment:
                "Marcelo: Antes llevabas comida de Asturias a Italia. Ahora haces exactamente lo contrario."
        },
        {
            id: "newClothes",
            name: "Ropa comprada en Italia",

            weight: 3,
            required: false,

            description:
                "Las compras acumuladas durante estos meses de Erasmus.",

            comment:
                "Amanda: Técnicamente, todo era necesario."
        }
    ];

    // =====================================
    // RECUPERAR OBJETOS DEL CAPÍTULO 1
    // =====================================

    const reusableItems = [
        "extraShoes",
        "physicsBooks",
        "plushToys",
        "hairDryer"
    ];

    const previousItems = suitcaseData.items

        .filter(item =>
            reusableItems.includes(item.id) &&
            inventory.includes(item.id)
        )

        .map(item => ({
            ...item,

            required: false,

            comment:
                `Marcelo: ${item.name}. Ya estaba en la maleta cuando empezó esta aventura.`
        }));

    items.push(...previousItems);

    // =====================================
    // RECUERDOS DEL CAPÍTULO 3
    // =====================================

    const budget = decisions.chapter3_amalfi_budget;

    const completedTrips =
        decisions.chapter3_completed_trips ?? [];

    // Souvenir de Amalfi.
    if (
        completedTrips.includes("amalfi") &&
        budget?.choices?.extra === "souvenir"
    ) {

        items.push({
            id: "amalfiSouvenir",
            name: "Recuerdo de Amalfi",

            weight: 0.3,
            required: false,

            description:
                "Un pequeño recuerdo del viaje con los amigos.",

            comment:
                "Amanda: Esto sí que me lo llevo a Asturias."
        });
    }

    // Postal de los Dolomitas.
    if (
        completedTrips.includes("dolomites") &&

        inventory.includes("dolomitesPostcard")
    ) {

        items.push({

            id: "dolomitesPostcard",

            name: "Postal de los Dolomitas",

            image:
                "assets/items/dolomites_postcard_64x64.png",

            weight: 0.1,

            required: false,

            description:
                "Una postal del viaje a los Dolomitas.",

            comment:
                "Amanda: Un buen recuerdo del viaje."
        });
    }

    // =====================================
    // CONFIGURACIÓN DEL MINIJUEGO
    // =====================================

    return {
        title: "PREPARA LA MALETA DE VUELTA",

        subtitle: "Próximo destino: Asturias, España",

        maxWeight: 20,

        healthPenalty: 5,

        items,

        validation: {

            missingRequired: {
                message:
                    "Todavía faltan objetos imprescindibles.",

                narrator:
                    "Marcelo: Comprueba la documentación y el equipaje antes de salir."
            },

            overweight: {
                message:
                    "La maleta supera el límite de 20 kg.",

                narrator:
                    "Marcelo: No puedes llevarte Salerno entero a Asturias."
            },

            valid: {
                message:
                    "El equipaje está preparado correctamente."
            }
        },

        completion: {

            title: "MALETA PREPARADA",

            message:
                "Todo listo para volver a Asturias.",

            narrator:
                "Después de varios meses en Italia, Amanda consigue cerrar la maleta una vez más.",

            amanda:
                "Ropa, portátil, cartera, pasaporte... Creo que no me olvido de nada."
        }
    };
}