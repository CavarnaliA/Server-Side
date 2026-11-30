const socket = io();

// Получение уведомления о новой тренировке

socket.on('newWorkout', function(data) {

    const container = document.getElementById('notifications');

    const notification = document.createElement('div');

    notification.className = 'notification';


    const title = document.createElement('h3');

    title.textContent = 'Добавлена новая тренировка';


    const workoutName = document.createElement('p');

    workoutName.textContent = data.title;


    const adminName = document.createElement('p');

    adminName.textContent = 'Добавил: ' + data.admin;


    const date = document.createElement('p');

    date.textContent = data.createdAt;


    const closeButton = document.createElement('button');

    closeButton.textContent = 'Закрыть';


    closeButton.addEventListener('click', function() {

        notification.remove();

    });


    notification.append(
        title,
        workoutName,
        adminName,
        date,
        closeButton
    );


    container.appendChild(notification);


    // Автоматическое закрытие через 8 секунд

    setTimeout(function() {

        notification.remove();

    }, 8000);

});