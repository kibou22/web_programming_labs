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

// Монтування застосунку Vue.
app.mount("#app");