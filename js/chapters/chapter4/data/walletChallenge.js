const walletChallenge = {

    // =====================================
    // CONFIGURACIÓN
    // =====================================

    initialTime: 12,

    reward: 5,

    penalty: 10,

    // =====================================
    // ACCIONES DISPONIBLES
    // =====================================

    actions: [
        {
            id: "passport",

            name: "Revisar la mochila",

            description:
                "Localizar el pasaporte y tenerlo preparado.",

            cost: 2,

            required: true,

            result:
                "Menos mal. El pasaporte sigue a salvo."
        },
        {
            id: "flight",

            name: "Consultar la información del vuelo",

            description:
                "Comprobar el vuelo y la información necesaria para continuar.",

            cost: 2,

            required: true,

            result:
                "Amanda ya tiene localizada la información de su vuelo."
        },
        {
            id: "staff",

            name: "Consultar al personal de facturación",

            description:
                "Explicar la situación y preguntar cómo continuar.",

            cost: 3,

            required: true,

            result:
                "El personal de facturación indica a Amanda cómo proceder."
        },
        {
            id: "contact",

            name: "Contactar con el último lugar visitado",

            description:
                "Preguntar si alguien ha encontrado la cartera.",

            cost: 4,

            required: false,

            result:
                "Nadie ha encontrado la cartera."
        },
        {
            id: "route",

            name: "Reconstruir todo el recorrido",

            description:
                "Intentar recordar cada momento del viaje desde Salerno.",

            cost: 7,

            required: false,

            result:
                "Amanda no consigue recordar dónde pudo perderla."
        }
    ]
};

// =====================================
// CALCULAR ESTADO DEL MINIJUEGO
// =====================================

function getWalletChallengeState(decisions = {}) {

    const progress =
        decisions.chapter4_wallet_resolution_progress;

    const storedActions = Array.isArray(
        progress?.actions
    )
        ? progress.actions
        : [];

    // Eliminar acciones duplicadas o desconocidas.
    const actionIds = [...new Set(storedActions)]

        .filter(id =>
            walletChallenge.actions.some(
                action => action.id === id
            )
        );

    const completedActions =
        walletChallenge.actions.filter(
            action => actionIds.includes(action.id)
        );

    const spent = completedActions.reduce(

        (total, action) =>
            total + action.cost,

        0
    );

    const remaining = Math.max(
        0,

        walletChallenge.initialTime - spent
    );

    const requiredActions =
        walletChallenge.actions.filter(
            action => action.required
        );

    const pendingActions =
        requiredActions.filter(
            action => !actionIds.includes(action.id)
        );

    const requiredTime = pendingActions.reduce(

        (total, action) =>
            total + action.cost,

        0
    );

    return {

        actions: actionIds,

        remaining,

        spent,

        requiredTime,

        completedRequired:
            requiredActions.length -
            pendingActions.length,

        totalRequired:
            requiredActions.length,

        success:
            pendingActions.length === 0,

        failed:
            pendingActions.length > 0 &&
            remaining < requiredTime
    };
}