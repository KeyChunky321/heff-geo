// Lädt das Individualmodell nur, wenn es in js/features.js eingeschaltet ist.

import { FEATURES } from "./features.js";

if (FEATURES.individualModel) {

    await import("./site-nav.js");

    await import("./individual/individual-app.js");

    await import("./shared.js");

    for (const name of ["diagram-tools", "tooltips"]) {
        import("./" + name + ".js").catch(error => console.error(name, error));
    }
}
