
// 1. Configurare API (JSONPlaceholder simulează operațiunile, fără persistență).
const API_URL = "https://jsonplaceholder.typicode.com/todos";


// 2. Selectori DOM: referințe către elementele folosite de aplicație.
const form = document.querySelector("#add-task-form");
const inputTask = document.querySelector("#task-name");
const activeTasksList = document.querySelector("#active-tasks-list");
const errorMessage = document.querySelector("#error-message");
const submitBtn = document.querySelector("#submit-task-btn");
const spinner = document.querySelector("#loading-spinner");


// 3. DOM Rendering: creează un rând reutilizabil pentru GET și POST.
const deseneazaTaskInDOM = (id, title) => {
    const li = document.createElement("li");
    li.classList.add("task-item");

    const taskTitle = document.createElement("span");
    taskTitle.classList.add("task-title");
    taskTitle.textContent = title;

    const deleteButton = document.createElement("button");
    deleteButton.classList.add("btn-delete");
    deleteButton.textContent = "Sterge";
    deleteButton.setAttribute("data-testid", `delete-btn-${id}`);

    // Atașăm elementele copil la rând, apoi rândul la lista vizibilă.
    li.appendChild(taskTitle);
    li.appendChild(deleteButton);
    activeTasksList.appendChild(li);
};


// 4. GET: încarcă primele cinci task-uri și gestionează starea de loading.
const incarcaTaskuriInitiale = async () => {
    spinner.style.display = "block";

    try {
        const response = await fetch(`${API_URL}?_limit=5`);

        if (!response.ok) {
            throw new Error("Eroare la incarcarea task-urilor initiale");
        }

        const data = await response.json();

        // Callback-ul rulează pentru fiecare task primit de la API.
        data.forEach((task) => {
            deseneazaTaskInDOM(task.id, task.title);
        });

        spinner.style.display = "none";

    } catch (error) {
        // Păstrăm bannerul vizibil, dar oprim animația prin clasa CSS.
        console.error("Eroare la incarcarea task-urilor initiale", error);
        spinner.textContent = "Nu am putut incarca task-urile initiale";
        spinner.classList.add("loading-error");
    }
};


// 5. Input Validation: validează numele la fiecare modificare a câmpului.
inputTask.addEventListener("input", () => {
    if (inputTask.value.trim().length > 0) {
        submitBtn.disabled = false;
        errorMessage.textContent = "";
    } else {
        submitBtn.disabled = true;
        errorMessage.textContent = "Numele task-ului nu poate fi gol";
    }
});


// 6. POST: interceptează formularul, trimite datele și afișează task-ul nou.
form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const inputText = inputTask.value.trim();

    if (inputTask.disabled || !inputText) return;

    // Resetăm eroarea veche și blocăm formularul cât timp cererea este în curs.
    errorMessage.textContent = "";
    submitBtn.textContent = "Se salvează...";
    submitBtn.disabled = true;
    inputTask.disabled = true;

    try {
        const response = await fetch(API_URL, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: inputText,
                completed: false,
                userId: 1
            })
        });

        // Contractul API pentru crearea unui task este HTTP 201 Created.
        if (response.status !== 201) {
            throw new Error("Eroare la salvarea task-ului pe server");
        }

        const newTask = await response.json();

        // ID local pentru demo: API-ul simulat reutilizează ID-ul returnat.
        const uniqueId = Date.now();

        deseneazaTaskInDOM(uniqueId, newTask.title);
        inputTask.value = "";

    } catch (error) {
        console.error("Nu am putut salva task-ul", error);
        errorMessage.textContent = "Nu am putut salva task-ul";

    } finally {
        // UI State Restoration: restaurăm formularul la succes și la eroare.
        submitBtn.textContent = "Salvează Task";
        inputTask.disabled = false;
        submitBtn.disabled = inputTask.value.trim().length === 0;
    }
});


// 7. Event Delegation: un singur listener pentru toate task-urile,
// inclusiv cele adăugate dinamic.
activeTasksList.addEventListener("click", async (event) => {

    if (event.target.matches(".btn-delete")) {
        const deleteButton = event.target;

        if (deleteButton.disabled) return;

        const taskID = deleteButton.getAttribute("data-testid").split("-")[2];
        const taskToDelete = deleteButton.closest(".task-item");

        // DELETE: indicăm operațiunea în curs și prevenim click-urile repetate.
        errorMessage.textContent = "";
        deleteButton.textContent = "Se sterge...";
        deleteButton.disabled = true;
        taskToDelete.style.opacity = "0.6";

        try {
            const response = await fetch(`${API_URL}/${taskID}`, {
                method: "DELETE"
            });

            if (!response.ok) {
                throw new Error("Nu am putut sterge task-ul");
            }

            // Eliminăm rândul din DOM doar după succesul cererii.
            taskToDelete.remove();

        } catch (error) {
            console.error("Nu am putut sterge task-ul", error);
            errorMessage.textContent = "Nu am putut sterge task-ul";

            // Restaurăm starea inițială dacă ștergerea eșuează.
            deleteButton.textContent = "Sterge";
            deleteButton.disabled = false;
            taskToDelete.style.opacity = "1";
        }
    }

    // Marcarea ca finalizat este momentan doar vizuală, fără PATCH la API.
    if (event.target.matches(".task-title")) {
        event.target.classList.toggle("completed");
    }
});


// 8. BONUS: Modul Chaos - Pop-up aleatoriu care interceptează testele UI!
const initChaosMode = () => {

    // Calculăm un timp aleatoriu de așteptare între 2000ms și 6000ms.
    const randomDelay = Math.floor(Math.random() * 4000) + 2000;

    setTimeout(() => {

        // Creăm elementul container (Overlay-ul).
        const modal = document.createElement("div");
        modal.className = "overlay-modal";
        modal.setAttribute("data-testid", "promo-overlay");

        // Injectăm cutia promoțională și butonul de închidere.
        modal.innerHTML = `
            <div class="promo-box">
                <h3>Ofertă Specială! 🚀</h3>
                <p>Fă upgrade la versiunea Premium pentru a adăuga task-uri nelimitate!</p>
                <button class="btn-close-promo" data-testid="close-promo-btn">Nu, mulțumesc</button>
            </div>
        `;

        // Atașăm evenimentul de închidere.
        const closeBtn = modal.querySelector(".btn-close-promo");

        closeBtn.addEventListener("click", () => {
            modal.remove();
        });

        // Atașăm modalul la finalul elementului body.
        document.body.appendChild(modal);

        console.warn(`[Chaos Mode] Promo modal a apărut după ${randomDelay}ms!`);

    }, randomDelay);
};


// 9. Inițializarea aplicației după înregistrarea listenerelor.
incarcaTaskuriInitiale();

// initChaosMode(); // Activăm ulterior pentru testele Playwright.
