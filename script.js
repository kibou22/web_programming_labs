console.log("script.js підключено");

// Дані веломаршрутів.
const routes = [
    { name: "Маршрут 1", km: 8, difficulty: "easy" },
    { name: "Маршрут 2", km: 12, difficulty: "medium" },
    { name: "Маршрут 3", km: 20, difficulty: "hard" },
    { name: "Маршрут 4", km: 5, difficulty: "easy" },
    { name: "Маршрут 5", km: 10, difficulty: "medium" }
];

const routesList = document.querySelector("#routes-list");
const totalKmElement = document.querySelector("#total-km");

// Видаляємо статичний приклад маршруту.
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

// Створює картки маршрутів та додає їх на сторінку.
function renderRoutes(routeList) {
    let totalKm = 0;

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

        difficultyBadge.textContent =
            getDifficultyLabel(route.difficulty);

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

        totalKm += route.km;
    }

    // Оновлюємо загальну довжину всіх маршрутів.
    totalKmElement.textContent =
        `Загальна довжина маршрутів: ${totalKm} км`;
}

// Запускаємо відображення маршрутів.
renderRoutes(routes);