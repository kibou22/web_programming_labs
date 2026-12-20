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

    // Оголошення події дочірнього компонента.
    emits: ["select-route"],

    // Обчислювані властивості компонента.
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

        // Передавання події вибору маршруту
        // батьківському компоненту.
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

        </article>
    `
};

// Створення головного застосунку Vue.
const app = Vue.createApp({

    name: "RouteApp",

    // Реєстрація дочірнього компонента.
    components: {
        RouteCard
    },

    // Реактивний стан застосунку.
    data() {
        return {

            // Масив веломаршрутів.
            routes: [
                {
                    id: 1,
                    name: "Маршрут 1",
                    lengthKm: 8,
                    difficulty: "easy"
                },
                {
                    id: 2,
                    name: "Маршрут 2",
                    lengthKm: 12,
                    difficulty: "medium"
                },
                {
                    id: 3,
                    name: "Маршрут 3",
                    lengthKm: 20,
                    difficulty: "hard"
                },
                {
                    id: 4,
                    name: "Маршрут 4",
                    lengthKm: 5,
                    difficulty: "easy"
                },
                {
                    id: 5,
                    name: "Маршрут 5",
                    lengthKm: 10,
                    difficulty: "medium"
                }
            ],

            // Ідентифікатор наступного маршруту.
            nextId: 6,

            // Ідентифікатор обраного маршруту.
            selectedId: null,

            // Поточне значення фільтра.
            filter: "all",

            // Дані форми додавання маршруту.
            draft: {
                name: "",
                lengthKm: "",
                difficulty: "easy"
            },

            // Дані та стан запиту до API.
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
                total += route.lengthKm;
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
                (this.selectedRoute.lengthKm / averageSpeed) * 60
            );

            return minutes || "менше 1";
        }
    },

    // Методи головного компонента.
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

        // Обробка події від дочірнього компонента RouteCard.
        selectRoute(id) {
            if (this.selectedId === id) {
                this.selectedId = null;
            } else {
                this.selectedId = id;
            }
        },

        // Валідація довжини маршруту під час введення.
        validateLength(event) {
            const input = event.target;
            const lengthKm = Number(input.value);

            if (lengthKm > 300) {
                input.setCustomValidity(
                    "Довжина маршруту не може перевищувати 300 км."
                );
            } else {
                input.setCustomValidity("");
            }
        },

        // Додавання нового маршруту до реактивного масиву.
        addRoute() {
            const newRoute = {
                id: this.nextId,
                name: this.draft.name,
                lengthKm: this.draft.lengthKm,
                difficulty: this.draft.difficulty
            };

            this.routes.push(newRoute);

            this.nextId++;

            // Скидання фільтра.
            this.filter = "all";

            // Очищення полів форми.
            this.draft = {
                name: "",
                lengthKm: "",
                difficulty: "easy"
            };
        },

        // Асинхронне отримання даних із JSONPlaceholder.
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

                // Оновлення реактивного масиву даних API.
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
                // Завершення стану завантаження.
                this.loading = false;
            }
        }
    },

    // Автоматичне завантаження даних після монтування компонента.
    mounted() {
        this.loadData();
    }
});

// Монтування застосунку Vue до кореневого елемента.
app.mount("#app");