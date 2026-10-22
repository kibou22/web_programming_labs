console.log("script.js підключено");

// Дані маршрутів із HTML-сторінки.
const routes = [
    { name: "Маршрут 1", km: 8, difficulty: "easy" },
    { name: "Маршрут 2", km: 12, difficulty: "medium" },
    { name: "Маршрут 3", km: 20, difficulty: "hard" },
    { name: "Маршрут 4", km: 5, difficulty: "easy" },
    { name: "Маршрут 5", km: 10, difficulty: "medium" }
];

// Обчислює час проходження маршруту за швидкості 15 км/год.
const estimateMinutes = km => Math.round(km / 15 * 60);

// Підсумовує довжини маршрутів, класифікує їх за складністю
// та виводить результати в консоль.
function processRoutes(routeList) {
    let totalKm = 0;

    for (const route of routeList) {
        totalKm += route.km;

        let difficultyLabel;

        if (route.difficulty === "easy") {
            difficultyLabel = "легка";
        } else if (route.difficulty === "medium") {
            difficultyLabel = "середня";
        } else if (route.difficulty === "hard") {
            difficultyLabel = "складна";
        } else {
            difficultyLabel = "невідома";
        }

        const minutes = estimateMinutes(route.km);

        console.log(
            `${route.name}: ${route.km} км; ` +
            `складність: ${difficultyLabel}; ` +
            `орієнтовний час: ${minutes} хв.`
        );
    }

    console.log(`Загальна довжина всіх маршрутів: ${totalKm} км.`);
}

processRoutes(routes);