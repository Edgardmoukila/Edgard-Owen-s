/**
 * APP.JS - Logique centralisée
 */

// --- CHARGEMENT INITIAL ---
window.onload = function() {
    initData();
    refreshStats();
    if(document.getElementById('dogGrid')) displayDogsList();
    
    // Changement 3 : Si on vient du dashboard pour ajouter un chien
    const params = new URLSearchParams(window.location.search);
    if(params.get('action') === 'ajouter' && document.getElementById('formulaire-section')) {
        document.getElementById('formulaire-section').scrollIntoView();
    }
};

// Vérifie si les clés existent dans le LocalStorage
function initData() {
    if (!localStorage.getItem('dogsDB')) localStorage.setItem('dogsDB', JSON.stringify([]));
    if (!localStorage.getItem('porteesDB')) localStorage.setItem('porteesDB', JSON.stringify([]));
}

// --- CHANGEMENT 4 : STATISTIQUES DYNAMIQUES ---
function refreshStats() {
    const dogs = JSON.parse(localStorage.getItem('dogsDB')) || [];
    const portees = JSON.parse(localStorage.getItem('porteesDB')) || [];

    if(document.getElementById('count-chiens')) document.getElementById('count-chiens').innerText = dogs.length;
    if(document.getElementById('count-portees')) document.getElementById('count-portees').innerText = portees.length;
    
    // Calcul des vaccins (ceux marqués "Non vacciné")
    const aVacciner = dogs.filter(d => d.sante === "Non vacciné").length;
    if(document.getElementById('count-vaccins')) document.getElementById('count-vaccins').innerText = aVacciner;
}

// --- CHANGEMENT 1 : LISTES INTERACTIVES DU DASHBOARD ---
function showQuickList(type) {
    const container = document.getElementById('quick-list-container');
    const title = document.getElementById('quick-list-title');
    const content = document.getElementById('quick-list-content');
    const dogs = JSON.parse(localStorage.getItem('dogsDB')) || [];

    container.style.display = 'block';
    content.innerHTML = "";

    if(type === 'chiens') {
        title.innerText = "Liste des Chiens";
        dogs.forEach(d => {
            content.innerHTML += `<li style="padding:10px; border-bottom:1px solid #334155;">🐕 ${d.nom} - ${d.race} (${d.sexe})</li>`;
        });
    } 
    else if(type === 'vaccins') {
        title.innerText = "Chiens à vacciner";
        const nonVaccines = dogs.filter(d => d.sante === "Non vacciné");
        nonVaccines.forEach(d => {
            content.innerHTML += `<li style="padding:10px; border-bottom:1px solid #334155; color:#ef4444;">⚠️ ${d.nom} (Non vacciné)</li>`;
        });
    }
    // Idem pour chiots et portées...
}

// --- CHANGEMENT 2 : ENREGISTREMENT DU CHIEN ---
function processSaveDog() {
    const photoInput = document.getElementById('dogPhoto');
    const reader = new FileReader();

    reader.onload = function(e) {
        const newDog = {
            id: Date.now(),
            nom: document.getElementById('dogName').value,
            age: document.getElementById('dogAge').value,
            race: document.getElementById('dogRaceDetail').value,
            sexe: document.getElementById('dogGender').value,
            poids: document.getElementById('dogWeight').value,
            sante: document.getElementById('dogHealth').value,
            note: document.getElementById('dogNote').value,
            photo: e.target.result
        };

        let db = JSON.parse(localStorage.getItem('dogsDB'));
        db.push(newDog);
        localStorage.setItem('dogsDB', JSON.stringify(db));
        alert("Chien enregistré avec succès !");
        location.reload();
    };

    if(photoInput.files[0]) {
        reader.readAsDataURL(photoInput.files[0]);
    } else {
        alert("Veuillez choisir une photo.");
    }
}

// Affichage des cartes sur chiens.html
function displayDogsList() {
    const grid = document.getElementById('dogGrid');
    const dogs = JSON.parse(localStorage.getItem('dogsDB')) || [];
    grid.innerHTML = "";
    dogs.forEach(d => {
        grid.innerHTML += `
            <div class="dog-card">
                <img src="${d.photo}" style="width:100%; height:200px; object-fit:cover;">
                <div style="padding:15px;">
                    <h3>${d.nom}</h3>
                    <p>Race: ${d.race}</p>
                    <p>Santé: ${d.sante}</p>
                    <button class="btn" style="background:#ef4444" onclick="deleteDog(${d.id})">Supprimer</button>
                </div>
            </div>`;
    });
}

function deleteDog(id) {
    let db = JSON.parse(localStorage.getItem('dogsDB'));
    db = db.filter(d => d.id !== id);
    localStorage.setItem('dogsDB', JSON.stringify(db));
    location.reload();
}

/**
 * GESTION DES PORTÉES (portees.html)
 */

// 1. Sauvegarder la saillie
function saveSaillie() {
    const mere = document.getElementById('p_mere').value;
    const pere = document.getElementById('p_pere').value;
    const date = document.getElementById('p_date_saillie').value;
    const statut = document.getElementById('p_statut').value;

    if (!mere || !pere || !date) {
        alert("Veuillez remplir les noms des parents et la date.");
        return;
    }

    const newPortee = {
        id: Date.now(),
        mere: mere,
        pere: pere,
        dateSaillie: date,
        statut: statut, // 'Gestation' ou 'Attente'
        details: "Saillie enregistrée le " + date,
        terminee: false
    };

    let portees = JSON.parse(localStorage.getItem('porteesDB')) || [];
    portees.push(newPortee);
    localStorage.setItem('porteesDB', JSON.stringify(portees));
    
    alert("Saillie enregistrée !");
    location.reload();
}

// 2. Afficher les portées
function displayPortees() {
    const gestationContainer = document.getElementById('gestation-list');
    const historiqueContainer = document.getElementById('historique-list');
    if (!gestationContainer) return; // Sécurité si on n'est pas sur la bonne page

    const portees = JSON.parse(localStorage.getItem('porteesDB')) || [];
    gestationContainer.innerHTML = "";
    historiqueContainer.innerHTML = "";

    portees.forEach(p => {
        const dateObj = new Date(p.dateSaillie);
        const dateLocale = dateObj.toLocaleDateString('fr-FR');

        if (!p.terminee) {
            // Affichage dans Gestations & Attentes
            gestationContainer.innerHTML += `
                <div style="background: #111827; padding: 20px; border-radius: 12px; border-left: 5px solid #f59e0b;">
                    <h3 style="margin-top:0;">${p.mere} x ${p.pere}</h3>
                    <p>📅 Saillie le : ${dateLocale}</p>
                    <p>Status : <strong>${p.statut}</strong></p>
                    <button class="btn" onclick="clorePortee(${p.id})">Marquer comme née</button>
                </div>`;
        } else {
            // Affichage dans l'Historique
            historiqueContainer.innerHTML += `
                <div style="padding: 15px; border-bottom: 1px solid #334155; display: flex; justify-content: space-between; align-items: center;">
                    <div>
                        <strong>Mère : ${p.mere} | Père : ${p.pere}</strong><br>
                        <span style="font-size: 0.8rem; color: #94a3b8;">Portée du ${dateLocale}</span>
                    </div>
                    <button class="btn" onclick="alert('Détails : ${p.details}')">Consulter détails</button>
                </div>`;
        }
    });
}

// 3. Clore une portée (quand les chiots sont nés)
function clorePortee(id) {
    let portees = JSON.parse(localStorage.getItem('porteesDB'));
    const index = portees.findIndex(p => p.id === id);
    
    const nbChiots = prompt("Combien de chiots sont nés ?");
    if (nbChiots !== null) {
        portees[index].terminee = true;
        portees[index].nombre = nbChiots;
        portees[index].details = `Naissance de ${nbChiots} chiots.`;
        localStorage.setItem('porteesDB', JSON.stringify(portees));
        location.reload();
    }
}

// N'oublie pas de mettre à jour la fonction window.onload dans app.js
// pour qu'elle appelle displayPortees()
const originalOnload = window.onload;
window.onload = function() {
    if (originalOnload) originalOnload();
    displayPortees();
};