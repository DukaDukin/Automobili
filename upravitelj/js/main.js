const cars = [
    { id: crypto.randomUUID(), title: "Volkswagen Golf", genre: "Dizel", minutes: 2020, watched: true },
    { id: crypto.randomUUID(), title: "BMW Serija 3", genre: "Benzin", minutes: 2018, watched: false },
    { id: crypto.randomUUID(), title: "Toyota Corolla", genre: "Hibrid", minutes: 2022, watched: true },
    { id: crypto.randomUUID(), title: "Tesla Model 3", genre: "Električni", minutes: 2023, watched: false },
    { id: crypto.randomUUID(), title: "Škoda Octavia", genre: "Dizel", minutes: 2019, watched: false },
    { id: crypto.randomUUID(), title: "Renault Clio", genre: "Benzin", minutes: 2016, watched: false }
];

const list = document.querySelector("#list");
const counter = document.querySelector("#counter");
const empty = document.querySelector("#empty");
const form = document.querySelector("#add-form");
const titleInput = form.elements.title;
const genreInput = form.elements.genre;
const minutesInput = form.elements.minutes;
const message = document.querySelector("#message");
const search = document.querySelector("#search");
const genreFilter = document.querySelector("#genre-filter");
const sort = document.querySelector("#sort");

const state = { query: "", genre: "all", sort: "title" };

function createItem(car) {
    const li = document.createElement("li");
    li.dataset.id = car.id;
    li.className = "film-item flex flex-wrap items-center gap-2 rounded border p-3";
    li.classList.toggle("watched", car.watched);

    const text = document.createElement("span");
    text.className = "flex-1";
    text.textContent = `${car.title} – ${car.genre} – ${car.minutes}. godina`;

    const toggle = document.createElement("button");
    toggle.type = "button";
    toggle.dataset.action = "toggle";
    toggle.className = "rounded bg-emerald-100 px-3 py-2 text-sm hover:bg-emerald-200";
    toggle.textContent = car.watched ? "Ukloni oznaku" : "U mom vlasništvu";

    const remove = document.createElement("button");
    remove.type = "button";
    remove.dataset.action = "delete";
    remove.className = "rounded bg-red-100 px-3 py-2 text-sm hover:bg-red-200";
    remove.textContent = "Obriši";

    li.append(text, toggle, remove);
    return li;
}

function visibleCars() {
    const query = state.query.trim().toLocaleLowerCase("hr");
    const filtered = cars.filter((car) => {
        const matchesQuery = car.title.toLocaleLowerCase("hr").includes(query);
        const matchesGenre = state.genre === "all" || car.genre === state.genre;
        return matchesQuery && matchesGenre;
    });

    const comparisons = {
        title: (a, b) => a.title.localeCompare(b.title, "hr"),
        "minutes-asc": (a, b) => a.minutes - b.minutes,
        "minutes-desc": (a, b) => b.minutes - a.minutes
    };
    return filtered.toSorted(comparisons[state.sort]);
}

function render() {
    const visible = visibleCars();
    list.replaceChildren(...visible.map(createItem));
    counter.textContent = `Prikazano ${visible.length} od ${cars.length} automobila`;
    empty.hidden = visible.length !== 0;
}

list.addEventListener("click", (event) => {
    const button = event.target.closest("[data-action]");
    if (!button || !list.contains(button)) return;

    const id = button.closest("li").dataset.id;
    if (button.dataset.action === "toggle") {
        const car = cars.find((item) => item.id === id);
        if (car) car.watched = !car.watched;
    } else if (button.dataset.action === "delete") {
        const index = cars.findIndex((item) => item.id === id);
        if (index !== -1) cars.splice(index, 1);
    }
    render();
});

document.querySelector("#hint-close").addEventListener("click", () => {
    document.querySelector("#hint").remove();
}, { once: true });

function errorMessage(field) {
    const v = field.validity;
    if (v.valueMissing) return "Ovo polje je obavezno.";
    if (v.tooShort) return `Upiši barem ${field.minLength} znaka.`;
    if (v.badInput) return "Upiši broj.";
    if (v.rangeUnderflow) return `Najmanje ${field.min}.`;
    if (v.rangeOverflow) return `Najviše ${field.max}.`;
    if (v.stepMismatch) return "Upiši cijelu godinu.";
    if (v.customError) return field.validationMessage;
    return "";
}

function checkField(field) {
    const error = errorMessage(field);
    const errorElement = document.querySelector(`#${field.id}-error`);
    if (errorElement) errorElement.textContent = error;
    field.setAttribute("aria-invalid", error !== "");
    field.classList.toggle("invalid", error !== "");
    return error === "";
}

function checkUniqueTitle() {
    const title = titleInput.value.trim().toLocaleLowerCase("hr");
    const exists = cars.some((car) => car.title.toLocaleLowerCase("hr") === title);
    titleInput.setCustomValidity(title !== "" && exists ? "Automobil s tim nazivom već je na popisu." : "");
}

let submitAttempted = false;

form.addEventListener("submit", (event) => {
    event.preventDefault();
    submitAttempted = true;
    titleInput.value = titleInput.value.trim();
    checkUniqueTitle();

    const fields = [titleInput, genreInput, minutesInput];
    const results = fields.map(checkField);
    const firstInvalid = fields[results.indexOf(false)];
    if (firstInvalid) {
        firstInvalid.focus();
        return;
    }

    const formData = new FormData(form);
    const data = Object.fromEntries(formData);
    cars.push({
        id: crypto.randomUUID(),
        title: data.title,
        genre: data.genre,
        minutes: Number(data.minutes),
        watched: form.elements.watched.checked
    });

    render();
    message.textContent = `Dodano: ${data.title}`;
    form.reset();
    submitAttempted = false;
    fields.forEach((field) => checkField(field));
    titleInput.focus();
});

form.addEventListener("input", (event) => {
    if (event.target === titleInput) checkUniqueTitle();
    if (submitAttempted && [titleInput, genreInput, minutesInput].includes(event.target)) checkField(event.target);
});

form.addEventListener("change", (event) => {
    if (submitAttempted && [titleInput, genreInput, minutesInput].includes(event.target)) checkField(event.target);
});

search.addEventListener("input", (event) => {
    state.query = event.target.value;
    render();
});

search.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        search.value = "";
        state.query = "";
        render();
    }
});

const fuelTypes = [...new Set(cars.map((car) => car.genre))].sort((a, b) => a.localeCompare(b, "hr"));
for (const fuel of fuelTypes) genreFilter.append(new Option(fuel, fuel));

genreFilter.addEventListener("change", (event) => {
    state.genre = event.target.value;
    render();
});

sort.addEventListener("change", (event) => {
    state.sort = event.target.value;
    render();
});

render();
