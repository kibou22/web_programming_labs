console.log("script.js підключено");

// Масив даних веломаршрутів.
const routes = [
    { name: "Маршрут 1", km: 8, difficulty: "easy" },
    { name: "Маршрут 2", km: 12, difficulty: "medium" },
    { name: "Маршрут 3", km: 20, difficulty: "hard" },
    { name: "Маршрут 4", km: 5, difficulty: "easy" },
    { name: "Маршрут 5", km: 10, difficulty: "medium" }
];

// Отримання елементів сторінки.
const routesList = document.querySelector("#routes-list");
const totalKmElement = document.querySelector("#total-km");

// Отримання форми та її полів.
const form = document.querySelector("#route-form");
const nameInput = document.querySelector("#route-name");
const lengthKmInput = document.querySelector("#route-length");
const difficultySelect = document.querySelector("#route-difficulty");

// Отримання фільтра за складністю.
const difficultyFilter = document.querySelector("#difficulty-filter");

// Видалення статичного прикладу картки маршруту.
const staticExample = document.querySelector(".static-example");

if (staticExample) {
    staticExample.remove();
}

// Повертає українську назву складності маршруту.
function getDifficultyLabel(difficulty) {
    if (difficulty === "easy") {
        return "легка";
    } else if (difficulty === "medium") {
        return "середня";
    } else if (difficulty === "hard") {
        return "складна";
    } else {
        return "невідома";
    }
}

// Створює картки маршрутів та відображає їх на сторінці.
function renderRoutes(routeList) {
    // Очищення контейнера перед повторним рендерингом.
    routesList.innerHTML = "";

    for (const route of routeList) {
        const card = document.createElement("article");
        const title = document.createElement("h3");
        const length = document.createElement("p");
        const difficultyText = document.createElement("p");
        const difficultyBadge = document.createElement("span");

        card.classList.add("route-card", route.difficulty);
        card.dataset.km = route.km;

        title.textContent = route.name;
        length.textContent = `Довжина: ${route.km} км`;
        difficultyText.textContent = "Складність: ";

        difficultyBadge.textContent = getDifficultyLabel(route.difficulty);

        difficultyBadge.classList.add(
            "difficulty",
            route.difficulty
        );

        difficultyText.append(difficultyBadge);

        card.append(
            title,
            length,
            difficultyText
        );

        routesList.append(card);
    }

    // Обчислення загальної довжини всіх маршрутів.
    let totalKm = 0;

    for (const route of routes) {
        totalKm += route.km;
    }

    totalKmElement.textContent =
        `Загальна довжина маршрутів: ${Number(totalKm.toFixed(10))} км`;
}

// Додаткова валідація довжини маршруту під час введення.
lengthKmInput.addEventListener("input", () => {
    const lengthKm = Number(lengthKmInput.value);

    if (lengthKm > 300) {
        lengthKmInput.setCustomValidity(
            "Довжина маршруту не може перевищувати 300 км."
        );
    } else {
        lengthKmInput.setCustomValidity("");
    }
});

// Обробка надсилання форми та додавання нового маршруту.
form.addEventListener("submit", event => {
    event.preventDefault();

    // Зчитування значень полів форми.
    const name = nameInput.value.trim();
    const lengthKm = Number(lengthKmInput.value);
    const difficulty = difficultySelect.value;

    // Створення нового об'єкта маршруту.
    const newRoute = {
        name: name,
        km: lengthKm,
        difficulty: difficulty
    };

    // Додавання нового маршруту до масиву.
    routes.push(newRoute);

    // Скидання фільтра для відображення нового маршруту.
    difficultyFilter.value = "all";

    // Повторне відображення оновленого списку.
    renderRoutes(routes);

    // Очищення форми після успішного додавання.
    form.reset();
});

// Фільтрація маршрутів за обраним рівнем складності.
difficultyFilter.addEventListener("change", () => {
    const selectedDifficulty = difficultyFilter.value;

    if (selectedDifficulty === "all") {
        renderRoutes(routes);
    } else {
        const filteredRoutes = routes.filter(route => {
            return route.difficulty === selectedDifficulty;
        });

        renderRoutes(filteredRoutes);
    }
});

// Початкове відображення всіх маршрутів.
renderRoutes(routes);