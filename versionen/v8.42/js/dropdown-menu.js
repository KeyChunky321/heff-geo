// Aufklappmenü in der Kopfzeile (Sprachwahl, Designwahl): Knopf mit Liste, per Maus, Tastatur und Finger bedienbar.
//
//   createDropdown({ className, id, name, fill, entries })
//     className   Zusatzklasse des Menüs, z. B. "language-menu"
//     id          id der Liste
//     name()      Name des Knopfs für Screenreader
//     fill(node)  füllt den Knopf (Bild und Text)
//     entries     [{ fill(node), current(), choose(), data }]; choose gibt true zurück, wenn das Menü schließen soll
//   Rückgabe: { menu, refresh } – refresh() zeichnet Knopf und Markierung neu.

export function createDropdown({ className, id, toggleClass, name, fill, entries }) {

    const menu = document.createElement("div");
    const toggle = document.createElement("button");
    const list = document.createElement("ul");

    menu.className = "dropdown-menu " + className;

    toggle.type = "button";
    toggle.className = "dropdown-toggle " + toggleClass;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-controls", id);

    list.id = id;
    list.hidden = true;

    const setOpen = open => {
        list.hidden = !open;
        menu.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", String(open));
    };

    const buttons = entries.map(entry => {

        const item = document.createElement("li");
        const button = document.createElement("button");

        button.type = "button";
        Object.assign(button.dataset, entry.data);
        if (entry.lang) button.lang = entry.lang;
        entry.fill(button);

        button.addEventListener("click", () => {
            if (!entry.current() && !entry.choose()) return;
            setOpen(false);
            toggle.focus();
        });

        item.append(button);
        list.append(item);

        return button;
    });

    function refresh() {

        const chevron = document.createElement("span");

        chevron.className = "site-nav-chevron";
        chevron.textContent = "▾";
        chevron.setAttribute("aria-hidden", "true");

        toggle.replaceChildren();
        toggle.setAttribute("aria-label", name());
        fill(toggle);
        toggle.append(chevron);

        buttons.forEach((button, index) => {
            if (entries[index].current()) button.setAttribute("aria-current", "true");
            else button.removeAttribute("aria-current");
        });
    }

    toggle.addEventListener("click", () => setOpen(list.hidden));

    menu.addEventListener("keydown", event => {

        if (list.hidden) {
            if (event.key === "ArrowDown") { event.preventDefault(); setOpen(true); buttons[0].focus(); }
            return;
        }

        if (event.key === "Escape") {
            event.stopPropagation();      // das Hauptmenü auf dem Smartphone bleibt offen
            setOpen(false);
            toggle.focus();
        } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const step = event.key === "ArrowDown" ? 1 : -1;
            const index = buttons.indexOf(document.activeElement);
            buttons[index < 0 ? 0 : (index + step + buttons.length) % buttons.length].focus();
        }
    });

    menu.addEventListener("focusout", event => {
        if (event.relatedTarget && !menu.contains(event.relatedTarget)) setOpen(false);
    });

    document.addEventListener("click", event => {
        if (!menu.contains(event.target)) setOpen(false);
    });

    refresh();
    menu.append(toggle, list);

    return { menu, refresh };
}
