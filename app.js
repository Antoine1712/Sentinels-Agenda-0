document.addEventListener('DOMContentLoaded', () => {
    const missionForm = document.getElementById('mission-form');
    const calendarEl = document.getElementById('calendar');
    
    // Cache de l'ID de la mission en cours de modification
    let currentMissionId = null;

    // Initialisation de FullCalendar
    const calendar = new FullCalendar.Calendar(calendarEl, {
        initialView: 'dayGridMonth',
        headerToolbar: {
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek'
        },
        locale: 'fr',
        editable: true,
        droppable: true,
        eventClick: (info) => {
            // Gère le clic sur un événement pour modifier/supprimer une mission
            const mission = info.event.extendedProps.missionData;
            currentMissionId = mission.id;

            // Remplir le formulaire avec les données de la mission
            document.getElementById('mission-title').value = mission.titre;
            document.getElementById('mission-date').value = mission.date;
            document.getElementById('menace-level').value = mission.niveauDeMenace;
            document.getElementById('mission-description').value = mission.description;
            document.getElementById('mission-status').value = mission.statut;

            // Changer le bouton de soumission en un bouton de mise à jour
            const submitButton = missionForm.querySelector('button[type="submit"]');
            submitButton.textContent = 'Mettre à jour la mission';
            
            // Ajouter un bouton de suppression
            let deleteButton = document.getElementById('delete-button');
            if (!deleteButton) {
                deleteButton = document.createElement('button');
                deleteButton.id = 'delete-button';
                deleteButton.textContent = 'Supprimer la mission';
                deleteButton.type = 'button';
                missionForm.appendChild(deleteButton);

                deleteButton.addEventListener('click', async () => {
                    const confirmDelete = confirm('Êtes-vous sûr de vouloir supprimer cette mission ?');
                    if (confirmDelete) {
                        try {
                            const response = await fetch(`http://localhost:3000/api/missions/${currentMissionId}`, {
                                method: 'DELETE'
                            });
                            if (response.ok) {
                                console.log('Mission supprimée avec succès.');
                                fetchAndDisplayMissions();
                                resetForm();
                            } else {
                                console.error('Erreur lors de la suppression.');
                            }
                        } catch (error) {
                            console.error('Erreur réseau :', error);
                        }
                    }
                });
            }
        }
    });
    calendar.render();

    // Fonction pour récupérer et afficher les missions dans le calendrier
    const fetchAndDisplayMissions = async () => {
        try {
            const response = await fetch('http://localhost:3000/api/missions');
            const missions = await response.json();

            // Transforme les données des missions pour qu'elles soient compatibles avec FullCalendar
            const events = missions.map(mission => ({
                id: mission.id,
                title: `${mission.titre} (Menace: ${mission.niveauDeMenace})`,
                start: mission.date,
                color: getMenaceColor(mission.niveauDeMenace),
                extendedProps: {
                    missionData: mission // Permet de stocker toutes les données de la mission pour la modification
                }
            }));

            calendar.removeAllEvents();
            calendar.addEventSource(events);
        } catch (error) {
            console.error('Erreur lors de la récupération des missions :', error);
        }
    };

    // Fonction utilitaire pour obtenir la couleur de l'événement en fonction du niveau de menace
    const getMenaceColor = (level) => {
        if (level <= 3) return '#4CAF50';
        if (level <= 6) return '#FFC107';
        if (level <= 9) return '#FF5722';
        if (level <= 12) return '#F44336';
        return '#000000';
    };

    // Fonction de réinitialisation du formulaire
    const resetForm = () => {
        missionForm.reset();
        currentMissionId = null;
        const submitButton = missionForm.querySelector('button[type="submit"]');
        submitButton.textContent = 'Sauvegarder la mission';
        const deleteButton = document.getElementById('delete-button');
        if (deleteButton) {
            deleteButton.remove();
        }
    };

    // Gère la soumission du formulaire (création ou mise à jour)
    missionForm.addEventListener('submit', async (e) => {
        e.preventDefault();

        const missionData = {
            titre: document.getElementById('mission-title').value,
            date: document.getElementById('mission-date').value,
            niveauDeMenace: parseInt(document.getElementById('menace-level').value),
            description: document.getElementById('mission-description').value,
            statut: document.getElementById('mission-status').value
        };

        try {
            if (currentMissionId) {
                // Mise à jour (requête PUT)
                const response = await fetch(`http://localhost:3000/api/missions/${currentMissionId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(missionData)
                });
                if (response.ok) {
                    console.log('Mission mise à jour avec succès.');
                }
            } else {
                // Création (requête POST)
                const response = await fetch('http://localhost:3000/api/missions', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(missionData)
                });
                if (response.ok) {
                    console.log('Mission créée avec succès.');
                }
            }
            fetchAndDisplayMissions();
            resetForm();
        } catch (error) {
            console.error('Erreur réseau :', error);
        }
    });

    // On récupère et affiche les missions dès le chargement de la page
    fetchAndDisplayMissions();
});