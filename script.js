// Для виконання практичної роботи обрано Vue 3,
// оскільки він підтримує реактивне оновлення інтерфейсу
// та підключення через CDN без додаткової збірки.

const API_URL = "https://jsonplaceholder.typicode.com/users";

// Функцію ручного рендерингу renderRoutes() із практикуму №7
// замінено компонентом RouteCard та директивою v-for.

// Дочірній компонент картки веломаршруту.
const RouteCard = {
    name: "RouteCard",

    // Отримання даних від батьківського компонента.
    props: {
        name: {
            type: String,
            required: true
        },

        lengthKm: {
            type: Number,
            required: true
        },

        difficulty: {
            type: String,
            required: true
        },

        selected: {
            type: Boolean,
            default: false
        }
    },

    // Оголошення подій дочірнього компонента.
    emits: ["select-route", "edit", "remove"],

    // Обчислювані властивості.
    computed: {

        // Обчислення приблизного часу в дорозі.
        travelTime() {
            const averageSpeed = 15;

            const timeHours = this.lengthKm / averageSpeed;

            return Math.round(timeHours * 60);
        },

        // Отримання української назви складності.
        difficultyLabel() {
            if (this.difficulty === "easy") {
                return "легка";
            } else if (this.difficulty === "medium") {
                return "середня";
            } else {
                return "складна";
            }
        }
    },

    methods: {

        // Передавання події вибору маршруту.
        chooseRoute() {
            this.$emit("select-route");
        }
    },

    // Декларативний шаблон картки маршруту.
    template: `
        <article
            class="route-card"
            :class="[difficulty, { selected: selected }]"
            :data-km="lengthKm"
        >

            <h3>{{ name }}</h3>

            <p>Довжина: {{ lengthKm }} км</p>

            <p>
                Складність:

                <span
                    class="difficulty"
                    :class="difficulty"
                >
                    {{ difficultyLabel }}
                </span>
            </p>

            <p class="travel-time">
                Приблизний час у дорозі:
                {{ travelTime || 'менше 1' }} хв
            </p>

            <button
                type="button"
                class="select-route-button"
                :aria-pressed="selected"
                @click="chooseRoute"
            >
                {{ selected ? "Скасувати вибір" : "Обрати" }}
            </button>

            <div class="route-actions">

                <button
                    type="button"
                    @click="$emit('edit')"
                >
                    Редагувати
                </button>

                <button
                    type="button"
                    @click="$emit('remove')"
                >
                    Видалити
                </button>

            </div>

        </article>
    `
};

// Створення головного застосунку Vue.
const app = Vue.createApp({

    name: "RouteApp",

    // Реєстрація компонента RouteCard.
    components: {
        RouteCard
    },

    // Реактивний стан застосунку.
    data() {
        return {

            // Початковий масив веломаршрутів.
            routes: [
                {
                    id: 1,
                    name: "Маршрут 1",
                    distanceKm: 8,
                    difficulty: "easy"
                },
                {
                    id: 2,
                    name: "Маршрут 2",
                    distanceKm: 12,
                    difficulty: "medium"
                },
                {
                    id: 3,
                    name: "Маршрут 3",
                    distanceKm: 20,
                    difficulty: "hard"
                },
                {
                    id: 4,
                    name: "Маршрут 4",
                    distanceKm: 5,
                    difficulty: "easy"
                },
                {
                    id: 5,
                    name: "Маршрут 5",
                    distanceKm: 10,
                    difficulty: "medium"
                }
            ],

            // Стан локального сховища.
            ready: false,
            busy: false,
            storageMode: "",
            storageError: "",

            // Ідентифікатор маршруту для редагування.
            editId: null,

            // Ідентифікатор обраного маршруту.
            selectedId: null,

            // Поточне значення фільтра.
            filter: "all",

            // Дані форми.
            draft: {
                name: "",
                distanceKm: "",
                difficulty: "easy"
            },

            // Дані зовнішнього API.
            apiRoutes: [],
            loading: false,
            error: ""
        };
    },

    // Обчислювані властивості головного компонента.
    computed: {

        // Фільтрація маршрутів за складністю.
        filteredRoutes() {
            if (this.filter === "all") {
                return this.routes;
            }

            return this.routes.filter(route => {
                return route.difficulty === this.filter;
            });
        },

        // Обчислення загальної довжини маршрутів.
        totalKm() {
            let total = 0;

            for (const route of this.routes) {
                total += route.distanceKm;
            }

            return Number(total.toFixed(10));
        },

        // Отримання обраного маршруту.
        selectedRoute() {
            return this.routes.find(route => {
                return route.id === this.selectedId;
            });
        },

        // Обчислення часу для обраного маршруту.
        selectedTravelTime() {
            if (!this.selectedRoute) {
                return 0;
            }

            const averageSpeed = 15;

            const minutes = Math.round(
                (this.selectedRoute.distanceKm / averageSpeed) * 60
            );

            return minutes || "менше 1";
        }
    },

    methods: {

        // Отримання назви складності маршруту.
        getDifficultyLabel(difficulty) {
            if (difficulty === "easy") {
                return "легка";
            } else if (difficulty === "medium") {
                return "середня";
            } else {
                return "складна";
            }
        },

        // Обробка події вибору маршруту.
        selectRoute(id) {
            if (this.selectedId === id) {
                this.selectedId = null;
            } else {
                this.selectedId = id;
            }
        },

        // Валідація довжини маршруту.
        validateLength(event) {
            const input = event.target;

            const distanceKm = Number(input.value);

            if (distanceKm > 300) {
                input.setCustomValidity(
                    "Довжина маршруту не може перевищувати 300 км."
                );
            } else {
                input.setCustomValidity("");
            }
        },

        // Початкове завантаження даних зі сховища.
        async initRoutes() {
            try {
                let saved;

                // Перевірка виконання одноразової міграції.
                const migrated =
                    localStorage.getItem(MIGRATED) === "true";

                // Завантаження даних із localStorage.
                if (!migrated) {
                    saved = loadFromLocalStorage();

                    // Збереження початкових маршрутів
                    // під час першого запуску.
                    if (saved === null) {
                        saveToLocalStorage(this.routes);

                        saved = loadFromLocalStorage();
                    }

                    this.routes = saved;
                }

                // Визначення режиму роботи зі сховищем.
                const localOnly =
                    new URLSearchParams(location.search)
                        .get("storage") === "local";

                if (!migrated && localOnly) {

                    this.storageMode = "localStorage";

                } else {

                    try {
                        // Одноразова міграція даних.
                        await migrateRoutes(saved || []);

                        // Отримання всіх записів із IndexedDB.
                        this.routes = await getAllItems();

                        this.storageMode = "IndexedDB";

                    } catch (error) {

                        console.error(
                            "Помилка IndexedDB:",
                            error
                        );

                        this.storageError =
                            "Не вдалося відкрити IndexedDB. " +
                            "Перевірте дозволи браузера " +
                            "та оновіть сторінку.";

                        this.routes =
                            loadFromLocalStorage() || [];

                        return;
                    }
                }

                this.ready = true;

            } catch (error) {

                console.error(error);

                this.routes = [];

                this.storageError =
                    "Не вдалося прочитати localStorage. " +
                    "Перевірте дозволи та формат даних.";
            }
        },

        // Виконання CRUD-операцій та оновлення списку.
        async changeRoutes(action, item) {

            if (this.busy || !this.ready) {
                return false;
            }

            this.busy = true;
            this.storageError = "";

            try {

                // Робота з localStorage.
                if (this.storageMode === "localStorage") {

                    const items = this.routes.map(route => {
                        return { ...route };
                    });

                    const index = items.findIndex(route => {
                        return route.id === item.id;
                    });

                    // Додавання нового запису.
                    if (action === "add") {
                        items.push(item);
                    }

                    // Редагування запису.
                    if (action === "update" && index >= 0) {
                        items[index] = item;
                    }

                    // Видалення запису.
                    if (action === "delete" && index >= 0) {
                        items.splice(index, 1);
                    }

                    // Збереження оновленого масиву.
                    saveToLocalStorage(items);

                    this.routes = items;

                } else {

                    // Робота з IndexedDB.

                    if (action === "add") {
                        await addItem(item);
                    }

                    if (action === "update") {
                        await updateItem(item);
                    }

                    if (action === "delete") {
                        await deleteItem(item.id);
                    }

                    // Повторне читання списку після
                    // кожної CRUD-операції.
                    this.routes = await getAllItems();

                    // Оновлення резервної копії в localStorage.
                    try {
                        saveToLocalStorage(this.routes);

                    } catch (error) {

                        console.error(error);

                        this.storageError =
                            "Дані в IndexedDB збережено, " +
                            "але копію в localStorage " +
                            "оновити не вдалося.";
                    }
                }

                return true;

            } catch (error) {

                console.error(
                    "Помилка роботи зі сховищем:",
                    error
                );

                this.storageError =
                    "Помилка роботи зі сховищем. " +
                    "Оновіть сторінку та перевірте список.";

                return false;

            } finally {

                this.busy = false;
            }
        },

        // Додавання нового маршруту або збереження змін.
        async saveRoute() {

            // Формування унікального ідентифікатора.
            const id = this.editId ?? (
                this.routes.reduce((max, route) => {
                    return Math.max(max, route.id);
                }, 0) + 1
            );

            // Створення об'єкта відповідно до варіанта №14.
            const item = {
                id: id,
                name: this.draft.name,
                distanceKm: this.draft.distanceKm,
                difficulty: this.draft.difficulty
            };

            // Визначення типу операції.
            const action =
                this.editId === null ? "add" : "update";

            // Виконання операції збереження.
            if (await this.changeRoutes(action, item)) {

                this.filter = "all";

                this.resetDraft();

                location.hash = "routes";
            }
        },

        // Заповнення форми даними маршруту для редагування.
        editRoute(route) {

            this.editId = route.id;

            this.draft = {
                name: route.name,
                distanceKm: route.distanceKm,
                difficulty: route.difficulty
            };

            this.$refs.distance.setCustomValidity("");

            location.hash = "add-route";
        },

        // Очищення форми та завершення редагування.
        resetDraft() {

            this.editId = null;

            this.draft = {
                name: "",
                distanceKm: "",
                difficulty: "easy"
            };

            this.$refs.distance.setCustomValidity("");
        },

        // Видалення маршруту за ідентифікатором.
        async removeRoute(id) {

            if (!confirm("Видалити цей маршрут?")) {
                return;
            }

            if (await this.changeRoutes("delete", { id })) {

                if (this.selectedId === id) {
                    this.selectedId = null;
                }

                if (this.editId === id) {
                    this.resetDraft();
                }
            }
        },

        // Отримання даних із зовнішнього API.
        // API: https://jsonplaceholder.typicode.com/users
        async loadData() {

            this.loading = true;
            this.error = "";

            try {
                // Виконання HTTP-запиту.
                const response = await fetch(API_URL);

                // Перевірка HTTP-статусу.
                if (!response.ok) {
                    throw new Error(
                        `Помилка HTTP: ${response.status} ${response.statusText}`
                    );
                }

                // Обробка JSON-відповіді.
                const data = await response.json();

                console.log(data);

                // Перевірка отриманих даних.
                if (!Array.isArray(data)) {
                    throw new Error(
                        "Некоректний формат відповіді API."
                    );
                }

                this.apiRoutes = data;

            } catch (error) {

                this.error =
                    "Не вдалося завантажити маршрути. " +
                    "Перевірте підключення до Інтернету " +
                    "та спробуйте ще раз.";

                console.error(
                    "Помилка завантаження маршрутів:",
                    error
                );

            } finally {

                this.loading = false;
            }
        }
    },

    // Початкове завантаження даних після монтування.
    mounted() {
        this.initRoutes();
        this.loadData();
    }
});

// КП №12. Анімований профіль висоти веломаршруту.

// Формування умовних точок висоти на основі даних маршруту.
function generateElevationPoints(route) {
    const points = [];
    const distance = Number(route.distanceKm);

    // Амплітуда зміни висоти залежить від складності.
    const amplitudes = {
        easy: 15,
        medium: 35,
        hard: 65
    };

    const amplitude = amplitudes[route.difficulty] || 15;

    // Кількість точок залежить від довжини маршруту.
    const pointCount = Math.max(
        10,
        Math.ceil(distance * 2)
    );

    // Ідентифікатор визначає індивідуальну форму профілю.
    const phase = Number(route.id) % 20;

    for (let i = 0; i <= pointCount; i++) {
        const progress = i / pointCount;
        const currentDistance = distance * progress;

        const height = Math.round(
            150 +
            amplitude * Math.sin(
                progress * Math.PI * 3 + phase
            ) +
            amplitude * 0.4 * Math.cos(
                progress * Math.PI * 6 + phase
            )
        );

        points.push({
            distance: currentDistance,
            height: height
        });
    }

    return points;
}

// Відображення поточного кадру графіка.
function drawElevationProfile(canvas, points, progress) {
    const ctx = canvas.getContext("2d");

    if (!ctx || points.length < 2) {
        return;
    }

    const width = canvas.width;
    const height = canvas.height;

    const left = 70;
    const right = 40;
    const top = 35;
    const bottom = 60;

    const graphWidth = width - left - right;
    const graphHeight = height - top - bottom;

    const heights = points.map(point => point.height);

    const minHeight =
        Math.floor(Math.min(...heights) / 10) * 10 - 10;

    const maxHeight =
        Math.ceil(Math.max(...heights) / 10) * 10 + 10;

    const maxDistance = points[points.length - 1].distance;

    // Очищення Canvas перед перемальовуванням кадру.
    ctx.clearRect(0, 0, width, height);

    // Перетворення відстані у координату X.
    function getX(distance) {
        return left + (distance / maxDistance) * graphWidth;
    }

    // Перетворення висоти у координату Y.
    function getY(elevation) {
        return top + graphHeight -
            ((elevation - minHeight) /
            (maxHeight - minHeight)) * graphHeight;
    }

    // Побудова горизонтальної сітки та підписів висоти.
    ctx.font = "14px Arial";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    for (let i = 0; i <= 5; i++) {
        const elevation =
            minHeight + (maxHeight - minHeight) * i / 5;

        const y = getY(elevation);

        ctx.beginPath();
        ctx.strokeStyle = "#dbe6d5";
        ctx.lineWidth = 1;
        ctx.moveTo(left, y);
        ctx.lineTo(width - right, y);
        ctx.stroke();

        ctx.fillStyle = "#34552f";

        ctx.fillText(
            Math.round(elevation).toString(),
            left - 10,
            y
        );
    }

    // Побудова вертикальної сітки та підписів відстані.
    ctx.textAlign = "center";

    for (let i = 0; i <= 5; i++) {
        const distance = maxDistance * i / 5;
        const x = getX(distance);

        ctx.beginPath();
        ctx.strokeStyle = "#e3ecdf";
        ctx.lineWidth = 1;
        ctx.moveTo(x, top);
        ctx.lineTo(x, height - bottom);
        ctx.stroke();

        ctx.fillStyle = "#34552f";

        ctx.fillText(
            Number(distance.toFixed(2)).toLocaleString("uk-UA"),
            x,
            height - bottom + 20
        );
    }

    // Побудова координатних осей.
    ctx.beginPath();
    ctx.strokeStyle = "#56734c";
    ctx.lineWidth = 2;
    ctx.moveTo(left, top);
    ctx.lineTo(left, height - bottom);
    ctx.lineTo(width - right, height - bottom);
    ctx.stroke();

    // Підписи координатних осей.
    ctx.fillStyle = "#34552f";
    ctx.font = "bold 15px Arial";
    ctx.textAlign = "left";
    ctx.fillText("Висота, м", left, 16);

    ctx.textAlign = "center";

    ctx.fillText(
        "Відстань, км",
        left + graphWidth / 2,
        height - 12
    );

    // Визначення видимої частини графіка.
    const currentPosition = progress * (points.length - 1);
    const currentIndex = Math.floor(currentPosition);
    const fraction = currentPosition - currentIndex;

    let currentX = getX(points[currentIndex].distance);
    let currentY = getY(points[currentIndex].height);

    // Плавний перехід між сусідніми точками.
    if (currentIndex < points.length - 1) {
        const nextPoint = points[currentIndex + 1];

        currentX +=
            (getX(nextPoint.distance) - currentX) * fraction;

        currentY +=
            (getY(nextPoint.height) - currentY) * fraction;
    }

    // Побудова лінії профілю висоти.
    ctx.beginPath();

    ctx.moveTo(
        getX(points[0].distance),
        getY(points[0].height)
    );

    for (let i = 1; i <= currentIndex; i++) {
        ctx.lineTo(
            getX(points[i].distance),
            getY(points[i].height)
        );
    }

    ctx.lineTo(currentX, currentY);

    ctx.strokeStyle = "#527849";
    ctx.lineWidth = 3;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.stroke();

    // Градієнтне заповнення області під графіком.
    const gradient = ctx.createLinearGradient(
        0,
        top,
        0,
        height - bottom
    );

    gradient.addColorStop(0, "rgba(101, 153, 80, 0.45)");
    gradient.addColorStop(1, "rgba(101, 153, 80, 0.05)");

    ctx.lineTo(currentX, height - bottom);
    ctx.lineTo(left, height - bottom);
    ctx.closePath();

    ctx.fillStyle = gradient;
    ctx.fill();

    // Відображення точок профілю висоти.
    const pointStep = Math.max(
        1,
        Math.ceil(points.length / 25)
    );

    for (let i = 0; i <= currentIndex; i += pointStep) {
        ctx.beginPath();

        ctx.arc(
            getX(points[i].distance),
            getY(points[i].height),
            3,
            0,
            Math.PI * 2
        );

        ctx.fillStyle = "#527849";
        ctx.fill();
    }

    // Маркер поточної позиції анімації.
    ctx.beginPath();
    ctx.arc(currentX, currentY, 6, 0, Math.PI * 2);
    ctx.fillStyle = "#c8783e";
    ctx.fill();

    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 2;
    ctx.stroke();
}

// Зупинка попереднього циклу анімації.
function stopElevationAnimation(canvas) {
    if (canvas.animationId != null) {
        cancelAnimationFrame(canvas.animationId);
        canvas.animationId = null;
    }
}

// Запуск анімації для обраного маршруту.
function animateElevationProfile(canvas, route) {
    stopElevationAnimation(canvas);

    if (!route || Number(route.distanceKm) <= 0) {
        return;
    }

    const points = generateElevationPoints(route);
    const duration = 2500;

    let startTime = null;

    // Цикл анімації за допомогою requestAnimationFrame.
    function animate(timestamp) {
        if (startTime === null) {
            startTime = timestamp;
        }

        const elapsed = timestamp - startTime;

        const progress = Math.min(
            elapsed / duration,
            1
        );

        drawElevationProfile(canvas, points, progress);

        // Завершення анімації після побудови графіка.
        if (progress < 1) {
            canvas.animationId =
                requestAnimationFrame(animate);
        } else {
            canvas.animationId = null;
        }
    }

    canvas.animationId = requestAnimationFrame(animate);
}

// Реєстрація директиви Vue для роботи з Canvas.
app.directive("elevation", {

    // Ініціалізація Canvas після появи на сторінці.
    mounted(canvas, binding) {
        canvas.currentRoute = binding.value;

        // Запуск анімації, коли графік потрапляє в поле зору.
        canvas.observer = new IntersectionObserver(entries => {
            const entry = entries[0];

            if (entry.isIntersecting) {
                canvas.isVisible = true;

                animateElevationProfile(
                    canvas,
                    canvas.currentRoute
                );
            } else {
                canvas.isVisible = false;
                stopElevationAnimation(canvas);
            }
        });

        canvas.observer.observe(canvas);
    },

    // Оновлення графіка при зміні обраного маршруту.
    updated(canvas, binding) {
        const route = binding.value;
        const previousRoute = binding.oldValue;

        canvas.currentRoute = route;

        if (
            !previousRoute ||
            route.id !== previousRoute.id ||
            route.distanceKm !== previousRoute.distanceKm ||
            route.difficulty !== previousRoute.difficulty
        ) {
            if (canvas.isVisible) {
                animateElevationProfile(canvas, route);
            }
        }
    },

    // Зупинка анімації при видаленні Canvas.
    beforeUnmount(canvas) {
        stopElevationAnimation(canvas);

        if (canvas.observer) {
            canvas.observer.disconnect();
        }
    }
});

// Монтування застосунку Vue.
app.mount("#app");