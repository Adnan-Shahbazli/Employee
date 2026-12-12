# Employee 🖥️

[![Play Online](https://img.shields.io/badge/▶_PLAY_ONLINE-Launch_in_Browser-2ea44f?style=for-the-badge)](https://adnan-shahbazli.github.io/Employee/)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)

**[🇬🇧 English](#english)** | **[🇷🇺 Русский](#русский)**

---

## 🇬🇧 English

**Employee** is a browser-based retro desktop thriller and mystery game set in **Doors 96 OS** (April 1997), built from scratch with vanilla JavaScript, HTML5, and CSS3. 

Step into the shoes of Artem, a newly hired logistics operator at *Doors Logistics*. Log into your workstation, cross-check incoming freight orders, spot forged documents, use the command-line terminal, and uncover what is really happening behind the CRT screen.

### ✨ Key Features
* **Simulated Doors 96 OS:** Interactive 1997 desktop environment featuring a Start menu, window management, real-time clock, and customizable wallpapers.
* **Authentic CRT & Audio Settings:** Customize scanlines, scanline speed, curved glass distortion, background music, and retro UI sound effects in real time.
* **Interactive Workstation Apps:**
  * **Mail96:** Receive client shipments and approve or reject orders based on 6 verification fields (*weight, route, client name, cargo type, access code, and seal number*).
  * **CargoData 96:** Verify active waybills against the online freight database (up to 3 mistakes allowed per shift).
  * **MS-DOS Terminal v1.0:** Run console commands (`help`) and enter hidden system codes.
  * **Doors Web Explorer 1.0:** Browse the internal *Doors Logistics* intranet.
* **Multi-Day Narrative & Bilingual UI:** Progress through shifts with branching events and switch seamlessly between **English** and **Russian** in system settings.
* **Zero Dependencies:** Built purely with vanilla JavaScript, HTML5, and CSS3 — runs directly in any modern browser without installation.

### 🗂️ Project Structure
* `index.html` — Main desktop layout, windows, and UI structure
* `src/desktop/main.js` — Core OS simulation, order validation logic, terminal commands, and narrative progression
* `src/desktop/clock.js` — In-game system clock module
* `styles/desktop.css` — Doors 96 window styling and desktop themes
* `styles/crt_effects.css` — Scanlines and curved CRT monitor visual effects
* `assets/` — Retro fonts, icons, wallpapers, and sound effects

---

## 🇷🇺 Русский

**Employee** — это браузерный ретро-триллер и симулятор рабочего стола в атмосфере операционной системы **Doors 96** (апрель 1997 года), написанный с нуля на чистом JavaScript, HTML5 и CSS3.

Вы играете за Артёма — нового оператора логистики в компании *Doors Logistics*. Входите в систему, сверяйте входящие заявки на грузоперевозки с базой данных, выявляйте поддельные накладные, работайте в терминале MS-DOS и раскройте тайну, скрытую за ЭЛТ-монитором.

### ✨ Основные особенности
* **Симуляция ОС Doors 96:** Полноценный рабочий стол 1997 года с меню «Пуск», управлением окнами, системными часами и сменой обоев.
* **Настройка ЭЛТ-экрана (CRT) и звука:** Регулировка полос сканирования (scanlines), их скорости, эффекта выгнутого стекла, фоновой музыки и системных звуков прямо в настройках ОС.
* **Рабочие приложения:**
  * **Mail96:** Приём заявок и вынесение решений (оформить или отклонить груз по 6 критериям: *вес, маршрут, имя заказчика, тип груза, код допуска, номер пломбы*).
  * **CargoData 96:** Сверка активных накладных с онлайн-базой грузоперевозок (допускается не более 3 ошибок за смену).
  * **MS-DOS Terminal v1.0:** Консоль с поддержкой команд (`help`) и вводом секретных системных кодов.
  * **Doors Web Explorer 1.0:** Внутренний корпоративный браузер сети *Doors Logistics*.
* **Сюжет на несколько смен и два языка:** Развитие истории от дня к дню и мгновенное переключение языка интерфейса (**Русский / English**) в настройках системы.
* **Без сторонних зависимостей:** Написано на чистом JavaScript, HTML5 и CSS3 — запускается прямо в браузере без скачивания.

### 🗂️ Структура проекта
* `index.html` — Разметка рабочего стола, окон и интерфейса приложений
* `src/desktop/main.js` — Логика работы ОС, проверка накладных, команды терминала и сюжетные события
* `src/desktop/clock.js` — Модуль внутриигровых системных часов
* `styles/desktop.css` — Стилизация окон и тем оформления Doors 96
* `styles/crt_effects.css` — Визуальные эффекты ЭЛТ-монитора и полос сканирования
* `assets/` — Шрифты, иконки, фоны рабочего стола и звуковые эффекты
