
const socket = io();

socket.on('courseCreated', data => {
    const container = document.getElementById('notifications');

    if (!container) return;

    const notification = document.createElement('div');
    notification.className = 'notification';

    const title = document.createElement('strong');
    title.textContent = 'Добавлен новый курс: ' + data.title;

    const teacher = document.createElement('p');
    teacher.textContent = 'Преподаватель: ' + data.teacherName;

    const time = document.createElement('small');
    time.textContent = data.createdAt;

    const closeButton = document.createElement('button');
    closeButton.type = 'button';
    closeButton.textContent = '×';
    closeButton.className = 'notification-close';

    closeButton.addEventListener('click', () => {
        notification.remove();
    });

    notification.append(
        title,
        teacher,
        time,
        closeButton
    );

    container.appendChild(notification);

    setTimeout(() => {
        notification.remove();
    }, 7000);
});
