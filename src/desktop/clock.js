function updateClock() {
    const clockElement = document.getElementById('clock');
    if (!clockElement) return;

    const now = new Date();
    
    // Получаем часы и минуты с ПК
    let hours = now.getHours();
    let minutes = now.getMinutes();

    // Добавляем ноль впереди, если число меньше 10 (например, "09" вместо "9")
    hours = hours < 10 ? '0' + hours : hours;
    minutes = minutes < 10 ? '0' + minutes : minutes;

    // Выводим время в формате ЧЧ:ММ
    clockElement.textContent = `${hours}:${minutes}`;
}

// Запускаем сразу при загрузке страницы
updateClock();

// Обновляем каждые 1000 миллисекунд (каждую секунду)
setInterval(updateClock, 1000);