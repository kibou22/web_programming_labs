// КП №11. Збережений маршрут:
// { id, name, distanceKm, difficulty }

const DB_NAME = "BikeRoutesDB";
const STORE = "routes";

const LOCAL_KEY = "lab11.routes";
const MIGRATED = "lab11.migrated";

// Збереження списку маршрутів у localStorage.
function saveToLocalStorage(items) {
    localStorage.setItem(
        LOCAL_KEY,
        JSON.stringify(items)
    );
}

// Завантаження маршрутів із localStorage.
function loadFromLocalStorage() {
    const raw = localStorage.getItem(LOCAL_KEY);

    if (raw === null) {
        return null;
    }

    try {
        const items = JSON.parse(raw);

        // Перевірка структури збережених даних.
        if (
            !Array.isArray(items) ||
            !items.every(r =>
                Number.isSafeInteger(r.id) &&
                typeof r.name === "string" &&
                Number.isFinite(r.distanceKm) &&
                r.distanceKm >= 0.1 &&
                r.distanceKm <= 300 &&
                ["easy", "medium", "hard"].includes(r.difficulty)
            ) ||
            new Set(items.map(r => r.id)).size !== items.length
        ) {
            throw new Error(
                "Некоректна структура маршрутів"
            );
        }

        return items;

    } catch (error) {
        console.error("Помилка розбору JSON:", error);

        throw new Error(
            "Не вдалося прочитати збережені маршрути. " +
            "Перевірте дані Local Storage."
        );
    }
}

// Відкриття бази даних IndexedDB та створення сховища.
function openDB() {
    return new Promise((resolve, reject) => {

        const request = indexedDB.open(DB_NAME, 1);

        // Створення об'єктного сховища.
        request.onupgradeneeded = () => {
            const db = request.result;

            if (!db.objectStoreNames.contains(STORE)) {
                db.createObjectStore(STORE, {
                    keyPath: "id"
                });
            }
        };

        // Успішне відкриття бази даних.
        request.onsuccess = () => {
            resolve(request.result);
        };

        // Обробка помилки відкриття бази.
        request.onerror = () => {
            reject(request.error);
        };

        request.onblocked = () => {
            reject(
                new Error("Відкриття бази заблоковано")
            );
        };
    });
}

// Виконання транзакції IndexedDB.
async function transaction(mode, action) {
    const db = await openDB();

    try {
        return await new Promise((resolve, reject) => {

            const tx = db.transaction(STORE, mode);

            let request;

            // Успішне завершення транзакції.
            tx.oncomplete = () => {
                resolve(request?.result);
            };

            // Обробка переривання транзакції.
            tx.onabort = () => {
                reject(
                    tx.error ||
                    new Error("Транзакцію перервано")
                );
            };

            try {
                request = action(tx.objectStore(STORE));

            } catch (error) {
                tx.abort();
                reject(error);
            }
        });

    } finally {
        db.close();
    }
}

// CREATE — додавання нового маршруту.
function addItem(item, store) {
    if (store) {
        return store.add(item);
    }

    return transaction("readwrite", store => {
        return store.add(item);
    });
}

// UPDATE — оновлення наявного маршруту.
function updateItem(item) {
    return transaction("readwrite", store => {
        return store.put(item);
    });
}

// READ — отримання всіх маршрутів.
function getAllItems() {
    return transaction("readonly", store => {
        return store.getAll();
    });
}

// DELETE — видалення маршруту за ідентифікатором.
function deleteItem(id) {
    return transaction("readwrite", store => {
        return store.delete(id);
    });
}

// Одноразова міграція даних із localStorage в IndexedDB.
async function migrateRoutes(items) {

    // Перевірка попереднього виконання міграції.
    if (localStorage.getItem(MIGRATED) === "true") {
        return;
    }

    // Отримання наявних записів IndexedDB.
    const existingItems = await getAllItems();

    // Перенесення даних лише в порожнє сховище.
    if (existingItems.length === 0 && items.length > 0) {

        await transaction("readwrite", store => {

            for (const item of items) {
                addItem(item, store);
            }
        });
    }

    // Позначення успішного завершення міграції.
    localStorage.setItem(MIGRATED, "true");
}