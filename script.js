// URL зовнішнього API.
const API_URL = "https://jsonplaceholder.typicode.com/users";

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

// Отримання елементів для роботи з API.
const apiRoutesList = document.querySelector("#api-routes-list");
const refreshButton = document.querySelector("#refresh-button");
const loadingMessage = document.querySelector("#loading-message");
const errorMessage = document.querySelector("#error-message");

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

// Відображає локальні маршрути та маршрути, отримані з API.
function renderRoutes(routeList, container = routesList) {
    // Очищення контейнера перед повторним рендерингом.
    container.innerHTML = "";

    for (const route of routeList) {
        const card = document.createElement("article");
        const title = document.createElement("h3");

        card.classList.add("route-card");
        title.textContent = route.name;

        card.append(title);

        // Відображення даних, отриманих із зовнішнього API.
        if (container === apiRoutesList) {
            const city = document.createElement("p");

            city.textContent = `Місто: ${route.city}`;

            card.append(city);
        } else {
            // Відображення локальних веломаршрутів.
            const length = document.createElement("p");
            const difficultyText = document.createElement("p");
            const difficultyBadge = document.createElement("span");

            card.classList.add(route.difficulty);
            card.dataset.km = route.km;

            length.textContent = `Довжина: ${route.km} км`;

            difficultyText.textContent = "Складність: ";

            difficultyBadge.textContent =
                getDifficultyLabel(route.difficulty);

            difficultyBadge.classList.add(
                "difficulty",
                route.difficulty
            );

            difficultyText.append(difficultyBadge);

            card.append(length, difficultyText);
        }

        container.append(card);
    }

    // Обчислення загальної довжини локальних маршрутів.
    if (container === routesList) {
        let totalKm = 0;

        for (const route of routes) {
            totalKm += route.km;
        }

        totalKmElement.textContent =
            `Загальна довжина маршрутів: ${Number(totalKm.toFixed(10))} км`;
    }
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

    // Скидання фільтра.
    difficultyFilter.value = "all";

    // Повторне відображення оновленого списку.
    renderRoutes(routes);

    // Очищення форми.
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

// Асинхронне завантаження даних про маршрути з JSONPlaceholder.
// API: https://jsonplaceholder.typicode.com/users
async function loadData() {
    // Відображення стану завантаження.
    loadingMessage.hidden = false;
    refreshButton.disabled = true;

    // Приховування попереднього повідомлення про помилку.
    errorMessage.hidden = true;
    errorMessage.textContent = "";

    try {
        // Виконання HTTP-запиту до зовнішнього API.
        const response = await fetch(API_URL);

        // Перевірка HTTP-статусу відповіді.
        if (!response.ok) {
            throw new Error(
                `Помилка HTTP: ${response.status} ${response.statusText}`
            );
        }

        // Отримання та розбір JSON-відповіді.
        const data = await response.json();

        // Виведення отриманих даних у консоль.
        console.log(data);

        // Перевірка структури отриманих даних.
        if (!Array.isArray(data)) {
            throw new Error("Некоректний формат відповіді API.");
        }

        // Перетворення даних API відповідно до варіанта 14.
        const apiRoutes = data.map(item => {
            return {
                name: item.name,
                city: item.address.city
            };
        });

        // Відображення отриманих маршрутів у DOM.
        renderRoutes(apiRoutes, apiRoutesList);

    } catch (error) {
        // Відображення зрозумілого повідомлення користувачу.
        errorMessage.textContent =
            "Не вдалося завантажити маршрути. " +
            "Перевірте підключення до Інтернету та спробуйте ще раз.";

        errorMessage.hidden = false;

        // Виведення технічної інформації про помилку.
        console.error("Помилка завантаження маршрутів:", error);

    } finally {
        // Завершення стану завантаження незалежно від результату.
        loadingMessage.hidden = true;
        refreshButton.disabled = false;
    }
}

// Повторне завантаження даних після натискання кнопки «Оновити».
refreshButton.addEventListener("click", () => {
    loadData();
});

// Початкове відображення локальних маршрутів.
renderRoutes(routes);

// Автоматичне завантаження даних із зовнішнього API.
loadData();