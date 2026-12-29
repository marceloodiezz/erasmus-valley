const chapter4StreetInteractions =
    chapter3StreetInteractions.map(interaction => ({
        ...interaction,

        action: interaction.id === "busStop"
            ? "Coger autobús"
            : interaction.action,

        hitbox: interaction.hitbox
            ? { ...interaction.hitbox }
            : null
    }));