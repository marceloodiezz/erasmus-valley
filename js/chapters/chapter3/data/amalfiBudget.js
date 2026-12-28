const amalfiBudget = {

    initialBudget: 30,

    returnCost: 8,

    categories: [
        {
            id: "activity",
            title: "Actividad",

            options: [
                {
                    id: "beach",
                    name: "Playa libre",
                    cost: 0,
                    enjoyment: 2
                },
                {
                    id: "walk",
                    name: "Paseo y helado",
                    cost: 5,
                    enjoyment: 4
                },
                {
                    id: "umbrella",
                    name: "Alquilar una sombrilla",
                    cost: 10,
                    enjoyment: 6
                }
            ]
        },
        {
            id: "food",
            title: "Comida",

            options: [
                {
                    id: "pizza",
                    name: "Pizza para llevar",
                    cost: 7,
                    enjoyment: 3
                },
                {
                    id: "restaurant",
                    name: "Comer en un restaurante",
                    cost: 13,
                    enjoyment: 5
                },
                {
                    id: "picnic",
                    name: "Picnic con comida asturiana",
                    cost: 3,
                    enjoyment: 3,

                    requiredItem: "asturianFood"
                }
            ]
        },
        {
            id: "extra",
            title: "Gastos adicionales",

            options: [
                {
                    id: "photo",
                    name: "Foto de grupo",
                    cost: 0,
                    enjoyment: 1
                },
                {
                    id: "granita",
                    name: "Tomar una granita",
                    cost: 4,
                    enjoyment: 2
                },
                {
                    id: "souvenir",
                    name: "Comprar un recuerdo",
                    cost: 6,
                    enjoyment: 3
                }
            ]
        }
    ]
};