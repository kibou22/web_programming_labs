// КП №13. Клієнтська маршрутизація SPA.
// Використовується hash-based маршрутизація.

// Відображення головної сторінки.
function homeView() {
    return {
        page: "list",
        filter: "all"
    };
}

// Відображення сторінки помилки.
function missingView() {
    return {
        page: "missing"
    };
}

// Відображення деталей конкретного веломаршруту.
function detailsView({ id }) {
    if (
        !/^[1-9]\d*$/.test(id) ||
        !Number.isSafeInteger(Number(id))
    ) {
        return missingView();
    }

    return {
        page: "details",
        selectedId: Number(id)
    };
}

// Відображення маршрутів обраної складності.
function difficultyView({ level }) {
    const levels = ["easy", "medium", "hard"];

    if (!levels.includes(level)) {
        return missingView();
    }

    return {
        page: "list",
        filter: level
    };
}

// Відображення сторінки отримання даних з API.
function apiView() {
    return {
        page: "api"
    };
}

// Відображення форми додавання маршруту.
function newRouteView() {
    return {
        page: "form"
    };
}

// Відображення форми редагування маршруту.
function editRouteView({ id }) {
    if (
        !/^[1-9]\d*$/.test(id) ||
        !Number.isSafeInteger(Number(id))
    ) {
        return missingView();
    }

    return {
        page: "edit",
        editId: Number(id)
    };
}

// Таблиця маршрутів SPA.
// Кожному шаблону адреси відповідає власна view-функція.
const routes = [
    {
        path: "/",
        view: homeView
    },
    {
        path: "/routes/:id",
        view: detailsView
    },
    {
        path: "/difficulty/:level",
        view: difficultyView
    },
    {
        path: "/api",
        view: apiView
    },
    {
        path: "/new",
        view: newRouteView
    },
    {
        path: "/edit/:id",
        view: editRouteView
    }
];

// Порівняння поточного шляху із шаблонами маршрутів.
function matchRoute(path) {
    const parts = path.split("/");

    for (const route of routes) {
        const pattern = route.path.split("/");
        const params = {};

        // Перевірка кількості сегментів адреси.
        if (pattern.length !== parts.length) {
            continue;
        }

        // Перевірка кожного сегмента маршруту.
        const matches = pattern.every((part, index) => {

            // Звичайний сегмент адреси.
            if (!part.startsWith(":")) {
                return part === parts[index];
            }

            // Перевірка наявності значення параметра.
            if (!parts[index]) {
                return false;
            }

            // Отримання параметрів id та level.
            const paramName = part.slice(1);

            params[paramName] = parts[index];

            return true;
        });

        if (matches) {
            return {
                view: route.view,
                params: params
            };
        }
    }

    // Якщо відповідного маршруту не знайдено.
    return null;
}

// Перехід між сторінками без перезавантаження.
function navigate(path) {
    window.location.hash = "#" + path;
}

// Перехоплення натискань на внутрішні посилання.
document.addEventListener("click", function (event) {

    const link = event.target.closest("a[data-link]");

    // Пропуск звичайних посилань та модифікованих кліків.
    if (
        !link ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        event.defaultPrevented
    ) {
        return;
    }

    // Скасування стандартного переходу браузера.
    event.preventDefault();

    // Отримання шляху без символу #.
    const path = link.hash.slice(1);

    navigate(path);
});