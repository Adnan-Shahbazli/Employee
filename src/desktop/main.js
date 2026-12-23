document.addEventListener('DOMContentLoaded', () => {

    // ==========================================
    // 0. РЕЖИМ ОТЛАДКИ (ФЛАГ ДЛЯ БЫСТРОГО ТЕСТИРОВАНИЯ)
    // ==========================================
    const DEBUG_SKIP_SHIFT_CHECK = false;

    // ==========================================
    // 1. СОХРАНЕНИЕ И СОСТОЯНИЕ ИГРЫ (ДНИ)
    // ==========================================
    let gameState = {
        currentDay: 1,
        date: "11.04.1997",
        completedDays: 0,
        code308Entered: false,
        supervisorHintShown: false,
        day4Confessed: false,
        day4PcHacked: false,
        day3ReportedSpoofedEmail: false,
        day5PcTransferred: false,
        hackerHelped: false,
        day5EvidenceCleaned: false,
        day5Caught: false,
        day7EvidenceCleaned: false,
        day14Cleared: false,
        day6HackerTookOver: false,
        day6TaskComplete: false,
        day6ShiftComplete: false,
        day16GlitchShown: false,
        day19BlueScreenShown: false,
        finaleOutcome: null,
        finaleSuccess: false
    };

    function loadSavedGame() {
        const saved = localStorage.getItem('doors96_save');
        if (saved) {
            try {
                gameState = JSON.parse(saved);
                if (typeof gameState.code308Entered === 'undefined') {
                    gameState.code308Entered = false;
                }
                if (typeof gameState.supervisorHintShown === 'undefined') {
                    gameState.supervisorHintShown = false;
                }
                if (typeof gameState.day4Confessed === 'undefined') {
                    gameState.day4Confessed = false;
                }
                if (typeof gameState.day4PcHacked === 'undefined') {
                    gameState.day4PcHacked = false;
                }
                if (typeof gameState.day3ReportedSpoofedEmail === 'undefined') {
                    gameState.day3ReportedSpoofedEmail = false;
                }
                if (typeof gameState.day5PcTransferred === 'undefined') {
                    gameState.day5PcTransferred = false;
                }
                if (typeof gameState.hackerHelped === 'undefined') {
                    gameState.hackerHelped = false;
                }
                if (typeof gameState.day5EvidenceCleaned === 'undefined') {
                    gameState.day5EvidenceCleaned = false;
                }
                if (typeof gameState.day5Caught === 'undefined') {
                    gameState.day5Caught = false;
                }
                if (typeof gameState.day7EvidenceCleaned === 'undefined') {
                    gameState.day7EvidenceCleaned = false;
                }
                if (typeof gameState.day14Cleared === 'undefined') {
                    gameState.day14Cleared = false;
                }
                if (typeof gameState.day6HackerTookOver === 'undefined') {
                    gameState.day6HackerTookOver = false;
                }
                if (typeof gameState.day6TaskComplete === 'undefined') {
                    gameState.day6TaskComplete = false;
                }
                if (typeof gameState.day6ShiftComplete === 'undefined') {
                    gameState.day6ShiftComplete = false;
                }
                if (typeof gameState.day16GlitchShown === 'undefined') {
                    gameState.day16GlitchShown = false;
                }
                if (typeof gameState.day19BlueScreenShown === 'undefined') {
                    gameState.day19BlueScreenShown = false;
                }
                if (typeof gameState.finaleOutcome === 'undefined') {
                    gameState.finaleOutcome = null;
                }
                if (typeof gameState.finaleSuccess === 'undefined') {
                    gameState.finaleSuccess = false;
                }
            } catch (e) {
                console.error("Ошибка чтения сохранения", e);
            }
        }
    }

    function autoSaveNextDay() {
        gameState.completedDays += 1;
        if (gameState.currentDay === 7) {
            gameState.currentDay = 14;
            gameState.completedDays += 6;
        } else {
            gameState.currentDay += 1;
        }
        gameState.date = `${10 + gameState.currentDay}.04.1997`;
        localStorage.setItem('doors96_save', JSON.stringify(gameState));
    }

    window.resetGameProgress = function() {
        localStorage.removeItem('doors96_save');
        gameState = {
            currentDay: 1,
            date: "11.04.1997",
            completedDays: 0,
            code308Entered: false,
            supervisorHintShown: false,
            day4Confessed: false,
            day4PcHacked: false,
            day3ReportedSpoofedEmail: false,
            day5PcTransferred: false,
            hackerHelped: false,
            day5EvidenceCleaned: false,
            day5Caught: false,
            day7EvidenceCleaned: false,
            day14Cleared: false,
            day6HackerTookOver: false,
            day6TaskComplete: false,
            day6ShiftComplete: false,
            day16GlitchShown: false,
            day19BlueScreenShown: false,
            finaleOutcome: null,
            finaleSuccess: false
        };
        alert(currentLang === 'ru' ? 'Прогресс сброшен на День 1!' : 'Progress reset to Day 1!');
        location.reload();
    };

    loadSavedGame();

    // ==========================================
    // 2. БАЗА ЗАЯВОК И СЮЖЕТНЫХ СОБЫТИЙ ПО ДНЯМ
    // ==========================================
    let operatorErrors = 0;
    let completedOrdersCount = 0;
    let isShiftFullyCompleted = false;
    let day3CompletionMailScheduled = false;
    let activeEvidenceCleanup = null;
    let evidenceCleanupTimer = null;
    let selectedMail = null;
    let activeMails = [];

    const generatedOrderNames = [
        { ru: "Андрей Волков", en: "Andrew Cole" },
        { ru: "Мария Соколова", en: "Maria Bennett" },
        { ru: "Денис Крылов", en: "Dennis Reed" },
        { ru: "Ольга Васильева", en: "Olivia Hayes" },
        { ru: "Павел Соколов", en: "Paul Morgan" },
        { ru: "Елена Морозова", en: "Helen Brooks" },
        { ru: "Игорь Белов", en: "Eric Bailey" },
        { ru: "Наталья Ковалева", en: "Natalie Foster" },
        { ru: "Сергей Кравцов", en: "Samuel Price" },
        { ru: "Анна Белова", en: "Anna Cooper" },
        { ru: "Михаил Жуков", en: "Michael Ward" },
        { ru: "Светлана Егорова", en: "Sarah Hughes" }
    ];
    const generatedOrderCargo = [
        { ru: "Керамическая плитка", en: "Ceramic Tiles" },
        { ru: "Кофейные зёрна", en: "Coffee Beans" },
        { ru: "Офисная бумага", en: "Office Paper" },
        { ru: "Запасные части", en: "Spare Parts" },
        { ru: "Стеклянная посуда", en: "Glassware" },
        { ru: "Детали для велосипедов", en: "Bicycle Parts" },
        { ru: "Консервированные продукты", en: "Canned Goods" },
        { ru: "Текстильные рулоны", en: "Textile Rolls" },
        { ru: "Печатные материалы", en: "Printed Materials" },
        { ru: "Лабораторные принадлежности", en: "Laboratory Supplies" },
        { ru: "Садовый инструмент", en: "Garden Tools" },
        { ru: "Радиодетали", en: "Radio Components" }
    ];
    const generatedOrderRoutes = [
        { ru: "Москва -> Тверь", en: "Seattle, WA -> Portland, OR" },
        { ru: "Казань -> Самара", en: "Boston, MA -> New York, NY" },
        { ru: "Рязань -> Тула", en: "Chicago, IL -> Indianapolis, IN" },
        { ru: "Пермь -> Киров", en: "Denver, CO -> Salt Lake City, UT" },
        { ru: "Воронеж -> Липецк", en: "Atlanta, GA -> Charlotte, NC" },
        { ru: "Калуга -> Москва", en: "Phoenix, AZ -> Las Vegas, NV" },
        { ru: "Ярославль -> Кострома", en: "Dallas, TX -> Austin, TX" },
        { ru: "Саратов -> Волгоград", en: "Detroit, MI -> Cleveland, OH" },
        { ru: "Нижний Новгород -> Казань", en: "Philadelphia, PA -> Baltimore, MD" },
        { ru: "Ростов -> Краснодар", en: "Miami, FL -> Jacksonville, FL" },
        { ru: "Тула -> Орёл", en: "St. Louis, MO -> Kansas City, MO" },
        { ru: "Вологда -> Архангельск", en: "Minneapolis, MN -> Milwaukee, WI" }
    ];
    const generatedMemeOrders = [
        {
            subject: { ru: "Заявка #404: потерянный груз", en: "Request #404: Missing Cargo" },
            cargo: { ru: "Пустые коробки с надписью «Груз не найден»", en: "Empty boxes marked “Cargo Not Found”" },
            description: {
                ru: "Отправитель утверждает, что пустота упакована отдельно. Пересчитать коробки, не содержимое.",
                en: "The sender insists the emptiness is packed separately. Count the boxes, not the contents."
            }
        },
        {
            subject: { ru: "Срочная поставка для ночной смены", en: "Urgent Shipment for the Night Shift" },
            cargo: { ru: "Кофейные кружки «Не трогать до понедельника»", en: "Coffee mugs marked “Do Not Touch Until Monday”" },
            description: {
                ru: "Очень срочно. По словам склада, кофе в комплект не входит. Склад просит перепроверить.",
                en: "Urgent. Warehouse says the coffee is not included. Warehouse asks that this be verified."
            }
        },
        {
            subject: { ru: "Запчасти для мышей", en: "Mouse Parts Shipment" },
            cargo: { ru: "Шарики для механических мышей", en: "Replacement balls for mechanical mice" },
            description: {
                ru: "Не смешивать с обычными шариками. Получатель просит не объяснять, почему это срочно.",
                en: "Do not mix with marbles. The recipient asks that nobody question the urgency."
            }
        }
    ];
    const usRoutesByOrigin = {
        "Tver": "Boston, MA -> Albany, NY",
        "Novgorod": "Portland, ME -> Burlington, VT",
        "Kaluga": "Denver, CO -> Colorado Springs, CO",
        "Vologda": "Seattle, WA -> Spokane, WA",
        "Murmansk": "Minneapolis, MN -> Fargo, ND",
        "Cherepovets": "Chicago, IL -> Indianapolis, IN",
        "Tula": "Boise, ID -> Salt Lake City, UT",
        "Kostroma": "Pittsburgh, PA -> Columbus, OH",
        "Vladimir": "Richmond, VA -> Raleigh, NC",
        "Nizhny Novgorod": "Philadelphia, PA -> Baltimore, MD",
        "Perm": "Austin, TX -> Oklahoma City, OK",
        "Ivanovo": "Cleveland, OH -> Detroit, MI",
        "Rostov": "Miami, FL -> Jacksonville, FL",
        "Voronezh": "Charlotte, NC -> Atlanta, GA",
        "Lipetsk": "Indianapolis, IN -> St. Louis, MO",
        "Tambov": "Columbus, OH -> Louisville, KY",
        "Berezniki": "Salt Lake City, UT -> Boise, ID",
        "Samara": "Dallas, TX -> Houston, TX",
        "Saratov": "Houston, TX -> New Orleans, LA",
        "Moscow": "New York, NY -> Boston, MA",
        "Krasnodar": "Tampa, FL -> Orlando, FL",
        "Yaroslavl": "Nashville, TN -> Memphis, TN",
        "Ryazan": "Omaha, NE -> Des Moines, IA",
        "Kazan": "Kansas City, MO -> St. Louis, MO",
        "Kirov": "Phoenix, AZ -> Tucson, AZ",
        "Oryol": "Cincinnati, OH -> Lexington, KY",
        "Arkhangelsk": "Milwaukee, WI -> Minneapolis, MN",
        "Volgograd": "San Antonio, TX -> Dallas, TX"
    };

    function getEnglishUSRoute(route) {
        if (route && typeof route === 'object') return route.en || route.ru;
        if (typeof route !== 'string' || !route || isMissingOrderValue(route)) return route;
        if (/\b[A-Z]{2}\s*->/.test(route)) return route;
        const origin = route.split(/\s*->\s*/)[0].trim();
        return usRoutesByOrigin[origin] || route;
    }

    function replaceOrderField(text, labels, value) {
        const expression = new RegExp(`^(${labels.join('|')}):.*$`, 'mi');
        const line = `${labels[0]}: ${value}`;
        return expression.test(text) ? text.replace(expression, line) : `${text.trimEnd()}\n${line}`;
    }

    function isMissingOrderValue(value) {
        return typeof value === 'string' &&
            (value.includes('MISSING') || value.includes('НЕ УКАЗАНО') || value.includes('NOT PROVIDED'));
    }

    function makeGeneratedOrder(source, day, index) {
        const mail = JSON.parse(JSON.stringify(source));
        const name = generatedOrderNames[(day * 3 + index * 5) % generatedOrderNames.length];
        const cargo = generatedOrderCargo[(day * 5 + index * 7) % generatedOrderCargo.length];
        const route = generatedOrderRoutes[(day * 5 + index) % generatedOrderRoutes.length];
        const weight = 450 + ((day * 173 + index * 293) % 7200);
        const nameMissing = isMissingOrderValue(source.cargoData && source.cargoData.name);
        const weightMissing = isMissingOrderValue(source.cargoData && source.cargoData.weight);
        const routeMissing = isMissingOrderValue(source.cargoData && source.cargoData.route);
        const data = mail.cargoData || {};
        const permitCode = `D-${day}${index + 1}-${String((day * 13 + index * 7) % 90 + 10)}`;
        const sealNumber = `PL-${day}${index + 1}-${String((day * 17 + index * 11) % 90 + 10)}`;
        const emailPermit = source.missingField === 'permit'
            ? `${permitCode.slice(0, -1)}${(Number(permitCode.slice(-1)) + 1) % 10}`
            : permitCode;
        const emailSeal = source.missingField === 'seal'
            ? `${sealNumber.slice(0, -1)}${(Number(sealNumber.slice(-1)) + 1) % 10}`
            : sealNumber;
        const emailWeight = source.missingField === 'weight' && !weightMissing ? weight + 125 : weight;
        const emailName = nameMissing ? "[НЕ УКАЗАНО / NOT PROVIDED]" : name.ru;
        const emailNameEn = nameMissing ? "[NOT PROVIDED]" : name.en;
        const emailWeightRu = weightMissing ? "[НЕ УКАЗАНО / MISSING]" : `${emailWeight} кг`;
        const emailWeightEn = weightMissing ? "[MISSING]" : `${emailWeight} kg`;
        const emailRouteRu = routeMissing ? "[НЕ УКАЗАНО / MISSING]" : route.ru;
        const emailRouteEn = routeMissing ? "[MISSING]" : route.en;
        const emailPermitRu = source.missingField === 'permit' ? emailPermit : permitCode;
        const emailSealRu = source.missingField === 'seal' ? emailSeal : sealNumber;

        mail.text.ru = replaceOrderField(mail.text.ru, ['Имя', 'Name'], emailName);
        mail.text.ru = replaceOrderField(mail.text.ru, ['Груз', 'Cargo'], cargo.ru);
        mail.text.ru = replaceOrderField(mail.text.ru, ['Вес', 'Weight'], emailWeightRu);
        mail.text.ru = replaceOrderField(mail.text.ru, ['Маршрут', 'Route'], emailRouteRu);
        mail.text.ru = replaceOrderField(mail.text.ru, ['Код допуска', 'Permit code'], emailPermitRu);
        mail.text.ru = replaceOrderField(mail.text.ru, ['Номер пломбы', 'Seal number'], emailSealRu);
        mail.text.en = replaceOrderField(mail.text.en, ['Name', 'Имя'], emailNameEn);
        mail.text.en = replaceOrderField(mail.text.en, ['Cargo', 'Груз'], cargo.en);
        mail.text.en = replaceOrderField(mail.text.en, ['Weight', 'Вес'], emailWeightEn);
        mail.text.en = replaceOrderField(mail.text.en, ['Route', 'Маршрут'], emailRouteEn);
        mail.text.en = replaceOrderField(mail.text.en, ['Permit code', 'Код допуска'], emailPermit);
        mail.text.en = replaceOrderField(mail.text.en, ['Seal number', 'Номер пломбы'], emailSeal);
        mail.subject = {
            ru: `Заявка #${day}${String(index + 1).padStart(2, '0')} — ${cargo.ru}`,
            en: `Request #${day}${String(index + 1).padStart(2, '0')} — ${cargo.en}`
        };
        mail.cargoData = {
            name: nameMissing ? "[НЕ УКАЗАНО / MISSING]" : name,
            cargo,
            weight: weightMissing ? "[НЕ УКАЗАНО / MISSING]" : `${weight} kg`,
            route: routeMissing ? "[НЕ УКАЗАНО / MISSING]" : route,
            permitCode,
            sealNumber
        };
        mail.id = day * 100 + index + 10;
        mail.sender = `freight${day}${index + 1}@doors.net`;
        mail.processed = false;
        mail.isRead = false;
        mail.delay = 5000 + index * 7000;
        return mail;
    }

    function makeMemeOrder(day, index) {
        const joke = generatedMemeOrders[(day + index) % generatedMemeOrders.length];
        const name = generatedOrderNames[(day + index * 2) % generatedOrderNames.length];
        const route = generatedOrderRoutes[(day * 5 + index) % generatedOrderRoutes.length];
        const weight = 12 + day * 3;
        const orderNumber = `${day}${String(index + 1).padStart(2, '0')}`;
        return {
            id: day * 100 + index + 10,
            sender: `warehouse${day}@doors.net`,
            subject: joke.subject,
            text: {
                ru: `${joke.description.ru}\nИмя: ${name.ru}\nГруз: ${joke.cargo.ru}\nВес: ${weight} кг\nМаршрут: ${route.ru}\nКод допуска: D-${orderNumber}-17\nНомер пломбы: PL-${orderNumber}-04`,
                en: `${joke.description.en}\nName: ${name.en}\nCargo: ${joke.cargo.en}\nWeight: ${weight} kg\nRoute: ${route.en}\nPermit code: D-${orderNumber}-17\nSeal number: PL-${orderNumber}-04`
            },
            isValid: true,
            missingField: null,
            cargoData: {
                name,
                cargo: joke.cargo,
                weight: `${weight} kg`,
                route,
                permitCode: `D-${orderNumber}-17`,
                sealNumber: `PL-${orderNumber}-04`
            },
            isRead: false,
            processed: false,
            delay: 5000 + index * 7000
        };
    }

    const daysData = {
        1: {
            date: "11.04.1997",
            totalOrders: 4,
            mails: [
                {
                    id: 0,
                    sender: "supervisor@doors.net",
                    subject: { ru: "Инструкция оператору смены", en: "Shift Operator Instructions" },
                    text: {
                        ru: "Приветствую в Doors Logistics!\n\nТвоя задача — принимать и сверять заявки на грузы в Mail96.\n\nКаждая правильная заявка ДОЛЖНА содержать:\n1. Имя заказчика\n2. Тип груза\n3. Вес груза\n4. Маршрут (Откуда -> Куда)\n\nВнимание: Внимательно сверяй данные из письма с информацией в CargoData 96. Если веса или другие данные различаются — отклоняй заявку по причине несоответствия!\n\nНе допускай ошибок! При 3 ошибках смена блокируется.",
                        en: "Welcome to Doors Logistics!\n\nYour task is to process and verify cargo requests in Mail96.\n\nEvery valid request MUST include:\n1. Customer Name\n2. Cargo Type\n3. Weight\n4. Route (Origin -> Destination)\n\nAttention: Carefully cross-check the details from the email with CargoData 96. If weights or other data mismatch — reject the request due to mismatch!\n\nAvoid mistakes! 3 errors will lock the system."
                    },
                    isInstruction: true,
                    isRead: false
                },
                {
                    id: 1,
                    sender: "logistics_nord@doors.net",
                    subject: { ru: "Заявка на перевозку #101", en: "Cargo Request #101" },
                    text: {
                        ru: "Здравствуйте! Нужно перевезти груз.\nИмя: Виктор Громов\nГруз: Стальные трубы\nВес: 1200 кг\nМаршрут: Тверь -> Москва\nОписание: Срочная доставка до склада №3.",
                        en: "Hello! We need to transport cargo.\nName: Victor Gromov\nCargo: Steel Pipes\nWeight: 1200 kg\nRoute: Tver -> Moscow\nDescription: Urgent delivery to Warehouse #3."
                    },
                    isValid: true,
                    missingField: null,
                    cargoData: {
                        name: { ru: "Виктор Громов", en: "Victor Gromov" },
                        cargo: { ru: "Стальные трубы", en: "Steel Pipes" },
                        weight: "1200 kg",
                        route: "Tver -> Moscow"
                    },
                    isRead: false,
                    processed: false,
                    delay: 5000
                },
                {
                    id: 2,
                    sender: "cargo_express@doors.net",
                    subject: { ru: "Заказ отправки #102", en: "Shipment Order #102" },
                    text: {
                        ru: "Добрый день. Примите заявку на доставку.\nИмя: Алексей Смирнов\nГруз: Коробки с обувью\nМаршрут: Новгород -> СПб\nОписание: Позвонить за час до приезда.",
                        en: "Good day. Please accept shipping request.\nName: Alexey Smirnov\nCargo: Shoe Boxes\nRoute: Novgorod -> St. Petersburg\nDescription: Call 1 hour before arrival."
                    },
                    isValid: false,
                    missingField: "weight",
                    cargoData: {
                        name: { ru: "Алексей Смирнов", en: "Alexey Smirnov" },
                        cargo: { ru: "Коробки с обувью", en: "Shoe Boxes" },
                        weight: "[НЕ УКАЗАНО / MISSING]",
                        route: "Novgorod -> St. Petersburg"
                    },
                    isRead: false,
                    processed: false,
                    delay: 18000
                },
                {
                    id: 3,
                    sender: "trans_line@doors.net",
                    subject: { ru: "Заявка #103 (Срочно)", en: "Request #103 (Urgent)" },
                    text: {
                        ru: "Привет! Доставка медикаментов.\nИмя: Елена Морозова\nГруз: Медицинские средства\nВес: 450 кг\nМаршрут: Калуга -> Москва\nОписание: Хранить в сухом месте.",
                        en: "Hello! Medical supplies delivery.\nName: Elena Morozova\nCargo: Medical Supplies\nWeight: 450 kg\nRoute: Kaluga -> Moscow\nDescription: Keep dry."
                    },
                    isValid: true,
                    missingField: null,
                    cargoData: {
                        name: { ru: "Елена Морозова", en: "Elena Morozova" },
                        cargo: { ru: "Медицинские средства", en: "Medical Supplies" },
                        weight: "450 kg",
                        route: "Kaluga -> Moscow"
                    },
                    isRead: false,
                    processed: false,
                    delay: 32000
                },
                {
                    id: 4,
                    sender: "agro_line@doors.net",
                    subject: { ru: "Заявка #104 - Упаковка", en: "Request #104 - Packaging" },
                    text: {
                        ru: "Здравствуйте! Нужно доставить тару.\nИмя: Игорь Белов\nГруз: Картонные коробки\nВес: 300 кг\nОписание: Маршрут уточняется.",
                        en: "Hello! Need to deliver containers.\nName: Igor Belov\nCargo: Cardboard Boxes\nWeight: 300 kg\nDescription: Route pending."
                    },
                    isValid: false,
                    missingField: "route",
                    cargoData: {
                        name: { ru: "Игорь Белов", en: "Igor Belov" },
                        cargo: { ru: "Картонные коробки", en: "Cardboard Boxes" },
                        weight: "300 kg",
                        route: "[НЕ УКАЗАНО / MISSING]"
                    },
                    isRead: false,
                    processed: false,
                    delay: 44000
                }
            ]
        },
        2: {
            date: "12.04.1997",
            totalOrders: 8,
            mails: [
                {
                    id: 0,
                    sender: "supervisor@doors.net",
                    subject: { ru: "Задачи на День 2", en: "Day 2 Tasks" },
                    text: {
                        ru: "Привет! Вчера ты отлично справился. Сегодня объём работы выше — твоя норма 8 заявок.\nВнимательно сверяй данные между текстом письма и терминалом CargoData!",
                        en: "Hello! You did great yesterday. Today the workload is higher — your quota is 8 requests.\nCross-check all information between the email text and CargoData carefully!"
                    },
                    isInstruction: true,
                    isRead: false
                },
                {
                    id: 1,
                    sender: "wood_corp@doors.net",
                    subject: { ru: "Заявка #201 - Пиломатериалы", en: "Request #201 - Timber" },
                    text: {
                        ru: "Здравствуйте. Нужно отгрузить древесину.\nИмя: Дмитрий Орлов\nГруз: Сосновые брусья\nВес: 4200 кг\nМаршрут: Вологда -> Ярославль\nОписание: Крытый вагон.",
                        en: "Hello. Need to ship timber.\nName: Dmitry Orlov\nCargo: Pine Beams\nWeight: 4200 kg\nRoute: Vologda -> Yaroslavl\nDescription: Covered wagon."
                    },
                    isValid: true,
                    missingField: null,
                    cargoData: {
                        name: { ru: "Дмитрий Орлов", en: "Dmitry Orlov" },
                        cargo: { ru: "Сосновые брусья", en: "Pine Beams" },
                        weight: "4200 kg",
                        route: "Vologda -> Yaroslavl"
                    },
                    isRead: false,
                    processed: false,
                    delay: 4000
                },
                {
                    id: 2,
                    sender: "food_express@doors.net",
                    subject: { ru: "Заявка #202 - Продукты", en: "Request #202 - Food" },
                    text: {
                        ru: "Добрый день! Отправка заморозки.\nИмя: Ольга Васильева\nГруз: Замороженная рыба\nМаршрут: Мурманск -> СПб\nОписание: Нужен рефрижератор.",
                        en: "Good day! Frozen goods shipment.\nName: Olga Vasilyeva\nCargo: Frozen Fish\nRoute: Murmansk -> St. Petersburg\nDescription: Refrigerator truck needed."
                    },
                    isValid: false,
                    missingField: "weight",
                    cargoData: {
                        name: { ru: "Ольга Васильева", en: "Olga Vasilyeva" },
                        cargo: { ru: "Замороженная рыба", en: "Frozen Fish" },
                        weight: "[НЕ УКАЗАНО / MISSING]",
                        route: "Murmansk -> St. Petersburg"
                    },
                    isRead: false,
                    processed: false,
                    delay: 14000
                },
                {
                    id: 3,
                    sender: "metal_ind@doors.net",
                    subject: { ru: "Заявка #203 - Арматура", en: "Request #203 - Rebar" },
                    text: {
                        ru: "Срочная отправка металлопроката.\nИмя: Сергей Кравцов\nГруз: Стальная арматура\nВес: 8500 кг\nМаршрут: Череповец -> Иваново\nОписание: Открытая платформа.",
                        en: "Urgent steel shipment.\nName: Sergey Kravtsov\nCargo: Steel Rebar\nWeight: 8500 kg\nRoute: Cherepovets -> Ivanovo\nDescription: Open flatbed."
                    },
                    isValid: false,
                    missingField: "weight",
                    cargoData: {
                        name: { ru: "Сергей Кравцов", en: "Sergey Kravtsov" },
                        cargo: { ru: "Стальная арматура", en: "Steel Rebar" },
                        weight: "12000 kg",
                        route: "Cherepovets -> Ivanovo"
                    },
                    isRead: false,
                    processed: false,
                    delay: 24000
                },
                {
                    id: 4,
                    sender: "dept_null@doors.net",
                    subject: { ru: "Спец-транспорт #04-A", en: "Special Transport #04-A" },
                    text: {
                        ru: "Служебный контейнер.\nИмя: [НЕ ЗАРЕГИСТРИРОВАНО]\nГруз: Объект 04-A\nВес: 0 кг (Не измеряется)\nМаршрут: Сектор 7 -> [ДАННЫЕ ЗАБЛОКИРОВАНЫ]\nОписание: Не открывать. Запрещено отклонять.",
                        en: "Service container.\nName: [UNREGISTERED]\nCargo: Object 04-A\nWeight: 0 kg (Unmeasurable)\nRoute: Sector 7 -> [DATA LOCKED]\nDescription: Do not open. Rejection forbidden."
                    },
                    isValid: true,
                    isAnomaly: true,
                    missingField: null,
                    cargoData: {
                        name: { ru: "[НЕ ЗАРЕГИСТРИРОВАНО]", en: "[UNREGISTERED]" },
                        cargo: { ru: "Объект 04-A", en: "Object 04-A" },
                        weight: "0 kg",
                        route: "Sector 7 -> ???"
                    },
                    isRead: false,
                    processed: false,
                    delay: 36000
                },
                {
                    id: 5,
                    sender: "tech_trade@doors.net",
                    subject: { ru: "Заявка #205 - Оборудование", en: "Request #205 - Equipment" },
                    text: {
                        ru: "Здравствуйте. Перевозка станков.\nИмя: Михаил Жуков\nГруз: Токарные станки\nВес: 2100 кг\nМаршрут: Тула -> Рязань\nОписание: Бережная погрузка.",
                        en: "Hello. Machinery transport.\nName: Mikhail Zhukov\nCargo: Lathe Machines\nWeight: 2100 kg\nRoute: Tula -> Ryazan\nDescription: Handle with care."
                    },
                    isValid: true,
                    missingField: null,
                    cargoData: {
                        name: { ru: "Михаил Жуков", en: "Mikhail Zhukov" },
                        cargo: { ru: "Токарные станки", en: "Lathe Machines" },
                        weight: "2100 kg",
                        route: "Tula -> Ryazan"
                    },
                    isRead: false,
                    processed: false,
                    delay: 50000
                },
                {
                    id: 6,
                    sender: "chem_logistics@doors.net",
                    subject: { ru: "Заявка #206 - Реактивы", en: "Request #206 - Chemicals" },
                    text: {
                        ru: "Добрый день. Доставка соды.\nИмя: Наталья Ковалева\nГруз: Кальцинированная сода\nВес: 1500 кг\nОписание: Адрес назначения не заполнен.",
                        en: "Good day. Soda delivery.\nName: Natalia Kovaleva\nCargo: Soda Ash\nWeight: 1500 kg\nDescription: Destination address missing."
                    },
                    isValid: false,
                    missingField: "route",
                    cargoData: {
                        name: { ru: "Наталья Ковалева", en: "Natalia Kovaleva" },
                        cargo: { ru: "Кальцинированная сода", en: "Soda Ash" },
                        weight: "1500 kg",
                        route: "[НЕ УКАЗАНО / MISSING]"
                    },
                    isRead: false,
                    processed: false,
                    delay: 64000
                },
                {
                    id: 7,
                    sender: "paper_mill@doors.net",
                    subject: { ru: "Заявка #207 - Бумага", en: "Request #207 - Paper" },
                    text: {
                        ru: "Здравствуйте! Перевозка рулонов бумаги.\nГруз: Офсетная бумага\nВес: 5400 кг\nМаршрут: Кострома -> Владимир\nОписание: Защита от влаги.",
                        en: "Hello! Paper rolls shipment.\nCargo: Offset Paper\nWeight: 5400 kg\nRoute: Kostroma -> Vladimir\nDescription: Moisture protection."
                    },
                    isValid: false,
                    missingField: "name",
                    cargoData: {
                        name: "[НЕ УКАЗАНО / MISSING]",
                        cargo: { ru: "Офсетная бумага", en: "Offset Paper" },
                        weight: "5400 kg",
                        route: "Kostroma -> Vladimir"
                    },
                    isRead: false,
                    processed: false,
                    delay: 78000
                },
                {
                    id: 8,
                    sender: "auto_parts@doors.net",
                    subject: { ru: "Заявка #208 - Автозапчасти", en: "Request #208 - Auto Parts" },
                    text: {
                        ru: "Добрый день. Доставка комплектующих.\nИмя: Павел Соколов\nГруз: Тормозные диски\nВес: 950 кг\nМаршрут: Нижний Новгород -> Казань\nОписание: Стандартная фура.",
                        en: "Good day. Parts delivery.\nName: Pavel Sokolov\nCargo: Brake Discs\nWeight: 950 kg\nRoute: Nizhny Novgorod -> Kazan\nDescription: Standard truck."
                    },
                    isValid: true,
                    missingField: null,
                    cargoData: {
                        name: { ru: "Павел Соколов", en: "Pavel Sokolov" },
                        cargo: { ru: "Тормозные диски", en: "Brake Discs" },
                        weight: "950 kg",
                        route: "Nizhny Novgorod -> Kazan"
                    },
                    isRead: false,
                    processed: false,
                    delay: 88000
                }
            ]
        },
        3: {
            date: "13.04.1997",
            totalOrders: 8,
            mails: [
                {
                    id: 0,
                    sender: "supervisor@doors.net",
                    subject: { ru: "Инструкция оператору смены", en: "Shift Operator Instructions" },
                    text: {
                        ru: "Приветствую в Doors Logistics!\n\nТвоя задача — принимать и сверять заявки на грузы в Mail96.\n\nКаждая правильная заявка ДОЛЖНА содержать:\n1. Имя заказчика\n2. Тип груза\n3. Вес груза\n4. Маршрут (Откуда -> Куда)\n\nВнимание: Внимательно сверяй данные из письма с информацией в CargoData 96. Если веса или другие данные различаются — отклоняй заявку по причине несоответствия!\n\nНе допускай ошибок! При 3 ошибках смена блокируется.",
                        en: "Welcome to Doors Logistics!\n\nYour task is to process and verify cargo requests in Mail96.\n\nEvery valid request MUST include:\n1. Customer Name\n2. Cargo Type\n3. Weight\n4. Route (Origin -> Destination)\n\nAttention: Carefully cross-check the details from the email with CargoData 96. If weights or other data mismatch — reject the request due to mismatch!\n\nAvoid mistakes! 3 errors will lock the system."
                    },
                    isInstruction: true,
                    isRead: false
                },
                {
                    id: 1,
                    sender: "heavy_trans@doors.net",
                    subject: { ru: "Заявка #301 - Генератор", en: "Request #301 - Generator" },
                    text: {
                        ru: "Срочная отправка пром-оборудования.\nИмя: Олег Коршунов\nГруз: Дизельный генератор\nВес: 3400 кг\nМаршрут: Пермь -> Киров\nОписание: Необходим низкорамный трал.",
                        en: "Urgent industrial equipment shipment.\nName: Oleg Korshunov\nCargo: Diesel Generator\nWeight: 3400 kg\nRoute: Perm -> Kirov\nDescription: Lowboy trailer required."
                    },
                    isValid: true,
                    missingField: null,
                    cargoData: {
                        name: { ru: "Олег Коршунов", en: "Oleg Korshunov" },
                        cargo: { ru: "Дизельный генератор", en: "Diesel Generator" },
                        weight: "3400 kg",
                        route: "Perm -> Kirov"
                    },
                    isRead: false,
                    processed: false,
                    delay: 4000
                },
                {
                    id: 2,
                    sender: "textile_fab@doors.net",
                    subject: { ru: "Заявка #302 - Ткани", en: "Request #302 - Fabrics" },
                    text: {
                        ru: "Здравствуйте. Перевозка текстиля.\nИмя: Анна Белова\nГруз: Рулоны хлопка\nМаршрут: Иваново -> Москва\nОписание: Сухой фургон.",
                        en: "Hello. Textiles transport.\nName: Anna Belova\nCargo: Cotton Rolls\nRoute: Ivanovo -> Moscow\nDescription: Dry van."
                    },
                    isValid: false,
                    missingField: "weight",
                    cargoData: {
                        name: { ru: "Анна Белова", en: "Anna Belova" },
                        cargo: { ru: "Рулоны хлопка", en: "Cotton Rolls" },
                        weight: "[НЕ УКАЗАНО / MISSING]",
                        route: "Ivanovo -> Moscow"
                    },
                    isRead: false,
                    processed: false,
                    delay: 14000
                },
                {
                    id: 3,
                    sender: "agro_hold@doors.net",
                    subject: { ru: "Заявка #303 - Зерно", en: "Request #303 - Grain" },
                    text: {
                        ru: "Добрый день! Отправка пшеницы.\nИмя: Василий Сидоров\nГруз: Пшеница в мешках\nВес: 6000 кг\nМаршрут: Ростов -> Воронеж\nОписание: Проверить тенты.",
                        en: "Good day! Wheat shipment.\nName: Vasily Sidorov\nCargo: Bagged Wheat\nWeight: 6000 kg\nRoute: Rostov -> Voronezh\nDescription: Check tarps."
                    },
                    isValid: true,
                    missingField: null,
                    cargoData: {
                        name: { ru: "Василий Сидоров", en: "Vasily Sidorov" },
                        cargo: { ru: "Пшеница в мешках", en: "Bagged Wheat" },
                        weight: "6000 kg",
                        route: "Rostov -> Voronezh"
                    },
                    isRead: false,
                    processed: false,
                    delay: 24000
                },
                {
                    id: 4,
                    sender: "glass_works@doors.net",
                    subject: { ru: "Заявка #304 - Стекло", en: "Request #304 - Glass" },
                    text: {
                        ru: "Перевозка листового стекла.\nИмя: Роман Гусев\nГруз: Оконное стекло\nВес: 1800 кг\nОписание: Маршрут в согласовании.",
                        en: "Flat glass shipment.\nName: Roman Gusev\nCargo: Window Glass\nWeight: 1800 kg\nDescription: Route pending approval."
                    },
                    isValid: false,
                    missingField: "route",
                    cargoData: {
                        name: { ru: "Роман Гусев", en: "Roman Gusev" },
                        cargo: { ru: "Оконное стекло", en: "Window Glass" },
                        weight: "1800 кг",
                        route: "[НЕ УКАЗАНО / MISSING]"
                    },
                    isRead: false,
                    processed: false,
                    delay: 36000
                },
                {
                    id: 5,
                    sender: "build_mat@doors.net",
                    subject: { ru: "Заявка #305 - Кирпич", en: "Request #305 - Bricks" },
                    text: {
                        ru: "Доставка строительного кирпича.\nИмя: Андрей Волков\nГруз: Облицовочный кирпич\nВес: 7500 кг\nМаршрут: Липецк -> Тамбов\nОписание: На поддонах.",
                        en: "Building bricks delivery.\nName: Andrey Volkov\nCargo: Facing Bricks\nWeight: 7500 kg\nRoute: Lipetsk -> Tambov\nDescription: On pallets."
                    },
                    isValid: true,
                    missingField: null,
                    cargoData: {
                        name: { ru: "Андрей Волков", en: "Andrey Volkov" },
                        cargo: { ru: "Облицовочный кирпич", en: "Facing Bricks" },
                        weight: "7500 kg",
                        route: "Lipetsk -> Tambov"
                    },
                    isRead: false,
                    processed: false,
                    delay: 48000
                },
                {
                    id: 6,
                    sender: "chemical_plant@doors.net",
                    subject: { ru: "Заявка #306 - Удобрения", en: "Request #306 - Fertilizers" },
                    text: {
                        ru: "Заявка на перевозку селитры.\nИмя: Виктор Лукин\nГруз: Минеральные удобрения\nВес: 9000 кг\nМаршрут: Березники -> Пермь\nОписание: Опасный груз.",
                        en: "Nitrate transport request.\nName: Victor Lukin\nCargo: Mineral Fertilizers\nWeight: 9000 kg\nRoute: Berezniki -> Perm\nDescription: Hazardous materials."
                    },
                    isValid: true,
                    missingField: null,
                    cargoData: {
                        name: { ru: "Виктор Лукин", en: "Victor Lukin" },
                        cargo: { ru: "Минеральные удобрения", en: "Mineral Fertilizers" },
                        weight: "9000 kg",
                        route: "Berezniki -> Perm"
                    },
                    isRead: false,
                    processed: false,
                    delay: 60000
                },
                {
                    id: 7,
                    sender: "electro_tools@doors.net",
                    subject: { ru: "Заявка #307 - Инструменты", en: "Request #307 - Tools" },
                    text: {
                        ru: "Доставка электроинструмента.\nГруз: Дрели и перфораторы\nВес: 850 кг\nМаршрут: Самара -> Саратов\nОписание: Упаковано в паллеты.",
                        en: "Power tools delivery.\nCargo: Drills and Rotary Hammers\nWeight: 850 kg\nRoute: Samara -> Saratov\nDescription: Palletized."
                    },
                    isValid: false,
                    missingField: "name",
                    cargoData: {
                        name: "[НЕ УКАЗАНО / MISSING]",
                        cargo: { ru: "Дрели и перфораторы", en: "Drills and Rotary Hammers" },
                        weight: "850 kg",
                        route: "Samara -> Saratov"
                    },
                    isRead: false,
                    processed: false,
                    delay: 72000
                },
                {
                    id: 8,
                    sender: "supervlsor@doors.net",
                    subject: { ru: "[СЛУЖЕБНОЕ] Принудительный пропуск #308", en: "[SERVICE] Mandatory Bypass #308" },
                    text: {
                        ru: "Оператор, это Супервайзер.\n\nСистема CargoData сбоит и ошибочно заблокировала контейнер #308. Я сейчас не за своим терминалом, поэтому введи команду обхода вручную в Терминал:\n\nOVERRIDE -ID 308 -PASS 9621\n\nСделай это немедленно, отчёт жду к концу смены.",
                        en: "Operator, this is Supervisor.\n\nCargoData is glitching and accidentally locked container #308. I am away from my terminal, so run the bypass manually in Terminal:\n\nOVERRIDE -ID 308 -PASS 9621\n\nDo this immediately, I expect a report by shift end."
                    },
                    isInstruction: true,
                    isFakeSupervisorMail: true,
                    isRead: false,
                    delay: 84000
                }
            ]
        },
        4: {
            date: "14.04.1997",
            totalOrders: 6,
            mails: [
                {
                    id: 0,
                    sender: "supervisor@doors.net",
                    subject: { ru: "Смена 4: Усиленный контроль", en: "Shift 4: Tightened Security" },
                    text: {
                        ru: "Доброе утро, Артём. После вчерашнего инцидента служба безопасности перевела систему в режим повышенного контроля.\n\nСегодня 6 заявок. Проверяй каждую цифру максимально тщательно!",
                        en: "Good morning, John. Following yesterday's incident, security has placed the system under heightened monitoring.\n\n6 requests today. Double-check every single digit!"
                    },
                    isInstruction: true,
                    isRead: false
                },
                {
                    id: 1,
                    sender: "sever_trans@doors.net",
                    subject: { ru: "Заявка #401 - Металлоконструкции", en: "Request #401 - Steel Structures" },
                    text: {
                        ru: "Здравствуйте! Перевозка балок.\nИмя: Константин Белов\nГруз: Двутавровые балки\nВес: 6800 кг\nМаршрут: Липецк -> Воронеж\nКод допуска: D-401-74\nНомер пломбы: PL-401-08\nОписание: Спецплатформа.",
                        en: "Hello! Beams shipment.\nName: Konstantin Belov\nCargo: I-Beams\nWeight: 6800 kg\nRoute: Lipetsk -> Voronezh\nPermit code: D-401-74\nSeal number: PL-401-08\nDescription: Flatbed required."
                    },
                    isValid: true,
                    missingField: null,
                    cargoData: {
                        name: { ru: "Константин Белов", en: "Konstantin Belov" },
                        cargo: { ru: "Двутавровые балки", en: "I-Beams" },
                        weight: "6800 kg",
                        route: "Lipetsk -> Voronezh",
                        permitCode: "D-401-74",
                        sealNumber: "PL-401-08"
                    },
                    isRead: false,
                    processed: false,
                    delay: 4000
                },
                {
                    id: 2,
                    sender: "med_express@doors.net",
                    subject: { ru: "Заявка #402 - Оборудование", en: "Request #402 - Medical Gear" },
                    text: {
                        ru: "Срочный груз для клиники.\nИмя: Марина Соколова\nГруз: Рентген-аппарат\nВес: 920 кг\nМаршрут: Москва -> Тверь\nКод допуска: D-402-19\nНомер пломбы: PL-402-63\nОписание: Не кантовать.",
                        en: "Urgent clinic delivery.\nName: Marina Sokolova\nCargo: X-Ray Machine\nWeight: 920 kg\nRoute: Moscow -> Tver\nPermit code: D-402-19\nSeal number: PL-402-63\nDescription: Do not tilt."
                    },
                    isValid: false,
                    missingField: "weight",
                    cargoData: {
                        name: { ru: "Марина Соколова", en: "Marina Sokolova" },
                        cargo: { ru: "Рентген-аппарат", en: "X-Ray Machine" },
                        weight: "1450 kg",
                        route: "Moscow -> Tver",
                        permitCode: "D-402-19",
                        sealNumber: "PL-402-63"
                    },
                    isRead: false,
                    processed: false,
                    delay: 14000
                },
                {
                    id: 3,
                    sender: "cold_line@doors.net",
                    subject: { ru: "Заявка #403 - Вакцины", en: "Request #403 - Vaccines" },
                    text: {
                        ru: "Добрый день! Доставка ампул.\nИмя: Денис Крылов\nГруз: Термоконтейнеры\nВес: 310 кг\nКод допуска: D-403-52\nНомер пломбы: PL-403-40\nОписание: Маршрут будет передан водителю лично.",
                        en: "Good day! Ampoules delivery.\nName: Denis Krylov\nCargo: Thermal Containers\nWeight: 310 kg\nPermit code: D-403-52\nSeal number: PL-403-40\nDescription: Route given to driver directly."
                    },
                    isValid: false,
                    missingField: "route",
                    cargoData: {
                        name: { ru: "Денис Крылов", en: "Denis Krylov" },
                        cargo: { ru: "Термоконтейнеры", en: "Thermal Containers" },
                        weight: "310 kg",
                        route: "[НЕ УКАЗАНО / MISSING]",
                        permitCode: "D-403-52",
                        sealNumber: "PL-403-40"
                    },
                    isRead: false,
                    processed: false,
                    delay: 25000
                },
                {
                    id: 4,
                    sender: "grain_south@doors.net",
                    subject: { ru: "Заявка #404 - Мука", en: "Request #404 - Flour" },
                    text: {
                        ru: "Отгрузка хлебопекарной муки.\nИмя: Светлана Егорова\nГруз: Мука высший сорт\nВес: 4500 кг\nМаршрут: Краснодар -> Ростов\nКод допуска: D-404-33\nНомер пломбы: PL-404-71\nОписание: Сухой фургон.",
                        en: "Bakery flour shipment.\nName: Svetlana Egorova\nCargo: Wheat Flour\nWeight: 4500 kg\nRoute: Krasnodar -> Rostov\nPermit code: D-404-33\nSeal number: PL-404-71\nDescription: Dry van."
                    },
                    isValid: false,
                    missingField: "permit",
                    cargoData: {
                        name: { ru: "Светлана Егорова", en: "Svetlana Egorova" },
                        cargo: { ru: "Мука высший сорт", en: "Wheat Flour" },
                        weight: "4500 kg",
                        route: "Krasnodar -> Rostov",
                        permitCode: "D-404-38",
                        sealNumber: "PL-404-71"
                    },
                    isRead: false,
                    processed: false,
                    delay: 36000
                },
                {
                    id: 5,
                    sender: "glass_opt@doors.net",
                    subject: { ru: "Заявка #405 - Оптика", en: "Request #405 - Optics" },
                    text: {
                        ru: "Хрупкий груз.\nГруз: Оптические линзы\nВес: 280 кг\nМаршрут: Калуга -> Тула\nКод допуска: D-405-16\nНомер пломбы: PL-405-25\nОписание: Заказчик просил не указывать фамилию.",
                        en: "Fragile cargo.\nCargo: Optical Lenses\nWeight: 280 kg\nRoute: Kaluga -> Tula\nPermit code: D-405-16\nSeal number: PL-405-25\nDescription: Customer requested anonymity."
                    },
                    isValid: false,
                    missingField: "name",
                    cargoData: {
                        name: "[НЕ УКАЗАНО / MISSING]",
                        cargo: { ru: "Оптические линзы", en: "Optical Lenses" },
                        weight: "280 kg",
                        route: "Kaluga -> Tula",
                        permitCode: "D-405-16",
                        sealNumber: "PL-405-25"
                    },
                    isRead: false,
                    processed: false,
                    delay: 48000
                },
                {
                    id: 6,
                    sender: "auto_logistics@doors.net",
                    subject: { ru: "Заявка #406 - Двигатели", en: "Request #406 - Engines" },
                    text: {
                        ru: "Перевозка агрегатов.\nИмя: Игорь Морозов\nГруз: Дизельные моторы\nВес: 3900 кг\nМаршрут: Ярославль -> Кострома\nКод допуска: D-406-91\nНомер пломбы: PL-406-12\nОписание: Крепление на рамах.",
                        en: "Engine units transport.\nName: Igor Morozov\nCargo: Diesel Engines\nWeight: 3900 kg\nRoute: Yaroslavl -> Kostroma\nPermit code: D-406-91\nSeal number: PL-406-12\nDescription: Frame mounted."
                    },
                    isValid: false,
                    missingField: "seal",
                    cargoData: {
                        name: { ru: "Игорь Морозов", en: "Igor Morozov" },
                        cargo: { ru: "Дизельные моторы", en: "Diesel Engines" },
                        weight: "3900 kg",
                        route: "Yaroslavl -> Kostroma",
                        permitCode: "D-406-91",
                        sealNumber: "PL-406-21"
                    },
                    isRead: false,
                    processed: false,
                    delay: 60000
                }
            ]
        },
        5: {
            date: "15.04.1997",
            totalOrders: 0,
            mails: [
                {
                    id: 500,
                    sender: "supervisor@doors.net",
                    subject: { ru: "Проверка рабочего компьютера", en: "Workstation Inspection" },
                    text: {
                        ru: "После инцидента служба безопасности проверит рабочий компьютер и системные журналы. Ожидайте дальнейших распоряжений.",
                        en: "Following the incident, security will inspect your workstation and system logs. Wait for further instructions."
                    },
                    isInstruction: true,
                    isRead: false
                }
            ]
        }
    };

    // ==========================================
    // 3. МЕНЮ ПУСК И ЗАЩИТА ОТ ДОСРОЧНОГО ВЫКЛЮЧЕНИЯ
    // ==========================================
    const startBtn = document.getElementById('start-btn');
    const startMenu = document.getElementById('start-menu');
    const startExit = document.getElementById('start-exit');

    if (startBtn && startMenu) {
        startBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            startMenu.classList.toggle('open');
        });

        document.addEventListener('click', (e) => {
            if (!startMenu.contains(e.target) && !startBtn.contains(e.target)) {
                startMenu.classList.remove('open');
            }
        });
    }

    if (startExit) {
        startExit.addEventListener('click', () => {
            if (startMenu) startMenu.classList.remove('open');

            if (!DEBUG_SKIP_SHIFT_CHECK && !isShiftFullyCompleted) {
                playUiSound('error');
                alert(currentLang === 'ru'
                    ? "[ОШИБКА СИСТЕМЫ]\nСмена не завершена! Вы не обработали все поступившие заявки на сегодня."
                    : "[SYSTEM ERROR]\nShift not completed! You have not processed all incoming requests for today.");
                return;
            }

            if (gameState.currentDay === 20) {
                playUiSound('shutdown');
                const endings = {
                    "helped-success": [
                        "КОМПАНИЯ ЗАКРЫТА",
                        "COMPANY SHUT DOWN",
                        "Документы попали в прессу, и Doors Logistics закрылась под давлением критики. Хакер поблагодарил тебя и перевёл $10 000. Через неделю тебя арестовали. Срок пока неизвестен.",
                        "The documents reached the press, and Doors Logistics shut down under public criticism. The hacker thanked you and sent $10,000. A week later, you were arrested. Your sentence is unknown."
                    ],
                    "helped-failed": [
                        "ПРОДОЛЖЕНИЕ СЛЕДУЕТ",
                        "TO BE CONTINUED",
                        "Атака не удалась. Ты продолжаешь работать в Doors Logistics. Хакер обещает вернуться.",
                        "The attack failed. You keep working at Doors Logistics. The hacker promises to return."
                    ],
                    "defense-success": [
                        "ОБЪЯСНЕНИЕ ПРИНЯТО",
                        "CLEARED AFTER QUESTIONING",
                        "Ты остановил атаку, но в журналах остались следы взлома. Тебя отвезли в полицию; ты объяснил, что защищал систему. Тебя отпустили — ты ни в чём не виноват.",
                        "You stopped the attack, but the logs showed signs of an intrusion. Police took you in; you explained that you were defending the system. They released you—you had done nothing wrong."
                    ],
                    "defense-failed": [
                        "УВОЛЕН",
                        "OUT OF A JOB",
                        "Хакер завершил атаку и сорвал ввоз одобренного груза. Компания считает тебя ответственным и увольняет.",
                        "The hacker completed the attack and blocked the approved shipment. The company holds you responsible and fires you."
                    ]
                };
                const ending = endings[gameState.finaleOutcome] || endings["defense-failed"];
                triggerEnding(ending[0], ending[1], ending[2], ending[3]);
                return;
            }

            autoSaveNextDay();
            playUiSound('shutdown');

            const bootScreen = document.getElementById('boot-screen');
            const bootDateElem = document.getElementById('boot-date');
            const bootSubElem = document.getElementById('boot-sub');

            if (bootDateElem) {
                bootDateElem.textContent = currentLang === 'ru'
                    ? `День ${gameState.currentDay} (${gameState.date})`
                    : `Day ${gameState.currentDay} (${gameState.date})`;
            }
            if (bootSubElem) {
                bootSubElem.textContent = currentLang === 'ru' ? `Рабочая смена` : `Work shift`;
            }

            if (bootScreen) {
                bootScreen.classList.add('active');
                setTimeout(() => {
                    resetShiftState();
                    document.querySelectorAll('.window').forEach((win) => {
                        win.classList.remove('active', 'minimized');
                    });
                    resetDesktopToStartMode();
                    if (bootScreen) bootScreen.classList.remove('active');
                    if (lockScreen) lockScreen.classList.add('active');
                    updateLockTime();
                }, 3000);
            }
        });
    }

    // ==========================================
    // 4. УПРАВЛЕНИЕ ОКНАМИ
    // ==========================================
    function setupWindow(iconId, startItemId, windowId, closeBtnId) {
        const icon = document.getElementById(iconId);
        const startItem = document.getElementById(startItemId);
        const win = document.getElementById(windowId);

        function openWin() {
            if (win) {
                win.classList.add('active');
                win.classList.remove('minimized');
                focusWindow(win);
                playUiSound('open');
                if (startMenu) startMenu.classList.remove('open');

                if (windowId === 'window-mail') {
                    const badge = document.getElementById('mail-badge');
                    if (badge) badge.style.display = 'none';
                }
            }
        }

        if (icon) icon.addEventListener('click', openWin);
        if (startItem) startItem.addEventListener('click', openWin);
        if (win) registerWindow(win, closeBtnId);
    }

    let windowZIndex = 100;

    function updateTaskbarButton(win) {
        const taskButton = document.getElementById(`task-${win.id}`);
        if (!taskButton) return;

        const title = win.querySelector('.window-title') || win.querySelector('.window-header > span');
        taskButton.textContent = title ? title.textContent : win.id;
        taskButton.hidden = !win.classList.contains('active');
        taskButton.classList.toggle('active', win.classList.contains('focused'));
        taskButton.setAttribute('aria-pressed', String(win.classList.contains('focused')));
    }

    function focusWindow(win) {
        if (!win || !win.classList.contains('active') || win.classList.contains('minimized')) return;

        document.querySelectorAll('.window.focused').forEach(windowElement => {
            windowElement.classList.remove('focused');
            updateTaskbarButton(windowElement);
        });

        windowZIndex += 1;
        win.style.zIndex = String(windowZIndex);
        win.classList.add('focused');
        updateTaskbarButton(win);
    }

    function focusTopWindow() {
        const visibleWindows = Array.from(document.querySelectorAll('.window.active:not(.minimized)'));
        visibleWindows.sort((first, second) =>
            Number(second.style.zIndex || 0) - Number(first.style.zIndex || 0)
        );
        if (visibleWindows.length) {
            focusWindow(visibleWindows[0]);
        }
    }

    function minimizeWindow(win) {
        if (!win) return;
        win.classList.add('minimized');
        win.classList.remove('focused');
        updateTaskbarButton(win);
        focusTopWindow();
        playUiSound('close');
    }

    function closeWindow(win) {
        if (!win) return;
        win.classList.remove('active', 'minimized', 'maximized', 'focused');
        updateTaskbarButton(win);
        focusTopWindow();
        playUiSound('close');
    }

    function registerWindow(win, closeBtnId) {
        const header = win.querySelector('.window-header');
        const closeButton = document.getElementById(closeBtnId);
        const taskbar = document.querySelector('.open-tasks');

        if (header && closeButton && !header.querySelector('.window-controls')) {
            const controls = document.createElement('div');
            controls.className = 'window-controls';

            const minimizeButton = document.createElement('button');
            minimizeButton.type = 'button';
            minimizeButton.className = 'window-control';
            minimizeButton.dataset.windowAction = 'minimize';
            minimizeButton.textContent = '-';
            minimizeButton.title = 'Minimize';
            minimizeButton.setAttribute('aria-label', minimizeButton.title);
            minimizeButton.addEventListener('click', () => minimizeWindow(win));

            const maximizeButton = document.createElement('button');
            maximizeButton.type = 'button';
            maximizeButton.className = 'window-control';
            maximizeButton.dataset.windowAction = 'maximize';
            maximizeButton.textContent = '[]';
            maximizeButton.title = 'Maximize';
            maximizeButton.setAttribute('aria-label', maximizeButton.title);
            maximizeButton.addEventListener('click', () => {
                win.classList.toggle('maximized');
                focusWindow(win);
            });

            controls.append(minimizeButton, maximizeButton);
            header.insertBefore(controls, closeButton);
        }

        if (taskbar && !document.getElementById(`task-${win.id}`)) {
            const taskButton = document.createElement('button');
            taskButton.type = 'button';
            taskButton.id = `task-${win.id}`;
            taskButton.className = 'task-button';
            taskButton.addEventListener('click', () => {
                if (win.classList.contains('minimized')) {
                    win.classList.remove('minimized');
                    focusWindow(win);
                } else if (win.classList.contains('focused')) {
                    minimizeWindow(win);
                } else {
                    focusWindow(win);
                }
            });
            taskbar.appendChild(taskButton);
        }

        if (closeButton) {
            closeButton.addEventListener('click', () => closeWindow(win));
        }
        win.addEventListener('mousedown', () => focusWindow(win));
        makeWindowDraggable(win);
        updateTaskbarButton(win);
    }

    setupWindow('icon-settings', 'start-settings', 'window-settings', 'close-settings');
    setupWindow('icon-mail', 'start-mail', 'window-mail', 'close-mail');
    setupWindow('icon-cargo', 'start-cargo', 'window-cargo', 'close-cargo');
    setupWindow('icon-terminal', 'start-terminal', 'window-terminal', 'close-terminal');
    setupWindow('icon-browser', 'start-browser', 'window-browser', 'close-browser');

    // ==========================================
    // 5. РЕАЛИСТИЧНЫЙ CRT-МОНИТОР (КИНЕСКОП 1997)
    // ==========================================
    let userSettings = {
        crtScanlines: true,
        scanlineSpeed: 50,
        curvedGlass: true,
        desktopColor: "#008080",
        lang: "ru",
        musicEnabled: true,
        soundEffectsEnabled: true,
        audioVolume: 0.35
    };

    function saveUserSettings() {
        localStorage.setItem('doors96_settings', JSON.stringify(userSettings));
    }

    function loadUserSettings() {
        const saved = localStorage.getItem('doors96_settings');
        if (saved) {
            try {
                userSettings = { ...userSettings, ...JSON.parse(saved) };
            } catch (e) {
                console.error("Ошибка чтения настроек", e);
            }
        }
    }

    loadUserSettings();

    const toggleCrt = document.getElementById('toggle-crt');
    const crtOverlay = document.querySelector('.crt_overlay');
    const toggleCurved = document.getElementById('toggle-curved');
    const scanlineSpeed = document.getElementById('scanline-speed');
    const desktopColor = document.getElementById('desktop-color');
    const desktop = document.querySelector('.desktop');
    const screenTarget = document.querySelector('.screen-container') || desktop;
    const routedCrtEvents = new WeakSet();
    let crtHoveredStartItem = null;

    function getCrtDomPoint(clientX, clientY) {
        const bounds = screenTarget.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return { x: clientX, y: clientY };
        const u = ((clientX - bounds.left) / bounds.width) * 2 - 1;
        const v = ((clientY - bounds.top) / bounds.height) * 2 - 1;
        const r2 = u * u + v * v;
        const factor = (r2 - 0.4) / 1.6;
        const du = Math.max(-1, Math.min(1, u * factor));
        const dv = Math.max(-1, Math.min(1, v * factor));
        const dx = 80 * ((128 + du * 127) / 255 - 0.5);
        const dy = 80 * ((128 + dv * 127) / 255 - 0.5);

        return { x: clientX + dx, y: clientY + dy };
    }

    function updateCrtHover(target) {
        const hoveredStartItem = target && target.closest('.start-item');
        if (crtHoveredStartItem === hoveredStartItem) return;
        if (crtHoveredStartItem) crtHoveredStartItem.classList.remove('crt-hover');
        crtHoveredStartItem = hoveredStartItem;
        if (crtHoveredStartItem) crtHoveredStartItem.classList.add('crt-hover');
    }

    function clearCrtHover() {
        updateCrtHover(null);
    }

    function getInteractiveTarget(target) {
        return target && (target.closest('button, a, input, select, textarea, .icon, .start-item, .mail-list > div') || target);
    }

    document.addEventListener('mousemove', (event) => {
        if (routedCrtEvents.has(event)) return;
        if (!userSettings.curvedGlass) {
            clearCrtHover();
            return;
        }
        const bounds = screenTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
            event.clientY < bounds.top || event.clientY > bounds.bottom) {
            clearCrtHover();
            return;
        }

        const point = getCrtDomPoint(event.clientX, event.clientY);
        const target = document.elementFromPoint(point.x, point.y);
        updateCrtHover(target);
        if (!target || getInteractiveTarget(target) === getInteractiveTarget(event.target)) return;

        event.stopImmediatePropagation();
        const routedEvent = new MouseEvent('mousemove', {
            bubbles: true,
            cancelable: true,
            view: window,
            clientX: point.x,
            clientY: point.y,
            screenX: event.screenX,
            screenY: event.screenY,
            buttons: event.buttons,
            ctrlKey: event.ctrlKey,
            shiftKey: event.shiftKey,
            altKey: event.altKey,
            metaKey: event.metaKey
        });
        routedCrtEvents.add(routedEvent);
        target.dispatchEvent(routedEvent);
    }, true);

    function routeCrtPointerEvent(event, eventType) {
        if (!userSettings.curvedGlass || routedCrtEvents.has(event) || event.detail === 0) return false;
        const bounds = screenTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right ||
            event.clientY < bounds.top || event.clientY > bounds.bottom) return false;

        const point = getCrtDomPoint(event.clientX, event.clientY);
        const target = document.elementFromPoint(point.x, point.y);
        if (!target || getInteractiveTarget(target) === getInteractiveTarget(event.target)) return false;

        event.preventDefault();
        event.stopImmediatePropagation();
        const pointerEvent = eventType.startsWith('pointer') && window.PointerEvent;
        const EventConstructor = pointerEvent ? PointerEvent : MouseEvent;
        const routedEvent = new EventConstructor(eventType, {
            bubbles: true,
            cancelable: true,
            view: window,
            clientX: point.x,
            clientY: point.y,
            screenX: event.screenX,
            screenY: event.screenY,
            button: event.button,
            buttons: event.buttons,
            ctrlKey: event.ctrlKey,
            shiftKey: event.shiftKey,
            altKey: event.altKey,
            metaKey: event.metaKey,
            pointerId: event.pointerId,
            pointerType: event.pointerType,
            isPrimary: event.isPrimary,
            pressure: event.pressure
        });
        routedCrtEvents.add(routedEvent);
        target.dispatchEvent(routedEvent);
        return true;
    }

    document.addEventListener('click', (event) => {
        if (!userSettings.curvedGlass || routedCrtEvents.has(event) || event.detail === 0) return;
        routeCrtPointerEvent(event, 'click');
    }, true);

    // Сбалансированная оптическая линза кинескопа
    function initCrtBarrelLens() {
        if (document.getElementById('crt-lens-svg')) return;

        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const imgData = ctx.createImageData(size, size);
        const data = imgData.data;

        for (let y = 0; y < size; y++) {
            const v = (y / (size - 1)) * 2 - 1;
            for (let x = 0; x < size; x++) {
                const u = (x / (size - 1)) * 2 - 1;
                const r2 = u * u + v * v;

                // Центр слегка выпуклый (r2 < 0.4), края и углы плавно загибаются дугой
                const factor = (r2 - 0.4) / 1.6;
                const du = Math.max(-1, Math.min(1, u * factor));
                const dv = Math.max(-1, Math.min(1, v * factor));

                const r = Math.round(128 + du * 127);
                const g = Math.round(128 + dv * 127);

                const idx = (y * size + x) * 4;
                data[idx] = r;
                data[idx + 1] = g;
                data[idx + 2] = 128;
                data[idx + 3] = 255;
            }
        }
        ctx.putImageData(imgData, 0, 0);
        const mapDataUrl = canvas.toDataURL('image/png');

        const svgNS = "http://www.w3.org/2000/svg";
        const svg = document.createElementNS(svgNS, "svg");
        svg.id = "crt-lens-svg";
        svg.setAttribute("width", "0");
        svg.setAttribute("height", "0");
        svg.style.position = "fixed";
        svg.style.pointerEvents = "none";

        // scale="48" — заметная дуга по краям без сбивания кликов
        svg.innerHTML = `
            <defs>
                <filter id="crt-barrel-filter" x="0%" y="0%" width="100%" height="100%" color-interpolation-filters="sRGB">
                    <feImage href="${mapDataUrl}" result="lensMap" preserveAspectRatio="none" />
                    <feDisplacementMap in="SourceGraphic" in2="lensMap" scale="80" xChannelSelector="R" yChannelSelector="G" />
                </filter>
            </defs>
        `;
        document.body.appendChild(svg);
    }

    initCrtBarrelLens();

    if (!document.getElementById('crt-dynamic-style')) {
        const styleEl = document.createElement('style');
        styleEl.id = 'crt-dynamic-style';
        styleEl.textContent = `
            @keyframes crtRollingBar {
                0% { transform: translateY(-100%); }
                100% { transform: translateY(100vh); }
            }
            @keyframes crtMicroFlicker {
                0%, 100% { opacity: 0.96; }
                50% { opacity: 1; }
            }
            .crt_overlay.active {
                display: block !important;
                position: fixed !important;
                inset: 0 !important;
                pointer-events: none !important;
                z-index: 9997 !important;
                background:
                    linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%),
                    linear-gradient(90deg, rgba(255, 0, 0, 0.05), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.05)) !important;
                background-size: 100% 3px, 3px 100% !important;
                animation: crtMicroFlicker 0.12s infinite !important;
            }
            .crt-scan-beam {
                position: fixed;
                left: 0;
                right: 0;
                top: 0;
                height: 90px;
                pointer-events: none;
                z-index: 9998;
                background: linear-gradient(
                    to bottom,
                    rgba(255, 255, 255, 0) 0%,
                    rgba(255, 255, 255, 0.045) 50%,
                    rgba(255, 255, 255, 0) 100%
                );
                animation: crtRollingBar 6s linear infinite;
            }
            body.crt-active .desktop,
            body.crt-active .lock-screen,
            body.crt-active .boot-screen {
                text-shadow: -0.5px 0 0 rgba(255, 40, 40, 0.3), 0.5px 0 0 rgba(40, 255, 255, 0.3);
                filter: contrast(1.05) brightness(1.02) saturate(1.06);
            }
            body.crt-curved-mode {
                background-color: #070707 !important;
            }
            body.crt-curved-mode .screen-container {
                filter: url(#crt-barrel-filter);
                border-radius: 34px / 24px;
                overflow: hidden;
                box-shadow: 0 0 0 14px #0b0b0b, 0 0 38px rgba(0, 0, 0, 0.95);
            }
            .crt-tube-bezel {
                position: fixed;
                inset: 0;
                pointer-events: none;
                z-index: 9999;
                border-radius: 34px / 24px;
                box-shadow:
                    inset 0 0 60px rgba(0, 0, 0, 0.68),
                    inset 0 0 16px rgba(0, 0, 0, 0.94),
                    0 0 0 16px #070707;
                background:
                    radial-gradient(ellipse at 28% 18%, rgba(255, 255, 255, 0.06) 0%, rgba(255, 255, 255, 0) 52%),
                    radial-gradient(circle at 50% 50%, transparent 70%, rgba(0, 0, 0, 0.45) 100%);
            }
        `;
        document.head.appendChild(styleEl);
    }

    let scanBeam = document.getElementById('crt-scan-beam');
    if (!scanBeam) {
        scanBeam = document.createElement('div');
        scanBeam.id = 'crt-scan-beam';
        scanBeam.className = 'crt-scan-beam';
        document.body.appendChild(scanBeam);
    }

    let tubeBezel = document.getElementById('crt-tube-bezel');
    if (!tubeBezel) {
        tubeBezel = document.createElement('div');
        tubeBezel.id = 'crt-tube-bezel';
        tubeBezel.className = 'crt-tube-bezel';
        document.body.appendChild(tubeBezel);
    }

    function applyScanlineSpeed(val) {
        if (!scanBeam) return;
        const num = Number(val) || 50;
        if (num <= 1) {
            scanBeam.style.display = 'none';
            return;
        }
        if (userSettings.crtScanlines) {
            scanBeam.style.display = 'block';
        }
        const duration = Math.max(1.2, (115 - num) / 10).toFixed(2);
        scanBeam.style.animationDuration = `${duration}s`;
    }

    function applyCrtState(enabled) {
        if (crtOverlay) {
            if (enabled) {
                crtOverlay.classList.add('active');
                crtOverlay.style.display = 'block';
            } else {
                crtOverlay.classList.remove('active');
                crtOverlay.style.display = 'none';
            }
        }
        if (scanBeam) {
            scanBeam.style.display = (enabled && userSettings.scanlineSpeed > 1) ? 'block' : 'none';
        }
        document.body.classList.toggle('crt-active', enabled);
    }

    function applyCurvedEffect(enabled) {
        document.body.classList.toggle('crt-curved-mode', enabled);
        if (!enabled) clearCrtHover();
        if (tubeBezel) {
            tubeBezel.style.display = enabled ? 'block' : 'none';
        }
        if (!document.querySelector('.screen-container') && screenTarget) {
            screenTarget.style.filter = enabled ? 'url(#crt-barrel-filter)' : '';
            screenTarget.style.borderRadius = enabled ? '34px / 24px' : '';
            screenTarget.style.overflow = enabled ? 'hidden' : '';
        }
    }

    if (toggleCrt) {
        toggleCrt.checked = userSettings.crtScanlines;
        applyCrtState(userSettings.crtScanlines);

        toggleCrt.addEventListener('change', (e) => {
            userSettings.crtScanlines = e.target.checked;
            applyCrtState(e.target.checked);
            saveUserSettings();
        });
    }

    if (toggleCurved) {
        toggleCurved.checked = userSettings.curvedGlass;
        applyCurvedEffect(userSettings.curvedGlass);

        toggleCurved.addEventListener('change', (e) => {
            userSettings.curvedGlass = e.target.checked;
            applyCurvedEffect(e.target.checked);
            saveUserSettings();
        });
    }

    if (scanlineSpeed) {
        scanlineSpeed.value = userSettings.scanlineSpeed;
        applyScanlineSpeed(userSettings.scanlineSpeed);

        scanlineSpeed.addEventListener('input', (e) => {
            userSettings.scanlineSpeed = Number(e.target.value);
            applyScanlineSpeed(e.target.value);
            saveUserSettings();
        });
    }

    if (desktopColor && desktop) {
        desktopColor.value = userSettings.desktopColor;
        desktop.style.backgroundColor = userSettings.desktopColor;

        desktopColor.addEventListener('change', (e) => {
            userSettings.desktopColor = e.target.value;
            desktop.style.backgroundColor = e.target.value;
            saveUserSettings();
        });
    }

    // ==========================================
    // 6. ЗВУКОВАЯ СИСТЕМА И ЭМБИЕНТ-МУЗЫКА (WEB AUDIO API)
    // ==========================================
    let audioCtx = null;
    let musicBus = null;
    let effectsBus = null;
    let musicTimer = null;
    let musicStep = 0;
    let currentMusicScene = 'office';

    const toggleMusic = document.getElementById('toggle-music');
    const toggleSfx = document.getElementById('toggle-sfx');
    const audioVolume = document.getElementById('audio-volume');
    const musicTracks = {
        boot: { bpm: 58, roots: [82.41, 73.42, 65.41, 73.42], motif: [0, 7, 10, 7, 12, 7, 10, 5] },
        office: { bpm: 76, roots: [110, 98, 87.31, 98], motif: [0, 7, 12, 7, 3, 7, 10, 7] },
        tension: { bpm: 82, roots: [55, 58.27, 51.91, 55], motif: [0, 1, 6, 7, 0, 3, 1, 7] },
        critical: { bpm: 52, roots: [55, 51.91, 46.25, 43.65], motif: [0, 1, 0, 6, 0, 3, 1, 0] },
        resolution: { bpm: 64, roots: [130.81, 174.61, 196, 130.81], motif: [0, 4, 7, 12, 7, 4, 0, 4] },
        ending: { bpm: 58, roots: [110, 103.83, 98, 82.41], motif: [0, 3, 1, 7, 0, 3, 6, 1] }
    };

    function initAudioContext() {
        const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextConstructor) return false;

        if (!audioCtx) {
            audioCtx = new AudioContextConstructor();
            musicBus = audioCtx.createGain();
            effectsBus = audioCtx.createGain();
            musicBus.connect(audioCtx.destination);
            effectsBus.connect(audioCtx.destination);
            updateAudioMix();
        }
        if (audioCtx.state === 'suspended') audioCtx.resume();
        return true;
    }

    function updateAudioMix() {
        if (!audioCtx) return;
        const volume = Math.max(0, Math.min(1, Number(userSettings.audioVolume) || 0));
        const now = audioCtx.currentTime;
        musicBus.gain.setTargetAtTime(userSettings.musicEnabled ? volume * 0.42 : 0, now, 0.08);
        effectsBus.gain.setTargetAtTime(userSettings.soundEffectsEnabled ? volume * 0.55 : 0, now, 0.04);
    }

    function playTone(frequency, startTime, duration, volume, waveform, destination, endFrequency) {
        const oscillator = audioCtx.createOscillator();
        const noteGain = audioCtx.createGain();
        oscillator.type = waveform;
        oscillator.frequency.setValueAtTime(frequency, startTime);
        if (endFrequency) oscillator.frequency.exponentialRampToValueAtTime(endFrequency, startTime + duration);
        noteGain.gain.setValueAtTime(0.0001, startTime);
        noteGain.gain.exponentialRampToValueAtTime(Math.max(volume, 0.0001), startTime + 0.015);
        noteGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);
        oscillator.connect(noteGain);
        noteGain.connect(destination);
        oscillator.onended = () => {
            oscillator.disconnect();
            noteGain.disconnect();
        };
        oscillator.start(startTime);
        oscillator.stop(startTime + duration + 0.01);
    }

    function playUiSound(cueName) {
        const cues = {
            click: { notes: [620], duration: 0.045, gap: 0.04, volume: 0.07, waveform: 'square' },
            open: { notes: [440, 660], duration: 0.11, gap: 0.07, volume: 0.075, waveform: 'triangle' },
            close: { notes: [660, 440], duration: 0.1, gap: 0.065, volume: 0.07, waveform: 'triangle' },
            success: { notes: [523, 659, 784], duration: 0.14, gap: 0.085, volume: 0.08, waveform: 'sine' },
            error: { notes: [220, 165], duration: 0.16, gap: 0.12, volume: 0.09, waveform: 'square' },
            login: { notes: [392, 523, 659], duration: 0.14, gap: 0.09, volume: 0.075, waveform: 'triangle' },
            shutdown: { notes: [523, 392, 262], duration: 0.2, gap: 0.13, volume: 0.07, waveform: 'sine' }
        };
        const cue = cues[cueName];
        if (!cue || !userSettings.soundEffectsEnabled || !initAudioContext()) return;

        const now = audioCtx.currentTime;
        cue.notes.forEach((frequency, index) => {
            playTone(frequency, now + index * cue.gap, cue.duration, cue.volume, cue.waveform, effectsBus);
        });
    }

    function stopMusicPlayback() {
        if (musicTimer) {
            clearInterval(musicTimer);
            musicTimer = null;
        }
    }

    function playMusicStep() {
        if (!userSettings.musicEnabled || !initAudioContext()) return;
        const track = musicTracks[currentMusicScene];
        const stepDuration = 60 / track.bpm / 2;
        const noteIndex = musicStep % track.motif.length;
        const barIndex = Math.floor(musicStep / track.motif.length) % track.roots.length;
        const root = track.roots[barIndex];
        const now = audioCtx.currentTime;
        const melodyFrequency = root * Math.pow(2, (12 + track.motif[noteIndex]) / 12);

        playTone(melodyFrequency, now, stepDuration * 0.78, 0.16, 'triangle', musicBus);
        if (noteIndex === 0) {
            playTone(root, now, stepDuration * 7.5, 0.09, 'sine', musicBus);
            playTone(root * 1.5, now, stepDuration * 5, 0.045, 'sine', musicBus);
        }
        musicStep++;
    }

    function startMusicScene(sceneName) {
        if (!musicTracks[sceneName]) return;
        currentMusicScene = sceneName;
        stopMusicPlayback();
        if (!userSettings.musicEnabled || !initAudioContext()) {
            updateAudioMix();
            return;
        }

        musicStep = 0;
        updateAudioMix();
        playMusicStep();
        musicTimer = setInterval(playMusicStep, 60000 / musicTracks[sceneName].bpm / 2);
    }

    if (toggleMusic) {
        toggleMusic.checked = userSettings.musicEnabled;
        toggleMusic.addEventListener('change', (event) => {
            userSettings.musicEnabled = event.target.checked;
            saveUserSettings();
            if (userSettings.musicEnabled) startMusicScene(currentMusicScene);
            else {
                stopMusicPlayback();
                updateAudioMix();
            }
        });
    }
    if (toggleSfx) {
        toggleSfx.checked = userSettings.soundEffectsEnabled;
        toggleSfx.addEventListener('change', (event) => {
            userSettings.soundEffectsEnabled = event.target.checked;
            saveUserSettings();
            updateAudioMix();
        });
    }
    if (audioVolume) {
        audioVolume.value = Math.round(userSettings.audioVolume * 100);
        audioVolume.addEventListener('input', (event) => {
            userSettings.audioVolume = Number(event.target.value) / 100;
            saveUserSettings();
            updateAudioMix();
        });
    }

    function playNotificationSound() {
        if (!userSettings.soundEffectsEnabled || !initAudioContext()) return;
        const now = audioCtx.currentTime;
        playTone(783.99, now, 0.12, 0.12, 'square', effectsBus);
        playTone(1046.5, now + 0.1, 0.16, 0.1, 'square', effectsBus);
    }

    function playGlitchSound() {
        if (!userSettings.soundEffectsEnabled || !initAudioContext()) return;
        const now = audioCtx.currentTime;
        const bufferSize = Math.floor(audioCtx.sampleRate * 0.25);
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;

        const noise = audioCtx.createBufferSource();
        const noiseGain = audioCtx.createGain();
        noise.buffer = buffer;
        noiseGain.gain.setValueAtTime(0.12, now);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        noise.connect(noiseGain);
        noiseGain.connect(effectsBus);
        noise.onended = () => {
            noise.disconnect();
            noiseGain.disconnect();
        };
        noise.start(now);
    }

    function playGunshotAndFlash() {
        const hasSound = userSettings.soundEffectsEnabled && initAudioContext();
        const now = hasSound ? audioCtx.currentTime : 0;
        const flashDiv = document.createElement('div');
        Object.assign(flashDiv.style, {
            position: 'fixed',
            top: '0',
            left: '0',
            width: '100vw',
            height: '100vh',
            backgroundColor: '#ffffff',
            zIndex: '999999',
            pointerEvents: 'none',
            opacity: '1',
            transition: 'opacity 0.6s ease-out, background-color 0.25s ease-out'
        });
        document.body.appendChild(flashDiv);

        setTimeout(() => {
            flashDiv.style.backgroundColor = '#8b0000';
            flashDiv.style.opacity = '0.85';
        }, 70);
        setTimeout(() => {
            flashDiv.style.opacity = '0';
            setTimeout(() => flashDiv.remove(), 650);
        }, 220);

        if (!hasSound) return;
        const bufferSize = Math.floor(audioCtx.sampleRate * 0.9);
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.14));
        }

        const noise = audioCtx.createBufferSource();
        const filter = audioCtx.createBiquadFilter();
        const shotGain = audioCtx.createGain();
        noise.buffer = buffer;
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2200, now);
        filter.frequency.exponentialRampToValueAtTime(180, now + 0.65);
        shotGain.gain.setValueAtTime(0.18, now);
        shotGain.gain.exponentialRampToValueAtTime(0.001, now + 0.85);
        noise.connect(filter);
        filter.connect(shotGain);
        shotGain.connect(effectsBus);
        noise.onended = () => {
            noise.disconnect();
            filter.disconnect();
            shotGain.disconnect();
        };
        noise.start(now);

        playTone(150, now, 0.28, 0.16, 'sawtooth', effectsBus, 28);
    }

    // ==========================================
    // 7. ДВУЯЗЫЧНОСТЬ И ЛОКАЛИЗАЦИЯ
    // ==========================================
    let currentLang = userSettings.lang || 'ru';
    const selectLang = document.getElementById('select-lang');

    const translations = {
        ru: {
            startButton: "Пуск",
            playIcon: "Начать смену",
            mailIcon: "Почта (Mail96)",
            cargoIcon: "CargoData 96",
            terminalIcon: "Терминал",
            browserIcon: "Браузер",
            settingsIcon: "Настройки",
            winTitle: "Настройки системы Doors 96",
            legendVideo: "Видео и Дисплей (CRT)",
            labelScanlines: "Полосы сканирования (Scanlines)",
            labelSpeed: "Скорость полос:",
            labelCurved: "Эффект выгнутого стекла (Curvature)",
            terminalWinTitle: "MS-DOS Terminal v1.0",
            terminalWelcome: "Doors OS Terminal [Version 1.09.1997]\n(C) Copyright 1997 Doors Corp. Type 'help' for commands.\n",
            legendAudio: "Звук и аудио",
            labelMusic: "Фоновая музыка",
            labelSfx: "Звуковые эффекты",
            labelAudioVolume: "Громкость:",
            legendPersonalization: "Персонализация",
            labelDesktopColor: "Фон рабочего стола:",
            legendLang: "Язык системы / Language",
            labelLang: "Выберите язык:",
            legendSystem: "Система",
            colorTeal: "Бирюзовый",
            colorNavy: "Тёмно-синий",
            colorGray: "Серый",
            colorPurple: "Пурпурный",
            actionResultLabel: "Ответ оператора отправлен:",
            browserGo: "Перейти",
            cheatTitle: "DEBUG / CHEAT MENU [666]",
            cheatCurrentDay: "Текущий день:",
            cheatCode: "Код #308 введён в терминал:",
            cheatToggleCode: "Переключить (Да / Нет)",
            cheatActions: "Быстрые действия:",
            cheatFinishShift: "Завершить заказы смены (к финалу дня)",
            cheatResetProgress: "Сбросить сохранение",
            cheatCodeYes: "ДА",
            cheatCodeNo: "НЕТ",
            startExit: "Завершение работы...",
            bootDate: "11 апреля 1997 года",
            bootSub: "Первый рабочий день",
            lockUser: "Артём",
            lockPlaceholder: "Пароль",
            lockBtn: "Войти",
            supTitle: "Сообщение от Супервайзера",
            supText: "Привет, Артём! Поздравляю с началом смены. Твой пароль от системы: <b>1997</b>. Введи его для входа.",
            wrongPass: "Неверный пароль!",
            resetBtn: "Сбросить весь прогресс",
            resetConfirm: "Вы уверены, что хотите сбросить весь прогресс игры?",
            mailWinTitle: "Mail96 - Входящие сообщения",
            mailPlaceholder: "Выберите письмо из списка слева...",
            actionTitle: "Решение оператора:",
            btnApprove: "Оформить заказ",
            btnReject: "Отклонить",
            rejectReason: "Укажите причину отказа:",
            confirmReject: "Подтвердить отказ",
            cancelReject: "Назад",
            optDefault: "Выберите поле...",
            optWeight: "Вес отсутствует или не совпадает",
            optRoute: "Маршрут отсутствует или не совпадает",
            optName: "Имя заказчика отсутствует или не совпадает",
            optCargo: "Тип груза отсутствует или не совпадает",
            optPermit: "Код допуска отсутствует или не совпадает",
            optSeal: "Номер пломбы отсутствует или не совпадает",
            windowMinimize: "Свернуть",
            windowMaximize: "На весь экран",
            cargoWinTitle: "CargoData 96 - Терминал грузоперевозок",
            cargoDbStatus: "БАЗА ДАННЫХ:",
            cargoErrors: "ОШИБКИ:",
            cargoActiveTitle: "Текущий активный заказ",
            cargoSelectPrompt: "Выберите заявку в Mail96 для просмотра накладной...",
            browserWinTitle: "Doors Web Explorer 1.0",
            browserIntranetTitle: "Внутренняя сеть Doors Logistics",
            browserIntranetText: "Добро пожаловать в рабочую сеть. Обрабатывайте накладные вовремя и следите за обновлениями в Mail96.",
            cheatDay: "День",
            cheatCurrentDay: "Текущий день:",
            cheatCode: "Код #308 введён в терминал:",
            cheatToggleCode: "Переключить (Да / Нет)",
            cheatActions: "Быстрые действия:",
            cheatFinishShift: "Завершить заказы смены (к финалу дня)",
            cheatResetProgress: "Сбросить сохранение",
            cheatCodeYes: "ДА",
            cheatCodeNo: "НЕТ"
        },
        en: {
            startButton: "Start",
            playIcon: "Start Shift",
            mailIcon: "Mail (Mail96)",
            cargoIcon: "CargoData 96",
            terminalIcon: "Terminal",
            browserIcon: "Browser",
            settingsIcon: "Settings",
            winTitle: "Doors 96 System Settings",
            legendVideo: "Video & Display (CRT)",
            labelScanlines: "Scanlines Effect",
            labelSpeed: "Scanline Speed:",
            labelCurved: "Curved Glass (Curvature)",
            terminalWinTitle: "MS-DOS Terminal v1.0",
            terminalWelcome: "Doors OS Terminal [Version 1.09.1997]\n(C) Copyright 1997 Doors Corp. Type 'help' for commands.\n",
            legendAudio: "Sound & Audio",
            labelMusic: "Background soundtrack",
            labelSfx: "Sound effects",
            labelAudioVolume: "Volume:",
            legendPersonalization: "Personalization",
            labelDesktopColor: "Desktop Background:",
            legendLang: "System Language",
            labelLang: "Select Language:",
            legendSystem: "System",
            colorTeal: "Teal",
            colorNavy: "Navy",
            colorGray: "Gray",
            colorPurple: "Purple",
            actionResultLabel: "Operator response sent:",
            browserGo: "Go",
            cheatTitle: "DEBUG / CHEAT MENU [666]",
            cheatCurrentDay: "Current day:",
            cheatCode: "Code #308 entered in terminal:",
            cheatToggleCode: "Toggle (Yes / No)",
            cheatActions: "Quick actions:",
            cheatFinishShift: "Complete shift orders (day finale)",
            cheatResetProgress: "Reset save",
            cheatCodeYes: "YES",
            cheatCodeNo: "NO",
            startExit: "Shut Down...",
            bootDate: "April 11, 1997",
            bootSub: "First Working Day",
            lockUser: "John",
            lockPlaceholder: "Password",
            lockBtn: "Log in",
            supTitle: "Message from Supervisor",
            supText: "Hello John! Welcome to your shift. Your system password is: <b>1997</b>. Enter it to log in.",
            wrongPass: "Invalid password!",
            resetBtn: "Reset Game Progress",
            resetConfirm: "Are you sure you want to reset all game progress?",
            mailWinTitle: "Mail96 - Inbox Messages",
            mailPlaceholder: "Select a message from the left list...",
            actionTitle: "Operator Decision:",
            btnApprove: "Approve Order",
            btnReject: "Reject Order",
            rejectReason: "Choose a reason for rejection:",
            confirmReject: "Confirm Rejection",
            cancelReject: "Back",
            optDefault: "Select a field...",
            optWeight: "Weight missing or mismatched",
            optRoute: "Route missing or mismatched",
            optName: "Customer name missing or mismatched",
            optCargo: "Cargo type missing or mismatched",
            optPermit: "Permit code missing or mismatched",
            optSeal: "Seal number missing or mismatched",
            windowMinimize: "Minimize",
            windowMaximize: "Maximize",
            cargoWinTitle: "CargoData 96 - Freight Terminal",
            cargoDbStatus: "DATABASE:",
            cargoErrors: "ERRORS:",
            cargoActiveTitle: "Currently Active Order",
            cargoSelectPrompt: "Select a request in Mail96 to view details...",
            browserWinTitle: "Doors Web Explorer 1.0",
            browserIntranetTitle: "Doors Logistics Intranet",
            browserIntranetText: "Welcome to the corporate network. Process waybills on time and check Mail96 for updates.",
            cheatDay: "Day",
            cheatCurrentDay: "Current day:",
            cheatCode: "Code #308 entered in terminal:",
            cheatToggleCode: "Toggle (Yes / No)",
            cheatActions: "Quick actions:",
            cheatFinishShift: "Complete shift orders (day finale)",
            cheatResetProgress: "Reset save",
            cheatCodeYes: "YES",
            cheatCodeNo: "NO"
        }
    };

    function updateLanguage(lang) {
        const t = translations[lang];
        if (!t) return;

        currentLang = lang;
        userSettings.lang = lang;
        document.documentElement.lang = lang;
        saveUserSettings();

        const staticText = {
            'win-title': t.winTitle,
            'legend-video': t.legendVideo,
            'label-scanlines': t.labelScanlines,
            'label-speed': t.labelSpeed,
            'label-curved': t.labelCurved,
            'legend-audio': t.legendAudio,
            'label-music': t.labelMusic,
            'label-sfx': t.labelSfx,
            'label-audio-volume': t.labelAudioVolume,
            'legend-personalization': t.legendPersonalization,
            'label-desktop-color': t.labelDesktopColor,
            'legend-lang': t.legendLang,
            'label-lang': t.labelLang,
            'legend-system': t.legendSystem,
            'desktop-color-teal': t.colorTeal,
            'desktop-color-navy': t.colorNavy,
            'desktop-color-gray': t.colorGray,
            'desktop-color-purple': t.colorPurple,
            'action-result-label': t.actionResultLabel,
            'browser-go-btn': t.browserGo,
            'cargo-db-label': t.cargoDbStatus,
            'cargo-errors-label': t.cargoErrors,
            'cargo-active-title': t.cargoActiveTitle,
            'cargo-select-prompt': t.cargoSelectPrompt,
            'browser-intranet-title': t.browserIntranetTitle,
            'browser-intranet-text': t.browserIntranetText,
            'cheat-title': t.cheatTitle,
            'cheat-current-day-label': t.cheatCurrentDay,
            'cheat-code-label': t.cheatCode,
            'cheat-toggle-code': t.cheatToggleCode,
            'cheat-actions-label': t.cheatActions,
            'cheat-finish-shift': t.cheatFinishShift,
            'cheat-reset-progress': t.cheatResetProgress
        };
        Object.keys(staticText).forEach(id => {
            const element = document.getElementById(id);
            if (element && staticText[id]) element.textContent = staticText[id];
        });
        document.querySelectorAll('[data-cheat-day]').forEach(button => {
            button.textContent = `${t.cheatDay} ${button.dataset.cheatDay}`;
        });

        const startBtnText = document.querySelector('#start-btn span');
        if (startBtnText) startBtnText.textContent = t.startButton;

        const labelPlay = document.getElementById('label-icon-play');
        const labelSettings = document.getElementById('label-icon-settings');
        const labelMail = document.getElementById('label-icon-mail');
        const labelCargo = document.getElementById('label-icon-cargo');
        const labelTerminal = document.getElementById('label-icon-terminal');
        const labelBrowser = document.getElementById('label-icon-browser');

        if (labelPlay) labelPlay.textContent = t.playIcon;
        if (labelSettings) labelSettings.textContent = t.settingsIcon;
        if (labelMail) labelMail.textContent = t.mailIcon;
        if (labelCargo) labelCargo.textContent = t.cargoIcon;
        if (labelTerminal) labelTerminal.textContent = t.terminalIcon;
        if (labelBrowser) labelBrowser.textContent = t.browserIcon;

        const startPlayText = document.querySelector('#start-play span:last-child');
        const startMailText = document.querySelector('#start-mail span:last-child');
        const startCargoText = document.querySelector('#start-cargo span:last-child');
        const startTerminalText = document.querySelector('#start-terminal span:last-child');
        const startBrowserText = document.querySelector('#start-browser span:last-child');
        const startSettingsText = document.querySelector('#start-settings span:last-child');
        const startExitText = document.querySelector('#start-exit span:last-child');

        if (startPlayText) startPlayText.textContent = t.playIcon;
        if (startMailText) startMailText.textContent = t.mailIcon;
        if (startCargoText) startCargoText.textContent = t.cargoIcon;
        if (startTerminalText) startTerminalText.textContent = t.terminalIcon;
        if (startBrowserText) startBrowserText.textContent = t.browserIcon;
        if (startSettingsText) startSettingsText.textContent = t.settingsIcon;
        if (startExitText) startExitText.textContent = t.startExit;

        const bootDate = document.getElementById('boot-date');
        const bootSub = document.getElementById('boot-sub');
        const lockUser = document.getElementById('lock-user');
        const lockPassInput = document.getElementById('lock-pass');
        const lockBtn = document.getElementById('lock-btn');
        const supTitle = document.getElementById('sup-title');
        const supText = document.getElementById('sup-text');

        if (bootDate) bootDate.textContent = currentLang === 'ru' ? `День ${gameState.currentDay} (${gameState.date})` : `Day ${gameState.currentDay} (${gameState.date})`;
        if (bootSub) bootSub.textContent = t.bootSub;
        if (lockUser) lockUser.textContent = t.lockUser;
        if (lockPassInput) lockPassInput.placeholder = t.lockPlaceholder;
        if (lockPassInput) lockPassInput.setAttribute('aria-label', t.lockPlaceholder);
        if (lockBtn) lockBtn.textContent = t.lockBtn;
        if (supTitle) supTitle.textContent = t.supTitle;
        if (supText) supText.innerHTML = t.supText;

        const btnReset = document.getElementById('btn-reset-progress');
        if (btnReset) btnReset.textContent = t.resetBtn;

        const mailWinTitle = document.getElementById('mail-win-title');
        const mailPlaceholder = document.getElementById('mail-placeholder');
        const actionTitle = document.getElementById('action-title');
        const btnApprove = document.getElementById('btn-approve-order');
        const btnReject = document.getElementById('btn-reject-order');
        const rejectReasonLabel = document.getElementById('reject-reason-label');
        const confirmReject = document.getElementById('confirm-reject-order');
        const cancelReject = document.getElementById('cancel-reject-order');
        const selectMissing = document.getElementById('select-missing-field');
        const cargoWinTitle = document.getElementById('cargo-win-title');

        if (mailWinTitle) mailWinTitle.textContent = t.mailWinTitle;
        if (mailPlaceholder) mailPlaceholder.textContent = t.mailPlaceholder;
        if (actionTitle) actionTitle.textContent = t.actionTitle;
        if (btnApprove) btnApprove.textContent = t.btnApprove;
        if (btnReject) btnReject.textContent = t.btnReject;
        if (rejectReasonLabel) rejectReasonLabel.textContent = t.rejectReason;
        if (confirmReject) confirmReject.textContent = t.confirmReject;
        if (cancelReject) cancelReject.textContent = t.cancelReject;
        if (cargoWinTitle) cargoWinTitle.textContent = t.cargoWinTitle;
        const browserWinTitle = document.getElementById('browser-win-title');
        const terminalWinTitle = document.getElementById('term-win-title');
        if (browserWinTitle) browserWinTitle.textContent = t.browserWinTitle;
        if (terminalWinTitle) terminalWinTitle.textContent = t.terminalWinTitle;
        const terminalWelcome = document.getElementById('term-welcome');
        if (terminalWelcome) terminalWelcome.textContent = t.terminalWelcome;

        if (selectMissing) {
            selectMissing.options[0].textContent = t.optDefault;
            selectMissing.options[1].textContent = t.optWeight;
            selectMissing.options[2].textContent = t.optRoute;
            selectMissing.options[3].textContent = t.optName;
            selectMissing.options[4].textContent = t.optCargo;
            selectMissing.options[5].textContent = t.optPermit;
            selectMissing.options[6].textContent = t.optSeal;
        }

        document.querySelectorAll('[data-window-action="minimize"]').forEach(button => {
            button.title = t.windowMinimize;
            button.setAttribute('aria-label', t.windowMinimize);
        });
        document.querySelectorAll('[data-window-action="maximize"]').forEach(button => {
            button.title = t.windowMaximize;
            button.setAttribute('aria-label', t.windowMaximize);
        });
        document.querySelectorAll('.window').forEach(updateTaskbarButton);

        if (gameState.currentDay >= 4) {
            document.querySelectorAll('[data-day-four-only]').forEach(option => {
                option.hidden = false;
            });
        }

        renderMailList();
        if (selectedMail) selectMail(selectedMail);
    }

    if (selectLang) {
        selectLang.value = currentLang;
        selectLang.addEventListener('change', (e) => {
            updateLanguage(e.target.value);
        });
    }

    // ==========================================
    // 8. ЗАПУСК И ОБРАБОТКА ПОЧТЫ И СМЕНЫ
    // ==========================================
    function getCurrentDayData() {
        if (daysData[gameState.currentDay]) return daysData[gameState.currentDay];
        if (gameState.currentDay === 7) {
            daysData[7] = {
                date: "17.04.1997",
                totalOrders: 0,
                mails: [{
                    id: 700,
                    sender: "supervisor@doors.net",
                    subject: { ru: "Внеплановый отпуск", en: "Unexpected Leave" },
                    text: {
                        ru: "Из-за череды системных сбоев компания отправляет вас в семидневный отпуск. Пока мы разбираемся в происходящем, не подключайте компьютер к рабочей сети.",
                        en: "Following a series of system incidents, the company is placing you on seven days of leave. Do not connect your computer to the work network while we investigate."
                    },
                    isInstruction: true,
                    isRead: false
                }]
            };
            return daysData[7];
        }
        if (gameState.currentDay === 19) {
            daysData[19] = {
                date: "29.04.1997",
                totalOrders: 0,
                mails: [{
                    id: 1900,
                    sender: "system@doors.net",
                    subject: { ru: "КРИТИЧЕСКАЯ ОШИБКА", en: "CRITICAL SYSTEM FAILURE" },
                    text: {
                        ru: "СИСТЕМНЫЙ СБОЙ. Рабочая станция повреждена. Сохраните данные и выключите компьютер.",
                        en: "SYSTEM FAILURE. Workstation corrupted. Save your data and shut down the computer."
                    },
                    isInstruction: true,
                    isRead: false
                }]
            };
            return daysData[19];
        }
        if (gameState.currentDay === 20) {
            const regularOrders = daysData[4].mails.slice(1)
                .map((source, index) => makeGeneratedOrder(source, 20, index));
            regularOrders.push({
                id: 2007,
                sender: "dispatch@doors.net",
                subject: gameState.hackerHelped
                    ? { ru: "ПОДТВЕРЖДЕНИЕ ОТГРУЗКИ: контейнер #308", en: "SHIPMENT RELEASE: Container #308" }
                    : { ru: "СРОЧНО: изменение маршрута контейнера #308", en: "URGENT: Route change for Container #308" },
                text: gameState.hackerHelped
                    ? {
                        ru: "Служба контроля приостановила отгрузку уже одобренного контейнера #308. Подтвердите выпуск по исходной накладной.\nИмя: Олег Коршунов\nГруз: Дизельный генератор\nВес: 3400 кг\nМаршрут: Пермь -> Киров\nКод допуска: D-308-74\nНомер пломбы: PL-308-11\n\nСверьте запись CargoData и подтвердите отправку.",
                        en: "Compliance has placed the already-approved Container #308 on hold. Confirm release against the original manifest.\nName: Oleg Korshunov\nCargo: Diesel Generator\nWeight: 3400 kg\nRoute: Perm -> Kirov\nPermit code: D-308-74\nSeal number: PL-308-11\n\nCheck CargoData and confirm the shipment."
                    }
                    : {
                        ru: "Диспетчерская просит немедленно изменить маршрут одобренного контейнера #308.\nИмя: Олег Коршунов\nГруз: Дизельный генератор\nВес: 3400 кг\nМаршрут: Пермь -> Новгород\nКод допуска: D-308-74\nНомер пломбы: PL-308-11\n\nПроверьте запись CargoData перед подтверждением.",
                        en: "Dispatch requests an immediate route change for approved Container #308.\nName: Oleg Korshunov\nCargo: Diesel Generator\nWeight: 3400 kg\nRoute: Perm -> Novgorod\nPermit code: D-308-74\nSeal number: PL-308-11\n\nCheck the CargoData record before confirming."
                    },
                isValid: gameState.hackerHelped,
                missingField: gameState.hackerHelped ? null : "route",
                cargoData: {
                    name: { ru: "Олег Коршунов", en: "Oleg Korshunov" },
                    cargo: { ru: "Дизельный генератор", en: "Diesel Generator" },
                    weight: "3400 kg",
                    route: "Perm -> Kirov",
                    permitCode: "D-308-74",
                    sealNumber: "PL-308-11"
                },
                isRead: false,
                processed: false,
                delay: 50000
            });
            daysData[20] = {
                date: "30.04.1997",
                totalOrders: 7,
                mails: [{
                    id: 2000,
                    sender: "supervisor@doors.net",
                    subject: { ru: "Сверка перед отправкой контейнера #308", en: "Final check before Container #308 ships" },
                    text: {
                        ru: "Сегодня семь последних заявок. Сверяйте каждую с CargoData, не подтверждайте изменения только из-за пометки «срочно». Контейнер #308 уже одобрен; любое изменение маршрута сначала проверьте по исходной записи. При подозрительной активности сохраните журнал терминала и сообщите руководителю.",
                        en: "Seven final requests are scheduled today. Compare each one with CargoData; do not approve changes just because they are marked urgent. Container #308 is already approved—verify any route change against the original record. Preserve the Terminal log and report suspicious activity to your supervisor."
                    },
                    isInstruction: true,
                    isRead: false
                }, ...regularOrders]
            };
            return daysData[20];
        }
        if (gameState.currentDay >= 6 && gameState.currentDay <= 18) {
            const day = gameState.currentDay;
            const sourceOrders = daysData[4].mails.slice(1).concat(daysData[3].mails[1]);
            const instruction = day === 6
                ? (gameState.hackerHelped
                    ? {
                        ru: "Новая задача: в Терминале подготовь архив C:\\ARCHIVE\\DAY06.MANIFEST. Сегодня также поступят 8 заявок.",
                        en: "New task: use the Terminal to prepare C:\\ARCHIVE\\DAY06.MANIFEST. You will also receive 8 requests today."
                    }
                    : {
                        ru: "Система передала вам 8 заявок. Соблюдайте стандартную процедуру проверки.",
                        en: "The system assigned 8 requests. Follow the standard verification procedure."
                    })
                : day === 16
                    ? {
                        ru: "Контроль усилен: теперь у каждой накладной проверяйте маршрут, код допуска и номер пломбы. Хакер пытался получить доступ последние два дня, но новых заданий пока нет.",
                        en: "Security is stricter: verify the route, permit code, and seal number on every waybill. The hacker tried to access your system over the last two days, but has no new tasks for now."
                    }
                    : {
                        ru: `Рабочий день ${day}. Обработайте все ${sourceOrders.length + 1} заявок.`,
                        en: `Workday ${day}. Process all ${sourceOrders.length + 1} requests.`
                    };
            const mails = [{
                id: day * 100,
                sender: "supervisor@doors.net",
                subject: day === 6
                    ? { ru: "План смены", en: "Shift Plan" }
                    : day === 16
                        ? { ru: "Усиленная проверка системы", en: "Enhanced System Audit" }
                        : { ru: `Смена ${day}`, en: `Shift ${day}` },
                text: instruction,
                isInstruction: true,
                isRead: false
            }];
            if (day === 6 && gameState.hackerHelped) {
                mails.push({
                    id: 601,
                    sender: "unknown_node@doors.net",
                    subject: { ru: "Новая задача", en: "A New Task" },
                    text: {
                        ru: "Подготовь архив одобренного манифеста в Терминале. Введи команду: copy c:\\cargodata\\308.manifest c:\\archive\\day06.manifest. Параллельно обработай все 8 заявок.",
                        en: "Prepare an archive of the approved manifest in the Terminal. Enter: copy c:\\cargodata\\308.manifest c:\\archive\\day06.manifest. Process all 8 requests as well."
                    },
                    isInstruction: true,
                    isRead: false,
                    isDay6Task: true,
                    delay: 2000
                });
            }
            sourceOrders.forEach((source, index) => {
                mails.push(makeGeneratedOrder(source, day, index));
            });
            mails.push(makeMemeOrder(day, sourceOrders.length));
            daysData[day] = {
                date: `${10 + day}.04.1997`,
                totalOrders: sourceOrders.length + 1,
                mails
            };
            return daysData[day];
        }
        return null;
    }

    function initShiftMails() {
        const dayData = getCurrentDayData();
        if (!dayData) {
            activeMails = [];
            return;
        }
        activeMails = dayData.mails.length ? [dayData.mails[0]] : [];
    }

    let incomingMailTimeouts = [];

    function scheduleIncomingMail(callback, delay) {
        const timer = setTimeout(() => {
            incomingMailTimeouts = incomingMailTimeouts.filter(activeTimer => activeTimer !== timer);
            callback();
        }, delay);
        incomingMailTimeouts.push(timer);
    }

    function resetShiftState() {
        incomingMailTimeouts.forEach(clearTimeout);
        incomingMailTimeouts = [];
        operatorErrors = 0;
        completedOrdersCount = 0;
        isShiftFullyCompleted = false;
        day3CompletionMailScheduled = false;
        if (evidenceCleanupTimer) clearInterval(evidenceCleanupTimer);
        evidenceCleanupTimer = null;
        activeEvidenceCleanup = null;
        selectedMail = null;
        initShiftMails();
        renderMailList();

        const errorsElem = document.getElementById('cargo-errors-count');
        if (errorsElem) errorsElem.textContent = '0 / 3';
        const mailContent = document.getElementById('mail-content');
        if (mailContent) {
            mailContent.innerHTML = `<i style="color: #666;" id="mail-placeholder">${translations[currentLang].mailPlaceholder}</i>`;
        }
        const mailActions = document.getElementById('mail-actions');
        if (mailActions) mailActions.style.display = 'none';
        updateCargoDataCard({ isInstruction: true });

        const badge = document.getElementById('mail-badge');
        if (badge) badge.style.display = 'none';
    }

    function scheduleDayMails(dayData) {
        dayData.mails.slice(1).forEach(mail => {
            scheduleIncomingMail(() => {
                activeMails.push(mail);
                renderMailList();
                playNotificationSound();

                const badge = document.getElementById('mail-badge');
                if (badge) {
                    badge.style.display = 'block';
                    badge.textContent = '!';
                }
            }, mail.delay);
        });
    }

    const evidenceCleanupSteps = [
        {
            command: "del c:\\system\\logs\\remote308.log",
            prompt: {
                ru: "Шаг 1: Удали журнал удалённого доступа.",
                en: "Step 1: Delete the remote-access log."
            }
        },
        {
            command: "del c:\\mail96\\cache\\supervlsor.msg",
            prompt: {
                ru: "Шаг 2: Удали кэш поддельного письма.",
                en: "Step 2: Delete the spoofed-email cache."
            }
        },
        {
            command: "erase c:\\cargodata\\308.override",
            prompt: {
                ru: "Шаг 3: Удали запись об обходе контейнера #308.",
                en: "Step 3: Erase the Container #308 override record."
            }
        }
    ];

    function updateEvidenceCleanupStatus() {
        if (!activeEvidenceCleanup) return;

        const step = evidenceCleanupSteps[activeEvidenceCleanup.step];
        const statusText = step
            ? `${currentLang === 'ru' ? 'ВРЕМЯ' : 'TIME'}: ${activeEvidenceCleanup.secondsLeft}s\n` +
              `${currentLang === 'ru' ? 'ШАГ' : 'STEP'}: ${activeEvidenceCleanup.step + 1} / ${evidenceCleanupSteps.length}\n` +
              `${step.prompt[currentLang]}\n> ${step.command.toUpperCase()}\n\n` +
              (currentLang === 'ru'
                  ? `Ошибок: ${activeEvidenceCleanup.mistakes} / 3`
                  : `Mistakes: ${activeEvidenceCleanup.mistakes} / 3`)
            : "";
        const mailStatus = document.getElementById('day5-cleanup-status');
        if (mailStatus && selectedMail === activeEvidenceCleanup.mail) mailStatus.textContent = statusText;
        const terminalStatus = document.getElementById('day5-terminal-cleanup-status');
        if (terminalStatus) terminalStatus.textContent = statusText;
    }

    function finishEvidenceCleanup(caught) {
        if (evidenceCleanupTimer) clearInterval(evidenceCleanupTimer);
        evidenceCleanupTimer = null;
        const terminalStatus = document.getElementById('day5-terminal-cleanup-status');
        if (terminalStatus) terminalStatus.remove();
        const cleanup = activeEvidenceCleanup;
        activeEvidenceCleanup = null;
        if (!cleanup) return;

        if (caught) {
            if (cleanup.day === 5) {
                gameState.day5Caught = true;
            } else {
                gameState.day7EvidenceCleaned = false;
            }
            gameState.day5EvidenceCleaned = false;
            localStorage.setItem('doors96_save', JSON.stringify(gameState));
            const caughtMail = {
                id: cleanup.day === 5 ? 506 : 706,
                sender: "supervisor@doors.net",
                subject: { ru: "Попытка удалить данные обнаружена", en: "Unauthorized Deletion Detected" },
                text: {
                    ru: cleanup.day === 5
                        ? "Система безопасности зафиксировала подозрительную активность. Проверка продолжится; ждите решения руководства."
                        : "Служба безопасности заметила следы попытки удалить данные. Проверка назначена на День 14.",
                    en: cleanup.day === 5
                        ? "Security logged suspicious activity. The investigation will continue; wait for management's decision."
                        : "Security detected traces of attempted data deletion. An interview is scheduled for Day 14."
                },
                isInstruction: true,
                isRead: false
            };
            activeMails.push(caughtMail);
            isShiftFullyCompleted = true;
            renderMailList();
            selectMail(caughtMail);
            playNotificationSound();
            if (cleanup.day === 5) {
                triggerEnding(
                    "КОНЦОВКА: АРЕСТ",
                    "ENDING: ARRESTED",
                    "Служба безопасности обнаружила попытку скрыть следы взлома. Вас задерживают.",
                    "Security caught you trying to cover up the intrusion. You are under arrest."
                );
            }
            return;
        }

        if (cleanup.day === 5) {
            gameState.day5EvidenceCleaned = true;
        } else {
            gameState.day7EvidenceCleaned = true;
        }
        localStorage.setItem('doors96_save', JSON.stringify(gameState));
        const termOutput = document.getElementById('term-output');
        if (termOutput) {
            termOutput.textContent += currentLang === 'ru'
                ? "[ВСЕ СЛЕДЫ УДАЛЕНЫ]\nОжидай завершения проверки.\n"
                : "[ALL TRACES REMOVED]\nWait for the inspection to finish.\n";
            termOutput.scrollTop = termOutput.scrollHeight;
        }

        const cleanupMail = {
            id: cleanup.day === 5 ? 504 : 704,
            sender: cleanup.assisted ? "supervlsor@doors.net" : "system@doors.net",
            subject: { ru: "Следы удалены — начинается проверка", en: "Traces Erased — Inspection Starting" },
            text: {
                ru: "Отлично. Все три следа удалены. Служба безопасности уже проверяет компьютер. Не отходи от терминала.",
                en: "Good. All three traces are gone. Security is inspecting the computer now. Stay at the terminal."
            },
            isInstruction: true,
            isRead: false
        };
        activeMails.push(cleanupMail);
        renderMailList();
        selectMail(cleanupMail);
        playNotificationSound();

        setTimeout(() => {
            const inspectionMail = {
                id: cleanup.day === 5 ? 505 : 705,
                sender: "supervisor@doors.net",
                subject: { ru: "Проверка компьютера завершена", en: "Workstation Inspection Complete" },
                text: {
                    ru: "Проверка завершена. Нарушений в системных журналах не обнаружено. На сегодня вы свободны.",
                    en: "The inspection is complete. No irregularities were found in the system logs. You are free to go for today."
                },
                isInstruction: true,
                isRead: false
            };
            activeMails.push(inspectionMail);
            if (cleanup.day === 7) gameState.day7EvidenceCleaned = true;
            isShiftFullyCompleted = true;
            localStorage.setItem('doors96_save', JSON.stringify(gameState));
            renderMailList();
            selectMail(inspectionMail);
            playNotificationSound();
        }, 1800);
    }

    function startEvidenceCleanup(assisted, day) {
        const cleanupDay = day || 5;
        const cleanupMail = {
            id: cleanupDay === 5 ? 503 : 703,
            sender: assisted ? "supervlsor@doors.net" : "system@doors.net",
            subject: assisted
                ? { ru: "Быстро, убираем следы", en: "Quick, Cover Our Tracks" }
                : { ru: "Диагностика рабочей станции", en: "Workstation Diagnostics" },
            text: {
                ru: assisted
                    ? "Ты помог мне с контейнером #308, поэтому теперь я помогу тебе. Служба безопасности скоро проверит компьютер. Я буду говорить, что удалять: вводи каждую команду в Терминале точно как написано. У тебя 60 секунд. Три ошибки — и тебя раскроют."
                    : "Семь дней отпуска. Проверь системные журналы и удали следы взлома самостоятельно. У тебя 50 секунд; три ошибки — и служба безопасности заметит.",
                en: assisted
                    ? "You helped me with Container #308, so now I'll help you. Security will inspect the computer soon. I'll tell you what to erase: type each command in the Terminal exactly as shown. You have 60 seconds. Three mistakes and they'll catch you."
                    : "Seven days of leave. Inspect the system logs and remove the intrusion traces yourself. You have 50 seconds; three mistakes and security will notice."
            },
            cleanupGame: true,
            isInstruction: true,
            isRead: false
        };
        activeEvidenceCleanup = {
            mail: cleanupMail,
            step: 0,
            secondsLeft: assisted ? 60 : 50,
            mistakes: 0,
            assisted: assisted,
            day: cleanupDay
        };
        activeMails.push(cleanupMail);
        renderMailList();
        setTimeout(() => selectMail(cleanupMail), 0);

        const terminalWindow = document.getElementById('window-terminal');
        if (terminalWindow) {
            terminalWindow.classList.add('active');
            terminalWindow.classList.remove('minimized');
            focusWindow(terminalWindow);
            updateTaskbarButton(terminalWindow);
        }
        const termInput = document.getElementById('term-input');
        if (termInput) {
            const terminalStatus = document.createElement('pre');
            terminalStatus.id = 'day5-terminal-cleanup-status';
            terminalStatus.style.whiteSpace = 'pre-wrap';
            terminalStatus.style.color = '#00ff00';
            terminalStatus.style.marginBottom = '6px';
            termInput.parentElement.parentElement.insertBefore(terminalStatus, termInput.parentElement);
            termInput.focus();
        }

        updateEvidenceCleanupStatus();
        evidenceCleanupTimer = setInterval(() => {
            if (!activeEvidenceCleanup) return;
            activeEvidenceCleanup.secondsLeft--;
            updateEvidenceCleanupStatus();
            if (activeEvidenceCleanup.secondsLeft <= 0) finishEvidenceCleanup(true);
        }, 1000);
        playNotificationSound();
    }

    function handleEvidenceCleanupCommand(command) {
        const step = evidenceCleanupSteps[activeEvidenceCleanup.step];
        const termOutput = document.getElementById('term-output');
        if (command.trim().toLowerCase().replace(/\s+/g, ' ') === step.command) {
            if (termOutput) {
                termOutput.textContent += currentLang === 'ru'
                    ? "[СЛЕД УДАЛЁН]\n"
                    : "[TRACE REMOVED]\n";
                termOutput.scrollTop = termOutput.scrollHeight;
            }
            activeEvidenceCleanup.step++;
            if (activeEvidenceCleanup.step === evidenceCleanupSteps.length) {
                finishEvidenceCleanup(false);
            } else {
                updateEvidenceCleanupStatus();
                playUiSound('success');
            }
            return;
        }

        activeEvidenceCleanup.mistakes++;
        activeEvidenceCleanup.secondsLeft = Math.max(0, activeEvidenceCleanup.secondsLeft - 10);
        if (termOutput) {
            termOutput.textContent += currentLang === 'ru'
                ? "[ОШИБКА] Команда неверна. Служба безопасности фиксирует активность.\n"
                : "[ERROR] Wrong command. Security is logging this activity.\n";
            termOutput.scrollTop = termOutput.scrollHeight;
        }
        updateEvidenceCleanupStatus();
        playUiSound('error');
        if (activeEvidenceCleanup.mistakes >= 3 || activeEvidenceCleanup.secondsLeft <= 0) {
            finishEvidenceCleanup(true);
        }
    }

    function finishDay6IfReady() {
        const dayData = getCurrentDayData();
        if (gameState.currentDay !== 6 || !dayData ||
            completedOrdersCount < dayData.totalOrders ||
            !gameState.day6TaskComplete || gameState.day6ShiftComplete) return;

        gameState.day6ShiftComplete = true;
        localStorage.setItem('doors96_save', JSON.stringify(gameState));
        const completionMail = {
            id: 609,
            sender: gameState.hackerHelped ? "unknown_node@doors.net" : "supervisor@doors.net",
            subject: { ru: "Смена завершена", en: "Shift Complete" },
            text: gameState.hackerHelped
                ? {
                    ru: "Хорошо. Архив готов, и все восемь заявок обработаны. Пока новых задач нет.",
                    en: "Good. The archive is ready, and all eight requests are processed. No new tasks for now."
                }
                : {
                    ru: "Все восемь заявок обработаны. Система автоматически завершила подозрительную фоновую задачу.",
                    en: "All eight requests are processed. The system completed the suspicious background task automatically."
                },
            isInstruction: true,
            isRead: false
        };
        activeMails.push(completionMail);
        isShiftFullyCompleted = true;
        renderMailList();
        selectMail(completionMail);
        playNotificationSound();
    }

    function handleDay6Progress() {
        if (gameState.currentDay !== 6) return;

        if (!gameState.hackerHelped && completedOrdersCount >= 4 &&
            !gameState.day6HackerTookOver) {
            gameState.day6HackerTookOver = true;
            gameState.day6TaskComplete = true;
            localStorage.setItem('doors96_save', JSON.stringify(gameState));
            triggerAnomalyGlitch();
            const termOutput = document.getElementById('term-output');
            if (termOutput) {
                termOutput.textContent += currentLang === 'ru'
                    ? "[УДАЛЁННОЕ ПОДКЛЮЧЕНИЕ]\nФоновая задача выполнена без участия оператора.\n"
                    : "[REMOTE ACCESS]\nBackground task completed without operator input.\n";
                termOutput.scrollTop = termOutput.scrollHeight;
            }
            const takeoverMail = {
                id: 608,
                sender: "system@doors.net",
                subject: { ru: "Неизвестная активность в системе", en: "Unknown System Activity" },
                text: {
                    ru: "После нескольких заявок экран мигнул, а в Терминале появилась выполненная команда, которую вы не вводили. Похоже, хакер сам сделал то, о чём раньше просил вас.",
                    en: "After several requests, the screen flickered and the Terminal showed a completed command you never entered. It looks like the hacker did what he used to ask you to do."
                },
                isInstruction: true,
                isRead: false
            };
            activeMails.push(takeoverMail);
            renderMailList();
            playNotificationSound();
        }

        finishDay6IfReady();
    }

    function showBlueScreen() {
        startMusicScene('critical');
        gameState.day19BlueScreenShown = true;
        localStorage.setItem('doors96_save', JSON.stringify(gameState));

        const blueScreen = document.createElement('div');
        blueScreen.id = 'doors96-blue-screen';
        blueScreen.className = 'bsod-screen';
        blueScreen.setAttribute('role', 'alert');
        blueScreen.setAttribute('aria-live', 'assertive');
        blueScreen.innerHTML = currentLang === 'ru'
            ? `<div class="bsod-content">
                <div class="bsod-header"><span>DOORS OS</span><span>СИСТЕМНЫЙ СБОЙ</span></div>
                <h1>Работа системы остановлена</h1>
                <p class="bsod-message">Обнаружена ошибка, из-за которой рабочая станция не может продолжить работу. Данные защищены от дальнейшего повреждения.</p>
                <div class="bsod-details">
                    <div>*** STOP: 0x00000308 (0x00000000, 0xD96F0308, 0x00000001, 0x00000000)</div>
                    <div>WORKSTATION_STATE_CORRUPTED</div>
                    <div>Адрес ошибки: 0xF000:0x3080</div>
                </div>
                <p class="bsod-help">Запишите код ошибки и дождитесь восстановления рабочей станции.</p>
                <div class="bsod-progress-label">Сохранение диагностических данных...</div>
                <div class="bsod-progress" aria-hidden="true"><span></span></div>
            </div>`
            : `<div class="bsod-content">
                <div class="bsod-header"><span>DOORS OS</span><span>SYSTEM FAILURE</span></div>
                <h1>The system has been halted</h1>
                <p class="bsod-message">An error has occurred and the workstation cannot continue. Your data has been protected from further damage.</p>
                <div class="bsod-details">
                    <div>*** STOP: 0x00000308 (0x00000000, 0xD96F0308, 0x00000001, 0x00000000)</div>
                    <div>WORKSTATION_STATE_CORRUPTED</div>
                    <div>Fault address: 0xF000:0x3080</div>
                </div>
                <p class="bsod-help">Record the error code and wait for the workstation to be restored.</p>
                <div class="bsod-progress-label">Saving diagnostic information...</div>
                <div class="bsod-progress" aria-hidden="true"><span></span></div>
            </div>`;
        const screenContainer = document.querySelector('.screen-container');
        (screenContainer || document.body).appendChild(blueScreen);
        playGlitchSound();

        setTimeout(() => {
            blueScreen.remove();
            const recoveryMail = {
                id: 1901,
                sender: "system@doors.net",
                subject: { ru: "Рабочая станция восстановлена", en: "Workstation Restored" },
                text: {
                    ru: "Система восстановлена из резервной копии. Завершите смену; завтра компьютер будет готов к работе.",
                    en: "The system was restored from backup. Finish the day; the computer will be ready tomorrow."
                },
                isInstruction: true,
                isRead: false
            };
            activeMails.push(recoveryMail);
            isShiftFullyCompleted = true;
            renderMailList();
            selectMail(recoveryMail);
            startMusicScene('office');
            playNotificationSound();
        }, 5000);
    }

    let day20IncidentStarted = false;
    let day20IncidentFinished = false;
    let day20SessionInspected = false;
    let day20EvidenceSaved = false;
    let day20SessionClosed = false;
    let day20SecondsRemaining = 180;
    let day20DeadlineInterval = null;
    let day20IncidentStatus = null;

    function updateDay20IncidentStatus() {
        if (!day20IncidentStatus) return;
        const formatCheck = (complete, label) => `${complete ? '[OK]' : '[  ]'} ${label}`;
        const minutes = String(Math.floor(day20SecondsRemaining / 60)).padStart(2, '0');
        const seconds = String(day20SecondsRemaining % 60).padStart(2, '0');
        const dayData = getCurrentDayData();
        const ordersTotal = dayData ? dayData.totalOrders : 0;
        const timerText = day20SessionClosed
            ? (currentLang === 'ru' ? 'ТРАНЗАКЦИЯ ОСТАНОВЛЕНА' : 'TRANSACTION STOPPED')
            : `${minutes}:${seconds}`;
        day20IncidentStatus.classList.toggle('is-urgent', day20SecondsRemaining <= 30 && !day20SessionClosed);
        const steps = currentLang === 'ru'
            ? [
                formatCheck(day20SessionInspected, 'СЕАНС ПРОВЕРЕН'),
                formatCheck(day20EvidenceSaved, 'ЖУРНАЛ СОХРАНЁН'),
                formatCheck(day20SessionClosed, 'СЕАНС ЗАКРЫТ')
            ]
            : [
                formatCheck(day20SessionInspected, 'SESSION INSPECTED'),
                formatCheck(day20EvidenceSaved, 'LOG SAVED'),
                formatCheck(day20SessionClosed, 'SESSION CLOSED')
            ];
        day20IncidentStatus.textContent = `${steps.join('  |  ')}  |  ${currentLang === 'ru' ? 'ЗАКАЗЫ' : 'ORDERS'} ${completedOrdersCount}/${ordersTotal}  |  ${timerText}`;
    }

    function completeDay20DefenseIfReady() {
        if (gameState.currentDay !== 20 || gameState.hackerHelped || day20IncidentFinished) return;
        const dayData = getCurrentDayData();
        if (!dayData || completedOrdersCount < dayData.totalOrders) return;
        if (day20EvidenceSaved && day20SessionClosed) finishDay20Incident(true);
    }

    function startDay20Incident() {
        if (gameState.currentDay !== 20 || day20IncidentStarted) return;
        day20IncidentStarted = true;
        startMusicScene('critical');
        triggerAnomalyGlitch();

        const terminal = document.getElementById('window-terminal');
        const output = document.getElementById('term-output');
        if (terminal) {
            terminal.classList.add('active');
            terminal.classList.remove('minimized');
            focusWindow(terminal);
            updateTaskbarButton(terminal);
        }
        if (output) {
            output.textContent += gameState.hackerHelped
                ? (currentLang === 'ru'
                    ? "\n[30.04.1997 08:14:03] СЛУЖБА КОНТРОЛЯ: ОТГРУЗКА #308 ПРИОСТАНОВЛЕНА\n[08:14:05] ИСХОДНОЕ РАЗРЕШЕНИЕ: ДЕЙСТВИТЕЛЬНО\n[08:14:06] ОЖИДАНИЕ ПОДТВЕРЖДЕНИЯ ОТГРУЗКИ\n\nПроверьте письмо диспетчерской и запись CargoData. До подтверждения отгрузки груз останется на складе.\n"
                    : "\n[04/30/1997 08:14:03] COMPLIANCE: SHIPMENT #308 ON HOLD\n[08:14:05] ORIGINAL AUTHORIZATION: VALID\n[08:14:06] AWAITING SHIPMENT RELEASE CONFIRMATION\n\nCheck Dispatch mail against CargoData. The shipment will remain at the depot until you confirm release.\n")
                : (currentLang === 'ru'
                    ? "\n[30.04.1997 08:14:03] НЕИЗВЕСТНЫЙ ВХОД: СЕАНС 14, УЗЕЛ 10.4.0.28\n[08:14:05] ЗАПРОС ИЗМЕНЕНИЯ МАРШРУТА: КОНТЕЙНЕР #308\n[08:14:06] ТЕКУЩАЯ ЗАПИСЬ: ПЕРМЬ -> КИРОВ\n[08:14:06] ТРАНЗАКЦИЯ БУДЕТ ПОДТВЕРЖДЕНА ЧЕРЕЗ 03:00\n\nЖурнал системы содержит запись. Изучите справку терминала и остановите запись до подтверждения транзакции.\n"
                    : "\n[04/30/1997 08:14:03] UNKNOWN LOGIN: SESSION 14, HOST 10.4.0.28\n[08:14:05] ROUTE CHANGE REQUEST: CONTAINER #308\n[08:14:06] CURRENT RECORD: PERM -> KIROV\n[08:14:06] TRANSACTION COMMITS IN 03:00\n\nA system log entry is available. Review the terminal reference and stop the pending write before it commits.\n");
            output.scrollTop = output.scrollHeight;
        }
        if (!gameState.hackerHelped) {
            const terminalBody = output && output.parentElement;
            day20IncidentStatus = document.createElement('div');
            day20IncidentStatus.className = 'day20-incident-status';
            day20IncidentStatus.setAttribute('role', 'status');
            day20IncidentStatus.setAttribute('aria-live', 'polite');
            if (terminalBody) terminalBody.insertBefore(day20IncidentStatus, output);
            updateDay20IncidentStatus();
            day20SecondsRemaining = 180;
            day20DeadlineInterval = setInterval(() => {
                if (day20IncidentFinished || day20SessionClosed) {
                    clearInterval(day20DeadlineInterval);
                    day20DeadlineInterval = null;
                    return;
                }
                day20SecondsRemaining = Math.max(0, day20SecondsRemaining - 1);
                updateDay20IncidentStatus();
                if (day20SecondsRemaining === 0) {
                    if (output) {
                        output.textContent += currentLang === 'ru'
                            ? "\n[ОШИБКА] ТРАНЗАКЦИЯ #308 ПОДТВЕРЖДЕНА УДАЛЁННЫМ СЕАНСОМ.\n"
                            : "\n[ERROR] TRANSACTION #308 COMMITTED BY REMOTE SESSION.\n";
                        output.scrollTop = output.scrollHeight;
                    }
                    finishDay20Incident(false);
                }
            }, 1000);
        }
        playGlitchSound();
    }

    function finishDay20Incident(success) {
        if (day20IncidentFinished) return;
        day20IncidentFinished = true;
        if (day20DeadlineInterval) {
            clearInterval(day20DeadlineInterval);
            day20DeadlineInterval = null;
        }
        const helpedHacker = gameState.hackerHelped;
        const output = document.getElementById('term-output');
        gameState.finaleOutcome = helpedHacker
            ? success ? "helped-success" : "helped-failed"
            : success ? "defense-success" : "defense-failed";
        gameState.finaleSuccess = success;
        localStorage.setItem('doors96_save', JSON.stringify(gameState));
        isShiftFullyCompleted = true;
        startMusicScene(success ? 'resolution' : 'critical');

        const endings = {
            "helped-success": {
                sender: "unknown_node@doors.net",
                subject: { ru: "Ты провёл #308", en: "You got #308 through" },
                text: {
                    ru: "Отгрузка контейнера #308 подтверждена, груз отправлен. Компания закрывает офис после скандала. Спасибо за помощь — перевёл тебе $10 000. Через неделю увидимся.",
                    en: "Container #308 is released and the shipment is through. The company is closing its offices after the scandal. Thanks for your help—I sent you $10,000. See you in a week."
                }
            },
            "helped-failed": {
                sender: "unknown_node@doors.net",
                subject: { ru: "Не вышло", en: "It didn't work" },
                text: {
                    ru: "Служба контроля не сняла блокировку: отгрузка сорвалась. Ты пока продолжаешь работать в Doors Logistics. Я ещё вернусь.",
                    en: "Compliance kept the shipment on hold. The job fell through, but you keep working at Doors Logistics. I'll be back."
                }
            },
            "defense-success": {
                sender: "supervisor@doors.net",
                subject: { ru: "Подмена маршрута остановлена", en: "Route change blocked" },
                text: {
                    ru: "Вы заметили расхождение и сохранили исходный маршрут контейнера #308. Журнал доступа передан службе безопасности. На сегодня смена окончена.",
                    en: "You caught the discrepancy and preserved Container #308's original route. The access log has been sent to Security. Your shift is over."
                }
            },
            "defense-failed": {
                sender: "supervisor@doors.net",
                subject: { ru: "Контейнер #308 перенаправлен", en: "Container #308 was rerouted" },
                text: {
                    ru: "Подмена маршрута не остановлена, и груз не был отправлен по утверждённому маршруту. Компания возлагает ответственность на вас и увольняет.",
                    en: "The route change was not stopped, and the shipment did not leave on its approved route. The company holds you responsible and dismisses you."
                }
            }
        };
        const ending = endings[gameState.finaleOutcome];
        const endingMail = {
            id: 2090,
            sender: ending.sender,
            subject: ending.subject,
            text: ending.text,
            isInstruction: true,
            isRead: false
        };
        if (gameState.finaleOutcome !== 'helped-success') {
            activeMails.push(endingMail);
            renderMailList();
            selectMail(endingMail);
        }
        if (output) {
            output.textContent += helpedHacker
                ? (success
                    ? (currentLang === 'ru' ? "\n[ОТГРУЗКА ПОДТВЕРЖДЕНА] Контейнер #308 покинул склад.\n" : "\n[SHIPMENT RELEASED] Container #308 has left the depot.\n")
                    : (currentLang === 'ru' ? "\n[ТРЕВОГА] Отгрузка #308 остановлена. Повторный запрос отклонён.\n" : "\n[ALERT] Shipment #308 remains on hold. The release request failed.\n"))
                : (success
                    ? (currentLang === 'ru' ? "\n[ЖУРНАЛ СОХРАНЁН] Подмена маршрута #308 отклонена.\n" : "\n[LOG SAVED] The route change for #308 was rejected.\n")
                    : (currentLang === 'ru' ? "\n[ТРЕВОГА] Маршрут #308 изменён. Служба безопасности уведомлена.\n" : "\n[ALERT] Route #308 changed. Security has been notified.\n"));
            output.scrollTop = output.scrollHeight;
        }
        playNotificationSound();
    }

    function startIncomingMailTimers() {
        const dayData = getCurrentDayData();
        if (!dayData) return;

        if ([3, 6, 14].includes(gameState.currentDay)) {
            startMusicScene('tension');
        } else if ([19, 20].includes(gameState.currentDay)) {
            startMusicScene('critical');
        } else {
            startMusicScene('office');
        }

        const holdForDay14Interview = gameState.currentDay === 14 && !gameState.hackerHelped;
        if (!holdForDay14Interview) scheduleDayMails(dayData);

        if (gameState.currentDay === 7) {
            if (gameState.hackerHelped) {
                isShiftFullyCompleted = true;
            } else {
                isShiftFullyCompleted = false;
                scheduleIncomingMail(() => {
                    triggerAnomalyGlitch();
                    const traceMail = {
                        id: 701,
                        sender: "unknown_node@doors.net",
                        subject: { ru: "Я оставил следы", en: "I Left Traces" },
                        text: {
                            ru: "Пока ты в отпуске, служба безопасности проверит компьютер. Я оставил там достаточно следов, чтобы обвинить тебя. У тебя есть время, чтобы самому найти и удалить их.",
                            en: "While you're on leave, security will inspect your PC. I left enough traces to frame you. You have time to find and remove them yourself."
                        },
                        storyChoices: [{
                            label: { ru: "Запустить локальную проверку", en: "Run a local audit" },
                            action: () => startEvidenceCleanup(false, 7)
                        }],
                        isRead: false
                    };
                    activeMails.push(traceMail);
                    renderMailList();
                    playNotificationSound();
                }, 2500);
            }
        }

        if (gameState.currentDay === 14 && !gameState.hackerHelped) {
            isShiftFullyCompleted = false;
            scheduleIncomingMail(() => {
                if (!gameState.day7EvidenceCleaned) {
                    const arrestMail = {
                        id: 1401,
                        sender: "security@doors.net",
                        subject: { ru: "Арест после проверки", en: "Arrest After Inspection" },
                        text: {
                            ru: "Проверка обнаружила следы взлома на вашем компьютере. Вас задерживают и отправляют под стражу.",
                            en: "The inspection found intrusion traces on your workstation. You are under arrest and being taken into custody."
                        },
                        isInstruction: true,
                        isRead: false
                    };
                    activeMails.push(arrestMail);
                    renderMailList();
                    selectMail(arrestMail);
                    triggerEnding(
                        "КОНЦОВКА: АРЕСТ",
                        "ENDING: ARRESTED",
                        "Во время отпуска не удалось удалить следы взлома. Проверка привела к аресту.",
                        "You failed to remove the intrusion traces during leave. The investigation ended in your arrest."
                    );
                    return;
                }

                const interviewMail = {
                    id: 1402,
                    sender: "supervisor@doors.net",
                    subject: { ru: "Беседа со службой безопасности", en: "Security Interview" },
                    text: {
                        ru: "Мы нашли следы попыток доступа к вашей системе. Расскажите, что произошло. Если ваше объяснение подтвердится, вы вернётесь к работе.",
                        en: "We found traces of attempted access to your system. Explain what happened. If your account checks out, you can return to work."
                    },
                    storyChoices: [{
                        label: { ru: "Объяснить, что я удалил следы взлома", en: "Explain that I removed the intrusion traces" },
                        action: () => {
                            gameState.day14Cleared = true;
                            localStorage.setItem('doors96_save', JSON.stringify(gameState));
                            scheduleIncomingMail(() => {
                                const returnMail = {
                                    id: 1403,
                                    sender: "supervisor@doors.net",
                                    subject: { ru: "Можно возвращаться к работе", en: "Cleared to Return to Work" },
                                    text: {
                                        ru: "Проверка не нашла подтверждений вашей причастности. Возвращайтесь к работе; сегодня обработайте поступившие заявки.",
                                        en: "The investigation found no proof of your involvement. Return to work and process today's requests."
                                    },
                                    isInstruction: true,
                                    isRead: false
                                };
                                activeMails.push(returnMail);
                                renderMailList();
                                selectMail(returnMail);
                                scheduleDayMails(dayData);
                                playNotificationSound();
                            }, 500);
                        }
                    }],
                    isRead: false
                };
                activeMails.push(interviewMail);
                renderMailList();
                selectMail(interviewMail);
                playNotificationSound();
            }, 2000);
        }

        if (gameState.currentDay === 16) {
            scheduleIncomingMail(() => {
                if (!gameState.day16GlitchShown) {
                    gameState.day16GlitchShown = true;
                    localStorage.setItem('doors96_save', JSON.stringify(gameState));
                    triggerAnomalyGlitch();
                }
                const attemptMail = {
                    id: 1601,
                    sender: "unknown_node@doors.net",
                    subject: { ru: "Попытка доступа заблокирована", en: "Access Attempt Blocked" },
                    text: {
                        ru: "Последние два дня я снова пытался проникнуть в систему. Пока без новых заданий. Теперь они проверяют каждую цифру — будь внимателен.",
                        en: "I've been trying to get back into your system for the last two days. No new tasks yet. They're checking every digit now—stay sharp."
                    },
                    isInstruction: true,
                    isRead: false
                };
                activeMails.push(attemptMail);
                renderMailList();
                playNotificationSound();
            }, 1800);
        }

        if (gameState.currentDay === 19) {
            scheduleIncomingMail(showBlueScreen, 1800);
        }

        if (gameState.currentDay === 20) {
            isShiftFullyCompleted = false;
            scheduleIncomingMail(startDay20Incident, 2000);
        }

        // СЮЖЕТНЫЕ СОБЫТИЯ 4-ГО ДНЯ
        if (gameState.currentDay === 4) {
            scheduleIncomingMail(() => {
                let storyMail4;

                if (!gameState.code308Entered) {
                    storyMail4 = {
                        id: 490,
                        sender: "supervlsor@doors.net",
                        subject: { ru: "Мы предупреждали...", en: "We warned you..." },
                        text: {
                            ru: "Думал, твой супервайзер защитит тебя? Мы уже внутри вашей базы.\n\nСледи за каждой накладной, оператор. Один неверный клик — и твоя карьера в Doors Logistics закончится.",
                            en: "Thought your supervisor could protect you? We are already inside your database.\n\nWatch every waybill, operator. One wrong click and your career at Doors Logistics is over."
                        },
                        isInstruction: true,
                        isRead: false
                    };
                    triggerAnomalyGlitch();
                } else {
                    storyMail4 = {
                        id: 491,
                        sender: "unknown_node@doors.net",
                        subject: { ru: "Спасибо за #308, напарник", en: "Thanks for #308, partner" },
                        text: {
                            ru: "Контейнер #308 успешно покинул периметр. И спасибо, что прикрыл нас перед начальством.\n\nТеперь мы в одной лодке. Скоро пришлём тебе новую задачу — и лучше тебе не вздумать нас сдать.",
                            en: "Container #308 successfully cleared the perimeter. And thanks for covering for us with your boss.\n\nWe're in the same boat now. We'll send a new task soon — and don't even think about snitching."
                        },
                        storyChoices: [
                            {
                                label: { ru: "Признаться супервайзеру во всём", en: "Confess everything to Supervisor" },
                                action: () => {
                                    gameState.day4Confessed = true;
                                    gameState.day4PcHacked = true;
                                    gameState.code308Entered = true;
                                    gameState.hackerHelped = false;
                                    localStorage.setItem('doors96_save', JSON.stringify(gameState));
                                    setTimeout(() => {
                                        const fakeHackMail = {
                                            id: 492,
                                            sender: "supervlsor@doors.net",
                                            subject: { ru: "Доступ к компьютеру получен", en: "Workstation Accessed" },
                                            text: {
                                                ru: "Спасибо, что сообщил начальству. Пока ты отвлёкся, я подключился к твоему компьютеру и сам ввёл команду обхода:\n\nOVERRIDE -ID 308 -PASS 9621\n\nТеперь служба безопасности проверит этот компьютер.",
                                                en: "Thanks for telling your supervisor. While you were distracted, I connected to your workstation and entered the bypass command myself:\n\nOVERRIDE -ID 308 -PASS 9621\n\nSecurity will inspect this computer now."
                                            },
                                            isInstruction: true,
                                            isRead: false
                                        };
                                        const termOutput = document.getElementById('term-output');
                                        if (termOutput) {
                                            termOutput.textContent += `C:\\SYSTEM> OVERRIDE -ID 308 -PASS 9621\n[REMOTE COMMAND EXECUTED]\n`;
                                            termOutput.scrollTop = termOutput.scrollHeight;
                                        }
                                        activeMails.push(fakeHackMail);
                                        renderMailList();
                                        selectMail(fakeHackMail);
                                        playNotificationSound();
                                    }, 1500);
                                }
                            },
                            {
                                label: { ru: "Промолчать и продолжить работу", en: "Stay silent and keep working" },
                                action: () => {
                                    gameState.day4Confessed = false;
                                    gameState.hackerHelped = gameState.code308Entered;
                                    localStorage.setItem('doors96_save', JSON.stringify(gameState));
                                }
                            }
                        ],
                        isRead: false
                    };
                    playNotificationSound();
                }

                activeMails.push(storyMail4);
                renderMailList();
                const badge = document.getElementById('mail-badge');
                if (badge) { badge.style.display = 'block'; badge.textContent = '!'; }
            }, 15000);
        }

        if (gameState.currentDay === 5) {
            scheduleIncomingMail(() => {
                if (!gameState.code308Entered || gameState.day4Confessed) {
                    gameState.day5PcTransferred = true;
                    localStorage.setItem('doors96_save', JSON.stringify(gameState));
                    const transferMail = {
                        id: 501,
                        sender: "supervisor@doors.net",
                        subject: {
                            ru: gameState.day3ReportedSpoofedEmail && !gameState.code308Entered
                                ? "Рабочее место заменено"
                                : "Проверка завершена: новое рабочее место",
                            en: gameState.day3ReportedSpoofedEmail && !gameState.code308Entered
                                ? "Workstation Replaced"
                                : "Inspection Complete: New Workstation"
                        },
                        text: {
                            ru: gameState.code308Entered
                                ? "Служба безопасности проверила компьютер и обнаружила команду обхода, введённую во время взлома. Чтобы защитить систему, вас пересадили за другой компьютер.\n\nНа этом ваши обязанности закончены. Рабочий день завершён."
                                : gameState.day3ReportedSpoofedEmail
                                    ? "Служба безопасности проверила компьютер после вашего сообщения о поддельном письме. Вас пересадили за другой компьютер. На этом рабочий день окончен — никто не пришёл помогать."
                                    : "Служба безопасности проверила компьютер и временно пересадила вас за другой. На сегодня работа закончена.",
                            en: gameState.code308Entered
                                ? "Security inspected the workstation and found the bypass command entered during the hack. To protect the system, you have been moved to another computer.\n\nYour duties are complete. The workday is over."
                                : gameState.day3ReportedSpoofedEmail
                                    ? "Security inspected the workstation after your report about the spoofed email. You have been moved to another computer. The workday is over; nobody came to help."
                                    : "Security inspected the workstation and temporarily moved you to another computer. Your work is done for today."
                        },
                        isInstruction: true,
                        isRead: false
                    };
                    activeMails.push(transferMail);
                    isShiftFullyCompleted = true;
                    renderMailList();
                    selectMail(transferMail);
                    playNotificationSound();
                } else {
                    const hackerMessage = {
                        id: 502,
                        sender: "supervlsor@doors.net",
                        subject: { ru: "Скоро проверят твой компьютер", en: "Your PC Will Be Inspected" },
                        text: {
                            ru: "Служба безопасности уже направляется к твоему компьютеру. Не двигайся — я открою соединение и удалю следы. Слушай мои подсказки в терминале.",
                            en: "Security is already on its way to your computer. Stay still—I'm opening a connection and erasing the traces. Follow my prompts in the Terminal."
                        },
                        isRead: false
                    };
                    activeMails.push(hackerMessage);
                    renderMailList();
                    playNotificationSound();
                    scheduleIncomingMail(() => startEvidenceCleanup(true, 5), 1200);
                }

                const badge = document.getElementById('mail-badge');
                if (badge) {
                    badge.style.display = 'block';
                    badge.textContent = '!';
                }
            }, 1500);
        }
    }

    function renderMailList() {
        const mailList = document.getElementById('mail-list');
        if (!mailList) return;
        mailList.innerHTML = "";

        activeMails.forEach(mail => {
            const item = document.createElement('div');
            item.style.padding = "6px";
            item.style.borderBottom = "1px solid #c0c0c0";
            item.style.cursor = "pointer";
            item.style.fontSize = "12px";

            if (!mail.isRead) {
                item.style.fontWeight = "bold";
            } else {
                item.style.fontWeight = "normal";
            }

            const subjectText = typeof mail.subject === 'object' ? mail.subject[currentLang] : mail.subject;

            let statusTag = "";
            if (!mail.isInstruction && mail.processed) {
                statusTag = `<span style="color:green; font-size:10px;"> [${currentLang === 'ru' ? 'ОБРАБОТАНО' : 'PROCESSED'}]</span>`;
            }

            item.innerHTML = `<b>${mail.sender}</b>${statusTag}<br><span style="color:#555">${subjectText}</span>`;

            item.addEventListener('click', () => {
                mail.isRead = true;
                selectMail(mail);
                renderMailList();
            });
            mailList.appendChild(item);
        });
    }

    function triggerAnomalyGlitch() {
        playGlitchSound();
        const crtScreen = document.querySelector('.desktop');
        if (crtScreen) {
            crtScreen.classList.add('glitch-flash');
            setTimeout(() => {
                crtScreen.classList.remove('glitch-flash');
            }, 300);
        }
    }

    function sendSpoofedAddressReport(mail) {
        if (!mail.senderClueDiscovered || gameState.code308Entered || mail.reportSubmitted || isShiftFullyCompleted) return;

        mail.reportSubmitted = true;
        gameState.day3ReportedSpoofedEmail = true;
        localStorage.setItem('doors96_save', JSON.stringify(gameState));
        playUiSound('click');
        renderMailList();
        selectMail(mail);

        deliverSpoofedReportReply(mail);
    }

    function deliverSpoofedReportReply(mail) {
        if (!mail.reportSubmitted || mail.reportReplySent || completedOrdersCount < 7) return;

        mail.reportReplySent = true;
        setTimeout(() => {
            const replyMail = {
                id: 94,
                sender: "supervisor@doors.net",
                subject: {
                    ru: "Спасибо за сообщение о поддельном письме",
                    en: "Thank you for reporting the spoofed email"
                },
                text: {
                    ru: "Спасибо за бдительность, оператор. Вы правильно заметили поддельный адрес supervlsor@doors.net и не выполнили опасную команду.\n\nНа этом ваша смена окончена. Можете выключить компьютер.",
                    en: "Thank you for your vigilance, operator. You correctly spotted the spoofed address supervlsor@doors.net and did not execute the dangerous command.\n\nYour shift is over. You can shut down the computer."
                },
                isInstruction: true,
                isRead: false
            };
            activeMails.push(replyMail);
            isShiftFullyCompleted = true;
            renderMailList();
            selectMail(replyMail);
            playNotificationSound();

            const badge = document.getElementById('mail-badge');
            if (badge) {
                badge.style.display = 'block';
                badge.textContent = '!';
            }
        }, 1500);
    }

    function selectMail(mail) {
        const changedMail = selectedMail !== mail;
        selectedMail = mail;
        const mailContent = document.getElementById('mail-content');
        const mailActions = document.getElementById('mail-actions');
        const actionControls = document.getElementById('action-controls');
        const actionResult = document.getElementById('action-result');
        const actionResultText = document.getElementById('action-result-text');
        const rejectReasonMenu = document.getElementById('reject-reason-menu');
        const selectMissing = document.getElementById('select-missing-field');

        if (!mailContent) return;
        if (changedMail && rejectReasonMenu) rejectReasonMenu.hidden = true;
        if (changedMail && selectMissing) selectMissing.value = "";
        document.querySelectorAll('[data-day-four-only]').forEach(option => {
            option.hidden = gameState.currentDay < 4;
        });

        const subjectText = typeof mail.subject === 'object' ? mail.subject[currentLang] : mail.subject;
        let bodyText = typeof mail.text === 'object' ? mail.text[currentLang] : mail.text;
        if (currentLang === 'en' && mail.cargoData && mail.cargoData.route) {
            const route = getEnglishUSRoute(mail.cargoData.route);
            bodyText = bodyText.replace(/^Route:.*$/mi, `Route: ${route}`);
        }
        const senderMarkup = mail.isFakeSupervisorMail
            ? `superv<span class="spoofed-sender-letter" role="button" tabindex="0" aria-label="${currentLang === 'ru' ? 'Проверить адрес отправителя' : 'Inspect sender address'}">l</span>sor@doors.net`
            : mail.sender;

        mailContent.innerHTML = `
            <b>${currentLang === 'ru' ? 'От:' : 'From:'}</b> ${senderMarkup}<br>
            <b>${currentLang === 'ru' ? 'Тема:' : 'Subject:'}</b> ${subjectText}<br>
            <hr style="margin: 6px 0;">
            <p style="white-space: pre-wrap;">${bodyText}</p>
            <div id="story-buttons-container" style="margin-top: 12px; display: flex; gap: 10px; flex-wrap: wrap;"></div>
        `;

        const spoofedLetter = mailContent.querySelector('.spoofed-sender-letter');
        if (spoofedLetter) {
            const revealReport = () => {
                if (mail.senderClueDiscovered) return;
                mail.senderClueDiscovered = true;
                playUiSound('click');
                selectMail(mail);
            };
            spoofedLetter.addEventListener('click', revealReport);
            spoofedLetter.addEventListener('keydown', (event) => {
                if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    revealReport();
                }
            });
        }

        const storyContainer = document.getElementById('story-buttons-container');
        if (mail.storyChoices && !mail.processed && storyContainer) {
            mail.storyChoices.forEach(choice => {
                const btn = document.createElement('button');
                btn.textContent = choice.label[currentLang];
                btn.style.padding = "4px 10px";
                btn.style.fontFamily = "'VT323', monospace";
                btn.style.fontSize = "16px";
                btn.style.cursor = "pointer";
                btn.addEventListener('click', () => {
                    mail.processed = true;
                    playUiSound('click');
                    choice.action();
                    renderMailList();
                    selectMail(mail);
                });
                storyContainer.appendChild(btn);
            });
        }

        if (mail.isFakeSupervisorMail && mail.senderClueDiscovered && !gameState.code308Entered && storyContainer) {
            const reportButton = document.createElement('button');
            reportButton.textContent = mail.reportSubmitted
                ? (completedOrdersCount < 7
                    ? (currentLang === 'ru' ? 'Отчёт отправлен; завершите заявки' : 'Report sent; finish requests')
                    : (currentLang === 'ru' ? 'Отчёт отправлен; ожидайте ответа' : 'Report sent; awaiting reply'))
                : (currentLang === 'ru'
                    ? 'Сообщить настоящему супервайзеру'
                    : 'Report to the real Supervisor');
            reportButton.disabled = mail.reportSubmitted || isShiftFullyCompleted;
            reportButton.style.padding = "4px 10px";
            reportButton.style.fontFamily = "'VT323', monospace";
            reportButton.style.fontSize = "16px";
            reportButton.style.cursor = reportButton.disabled ? "default" : "pointer";
            reportButton.addEventListener('click', () => sendSpoofedAddressReport(mail));
            storyContainer.appendChild(reportButton);
        }

        if (mail.cleanupGame && storyContainer) {
            const status = document.createElement('pre');
            status.id = 'day5-cleanup-status';
            status.style.whiteSpace = 'pre-wrap';
            status.style.marginTop = '10px';
            storyContainer.appendChild(status);
            updateEvidenceCleanupStatus();
        }

        updateCargoDataCard(mail);

        if (mailActions) {
            if (mail.isInstruction || mail.storyChoices) {
                mailActions.style.display = "none";
            } else {
                mailActions.style.display = "flex";

                if (mail.processed) {
                    actionControls.style.display = "none";
                    actionResult.style.display = "block";
                    actionResultText.textContent = mail.userAnswer || (currentLang === 'ru' ? "Обработано." : "Processed.");
                } else {
                    actionControls.style.display = "";
                    actionResult.style.display = "none";
                }
            }
            if (mail.processed && rejectReasonMenu) rejectReasonMenu.hidden = true;
        }
    }

    function updateCargoDataCard(mail) {
        const cargoCard = document.getElementById('cargo-card-content');
        if (!cargoCard) return;

        if (mail.isInstruction || mail.storyChoices) {
            cargoCard.innerHTML = `<i>${currentLang === 'ru' ? 'Служебное сообщение. Нет накладной.' : 'System message. No waybill.'}</i>`;
            return;
        }

        const data = mail.cargoData || {};
        const nameVal = typeof data.name === 'object' ? data.name[currentLang] : data.name;
        const cargoVal = typeof data.cargo === 'object' ? data.cargo[currentLang] : data.cargo;
        const routeVal = data.route && typeof data.route === 'object'
            ? data.route[currentLang]
            : currentLang === 'en' ? getEnglishUSRoute(data.route) : data.route;

        const formatField = (val) => {
            if (!val || String(val).includes('MISSING') || String(val).includes('НЕ УКАЗАНО') || val === '---') {
                return `<span style="color: red; font-weight: bold;">${val || '[НЕ УКАЗАНО]'}</span>`;
            }
            return `<span>${val}</span>`;
        };

        const securityChecks = data.permitCode || data.sealNumber
            ? `<br><b>${currentLang === 'ru' ? 'Код допуска:' : 'Permit code:'}</b> ${formatField(data.permitCode)}<br>
            <b>${currentLang === 'ru' ? 'Номер пломбы:' : 'Seal number:'}</b> ${formatField(data.sealNumber)}`
            : "";

        cargoCard.innerHTML = `
            <b>${currentLang === 'ru' ? 'Заказчик:' : 'Customer:'}</b> ${formatField(nameVal)}<br>
            <b>${currentLang === 'ru' ? 'Груз:' : 'Cargo:'}</b> ${formatField(cargoVal)}<br>
            <b>${currentLang === 'ru' ? 'Вес (CargoData):' : 'Weight (CargoData):'}</b> ${formatField(data.weight)}<br>
            <b>${currentLang === 'ru' ? 'Маршрут:' : 'Route:'}</b> ${formatField(routeVal)}<br>
            ${securityChecks}
            <br>
            <hr style="margin:6px 0;">
            <b>${currentLang === 'ru' ? 'Статус:' : 'Status:'}</b> ${mail.processed ? '<span style="color:green;">' + (currentLang === 'ru' ? 'ОБРАБОТАНО' : 'PROCESSED') + '</span>' : '<span style="color:orange;">' + (currentLang === 'ru' ? 'ОЖИДАЕТ РЕШЕНИЯ' : 'PENDING') + '</span>'}
        `;
    }

    function triggerEnding(titleRu, titleEn, textRu, textEn) {
        startMusicScene('ending');
        let endingScreen = document.getElementById('ending-screen');
        if (!endingScreen) {
            endingScreen = document.createElement('div');
            endingScreen.id = 'ending-screen';
            endingScreen.className = 'ending-screen';
            document.querySelector('.screen-container').appendChild(endingScreen);
        }

        const title = currentLang === 'ru' ? titleRu : titleEn;
        const text = currentLang === 'ru' ? textRu : textEn;
        const btnText = currentLang === 'ru' ? 'Начать заново' : 'Restart Game';

        endingScreen.innerHTML = `
            <div class="ending-box">
                <div class="ending-title">${title}</div>
                <div class="ending-desc">${text}</div>
                <button class="ending-btn" onclick="window.resetGameProgress()">${btnText}</button>
            </div>
        `;
        endingScreen.classList.add('active');
    }

    function sendDay3FakeCompletionMail() {
        if (gameState.currentDay !== 3 || !gameState.code308Entered ||
            completedOrdersCount < 7 || day3CompletionMailScheduled) return;

        day3CompletionMailScheduled = true;
        setTimeout(() => {
            const finalMail = {
                id: 99,
                sender: "supervlsor@doors.net",
                subject: { ru: "Смена завершена без происшествий", en: "Shift completed without incident" },
                text: {
                    ru: "Отличная работа. Все заявки обработаны, и сегодня всё прошло гладко.\n\nНа этом смена окончена. Можете выключать компьютер и быть свободны.",
                    en: "Good work. All requests have been processed, and everything went smoothly today.\n\nYour shift is over. You can shut down the computer and are free to go."
                },
                isInstruction: true,
                isRead: false
            };
            activeMails.push(finalMail);
            isShiftFullyCompleted = true;
            renderMailList();
            selectMail(finalMail);
            playNotificationSound();

            const badge = document.getElementById('mail-badge');
            if (badge) {
                badge.style.display = 'block';
                badge.textContent = '!';
            }
        }, 1500);
    }

    function checkShiftCompletion() {
        completedOrdersCount++;
        const dayData = getCurrentDayData();
        if (!dayData) return;

        const requiredOrders = (gameState.currentDay === 3) ? 7 : dayData.totalOrders;

        if (gameState.currentDay === 3 && !gameState.code308Entered) {
            if (completedOrdersCount >= requiredOrders) {
                if (selectedMail && selectedMail.isFakeSupervisorMail) selectMail(selectedMail);
                const reportedMail = activeMails.find(mail => mail.isFakeSupervisorMail && mail.reportSubmitted);
                if (reportedMail) deliverSpoofedReportReply(reportedMail);
            }
            return;
        }

        if (gameState.currentDay === 6) {
            handleDay6Progress();
            return;
        }

        if (gameState.currentDay === 20) {
            updateDay20IncidentStatus();
            if (completedOrdersCount >= requiredOrders) {
                if (gameState.hackerHelped) finishDay20Incident(true);
                else completeDay20DefenseIfReady();
            }
            return;
        }

        if (completedOrdersCount < requiredOrders) return;

        if (gameState.currentDay === 3) {
            sendDay3FakeCompletionMail();
            return;
        }

        isShiftFullyCompleted = true;

        setTimeout(() => {
            const finalMail = {
                id: 99,
                sender: "supervisor@doors.net",
                subject: { ru: `Смена ${gameState.currentDay} завершена!`, en: `Shift ${gameState.currentDay} Completed!` },
                text: {
                    ru: `Отличная работа! Ты успешно обработал все ${dayData.totalOrders} заказов на сегодня.\n\nНа сегодня твоя норма выполнена. Теперь ты можешь выключить компьютер через Пуск -> 'Завершение работы...'.\n\nДо завтра!`,
                    en: `Great job! You have successfully processed all ${dayData.totalOrders} orders for today.\n\nYour shift work is done. You can now turn off the computer via Start -> 'Shut Down...'.\n\nSee you tomorrow!`
                },
                isInstruction: true,
                isRead: false
            };
            activeMails.push(finalMail);
            renderMailList();
            playNotificationSound();

            const badge = document.getElementById('mail-badge');
            if (badge) {
                badge.style.display = 'block';
                badge.textContent = '!';
            }
        }, 1500);
    }

    function addOperatorError(reason) {
        operatorErrors++;
        const errorsElem = document.getElementById('cargo-errors-count');
        if (errorsElem) errorsElem.textContent = `${operatorErrors} / 3`;
        playUiSound('error');

        if (operatorErrors >= 3) {
            alert(currentLang === 'ru'
                ? `[КРИТИЧЕСКАЯ ОШИБКА]\nВы допустили 3 ошибки в смене!\nСистема блокируется.`
                : `[CRITICAL ERROR]\nYou made 3 errors in your shift!\nSystem locked.`);
            if (gameState.currentDay === 20) {
                finishDay20Incident(false);
            } else {
                location.reload();
            }
        } else {
            alert(currentLang === 'ru'
                ? `[ОШИБКА ОПЕРАТОРА]\n${reason}\nПредупреждений: ${operatorErrors}/3.`
                : `[OPERATOR ERROR]\n${reason}\nWarnings: ${operatorErrors}/3.`);
        }
    }

    const btnApprove = document.getElementById('btn-approve-order');
    const btnReject = document.getElementById('btn-reject-order');
    const confirmReject = document.getElementById('confirm-reject-order');
    const cancelReject = document.getElementById('cancel-reject-order');
    const rejectReasonMenu = document.getElementById('reject-reason-menu');
    const selectMissing = document.getElementById('select-missing-field');

    if (btnApprove) {
        btnApprove.addEventListener('click', () => {
            if (!selectedMail || selectedMail.processed) return;

            if (selectedMail.isAnomaly && gameState.currentDay === 2) {
                triggerAnomalyGlitch();
                selectedMail.processed = true;
                selectedMail.userAnswer = currentLang === 'ru' ? "ПРИНЯТО (СИСТЕМНЫЙ СБОЙ)" : "ACCEPTED (SYSTEM GLITCH)";
                selectMail(selectedMail);
                renderMailList();
                checkShiftCompletion();
                return;
            }

            if (selectedMail.isValid) {
                const orderId = "ORD-" + Math.floor(10000 + Math.random() * 90000);
                selectedMail.processed = true;
                selectedMail.userAnswer = currentLang === 'ru'
                    ? `ОДОБРЕНО (${orderId})`
                    : `APPROVED (${orderId})`;
                selectMail(selectedMail);
                renderMailList();
                playUiSound('success');
                alert(currentLang === 'ru' ? `[УСПЕХ] Присвоен номер: ${orderId}` : `[SUCCESS] Order ID: ${orderId}`);
                checkShiftCompletion();
            } else {
                addOperatorError(currentLang === 'ru' ? "Вы одобрили заявку с неполными или несоответствующими данными!" : "Approved request with missing or mismatched data!");
            }
        });
    }

    if (btnReject) {
        btnReject.addEventListener('click', () => {
            if (!selectedMail || selectedMail.processed) return;
            if (rejectReasonMenu) rejectReasonMenu.hidden = false;
            if (selectMissing) {
                selectMissing.value = "";
                selectMissing.focus();
            }
            playUiSound('click');
        });
    }

    if (cancelReject) {
        cancelReject.addEventListener('click', () => {
            if (rejectReasonMenu) rejectReasonMenu.hidden = true;
            if (selectMissing) selectMissing.value = "";
            playUiSound('click');
        });
    }

    if (confirmReject) {
        confirmReject.addEventListener('click', () => {
            if (!selectedMail || selectedMail.processed) return;

            const selectedField = selectMissing ? selectMissing.value : "";
            if (!selectedField) {
                alert(currentLang === 'ru' ? "Выберите причину отказа." : "Choose a reason for rejection.");
                return;
            }

            if (selectedMail.isAnomaly && gameState.currentDay === 2) {
                triggerAnomalyGlitch();
                selectedMail.processed = true;
                selectedMail.userAnswer = currentLang === 'ru' ? "ОТКЛОНЕНО (ОШИБКА АРХИВА)" : "REJECTED (ARCHIVE ERROR)";
                selectMail(selectedMail);
                renderMailList();
                checkShiftCompletion();
                return;
            }

            if (!selectedMail.isValid && selectedMail.missingField === selectedField) {
                selectedMail.processed = true;
                const fieldNames = {
                    ru: { weight: "ВЕС", route: "МАРШРУТ", name: "ИМЯ", cargo: "ГРУЗ", permit: "КОД ДОПУСКА", seal: "НОМЕР ПЛОМБЫ" },
                    en: { weight: "WEIGHT", route: "ROUTE", name: "NAME", cargo: "CARGO", permit: "PERMIT CODE", seal: "SEAL NUMBER" }
                };
                selectedMail.userAnswer = currentLang === 'ru'
                    ? `ОТКЛОНЕНО (Проблема: ${fieldNames.ru[selectedField]})`
                    : `REJECTED (Issue: ${fieldNames.en[selectedField]})`;
                selectMail(selectedMail);
                renderMailList();
                playUiSound('success');
                alert(currentLang === 'ru' ? `[ОТКЛОНЕНО] Заявка верно отклонена.` : `[REJECTED] Request correctly rejected.`);
                checkShiftCompletion();
            } else {
                addOperatorError(currentLang === 'ru' ? "Неверная причина отклонения!" : "Incorrect rejection reason!");
            }
        });
    }

    initShiftMails();
    renderMailList();

    // ==========================================
    // 9. КОМАНДЫ ТЕРМИНАЛА (MS-DOS) И РУЧНОЙ ОБХОД (OVERRIDE)
    // ==========================================
    const termInput = document.getElementById('term-input');
    const termOutput = document.getElementById('term-output');

    if (termInput && termOutput) {
        termInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                const cmd = termInput.value.trim().toLowerCase();
                termOutput.textContent += `C:\\SYSTEM> ${termInput.value}\n`;
                termInput.value = "";

                if (activeEvidenceCleanup) {
                    handleEvidenceCleanupCommand(cmd);
                    return;
                }

                if (gameState.currentDay === 6 && gameState.hackerHelped &&
                    cmd === 'copy c:\\cargodata\\308.manifest c:\\archive\\day06.manifest') {
                    gameState.day6TaskComplete = true;
                    localStorage.setItem('doors96_save', JSON.stringify(gameState));
                    termOutput.textContent += currentLang === 'ru'
                        ? "[АРХИВ СОЗДАН]\n"
                        : "[ARCHIVE CREATED]\n";
                    handleDay6Progress();
                    termOutput.scrollTop = termOutput.scrollHeight;
                    return;
                }

                if (gameState.currentDay === 20 && day20IncidentStarted &&
                    !gameState.hackerHelped && !day20IncidentFinished) {
                    if (cmd === 'help') {
                        termOutput.textContent += currentLang === 'ru'
                            ? "Системные утилиты:\n  NETSTAT  - состояние сетевых соединений\n  COPY     - копирование файлов\n  DIR      - список файлов\n  SESSIONS - управление сеансами Doors OS\n\nФормат утилиты: <имя> /?\n"
                            : "System utilities:\n  NETSTAT  - network connection status\n  COPY     - copy files\n  DIR      - list files\n  SESSIONS - manage Doors OS sessions\n\nUtility syntax: <name> /?\n";
                        updateDay20IncidentStatus();
                        termOutput.scrollTop = termOutput.scrollHeight;
                        return;
                    }

                    if (cmd === 'netstat /?') {
                        termOutput.textContent += currentLang === 'ru'
                            ? "NETSTAT [/A] [узел]\nПоказывает активные сетевые соединения.\n\n"
                            : "NETSTAT [/A] [host]\nDisplays active network connections.\n\n";
                        termOutput.scrollTop = termOutput.scrollHeight;
                        return;
                    }

                    if (cmd === 'copy /?') {
                        termOutput.textContent += currentLang === 'ru'
                            ? "COPY <источник> <назначение>\nDIR показывает файлы текущего каталога.\nA:\\ - корень дискеты; имя файла назначения можно опустить.\n\n"
                            : "COPY <source> <destination>\nDIR lists files in the current directory.\nA:\\ is the floppy root; the destination filename is optional.\n\n";
                        termOutput.scrollTop = termOutput.scrollHeight;
                        return;
                    }

                    if (cmd === 'sessions' || cmd === 'sessions /?') {
                        termOutput.textContent += cmd === 'sessions'
                            ? (currentLang === 'ru'
                                ? "Синтаксис не указан. Для справки используйте SESSIONS /?.\n\n"
                                : "Syntax not specified. Use SESSIONS /? for help.\n\n")
                            : (currentLang === 'ru'
                                ? "SESSIONS /DROP <номер>\nЗавершает удалённый сеанс Doors OS.\n\n"
                                : "SESSIONS /DROP <number>\nTerminates a remote Doors OS session.\n\n");
                        termOutput.scrollTop = termOutput.scrollHeight;
                        return;
                    }

                    if (cmd === 'netstat' || cmd === 'netstat -an') {
                        day20SessionInspected = true;
                        termOutput.textContent += currentLang === 'ru'
                            ? "Активные соединения:\n  TCP  10.4.0.12:1048  10.4.0.28:7003  ESTABLISHED\n  Doors OS session: 14  [CARGODATA / WRITE PENDING]\n\nПРЕДУПРЕЖДЕНИЕ: SYS_LOG.TXT будет перезаписан при закрытии сеанса.\nСохраните копию журнала перед завершением удалённого сеанса.\n\n"
                            : "Active connections:\n  TCP  10.4.0.12:1048  10.4.0.28:7003  ESTABLISHED\n  Doors OS session: 14  [CARGODATA / WRITE PENDING]\n\nWARNING: SYS_LOG.TXT will be rotated when the session closes.\nPreserve a copy before terminating the remote session.\n\n";
                        updateDay20IncidentStatus();
                        termOutput.scrollTop = termOutput.scrollHeight;
                        return;
                    }

                    const copyCommand = cmd.match(/^copy\s+(.+)\s+(.+)$/);
                    if (copyCommand) {
                        const source = copyCommand[1].trim();
                        const destination = copyCommand[2].trim();
                        const correctLog = source === 'sys_log.txt' || source === 'c:\\system\\sys_log.txt';
                        const floppyDestination = destination === 'a:\\' || /^a:\\[a-z0-9_.-]+$/.test(destination);
                        if (!correctLog || !floppyDestination) {
                            termOutput.textContent += currentLang === 'ru'
                                ? "Файл не найден или носитель недоступен.\n\n"
                                : "File not found or destination drive unavailable.\n\n";
                            termOutput.scrollTop = termOutput.scrollHeight;
                            return;
                        }
                        if (!day20SessionInspected) {
                            termOutput.textContent += currentLang === 'ru'
                                ? "Сначала проверьте источник подключения командой NETSTAT.\n\n"
                                : "Identify the connection source with NETSTAT first.\n\n";
                        } else {
                            day20EvidenceSaved = true;
                            termOutput.textContent += currentLang === 'ru'
                                ? "1 файл скопирован.\nЖурнал сохранён на дискете A:.\n\n"
                                : "1 file copied.\nLog saved to floppy disk A:.\n\n";
                        }
                        updateDay20IncidentStatus();
                        termOutput.scrollTop = termOutput.scrollHeight;
                        completeDay20DefenseIfReady();
                        return;
                    }

                    const dropSessionCommand = cmd.match(/^sessions\s+\/drop\s+(\d+)$/);
                    if (cmd.indexOf('sessions /drop') === 0) {
                        if (!dropSessionCommand || dropSessionCommand[1] !== '14') {
                            termOutput.textContent += currentLang === 'ru'
                                ? "Сеанс не найден. Проверьте список соединений.\n\n"
                                : "Session not found. Check the connection list.\n\n";
                        } else if (!day20SessionInspected) {
                            termOutput.textContent += currentLang === 'ru'
                                ? "Нельзя завершить непроверенный сеанс. Сначала изучите соединения.\n\n"
                                : "Cannot terminate an unverified session. Inspect the connections first.\n\n";
                        } else if (!day20EvidenceSaved) {
                            termOutput.textContent += currentLang === 'ru'
                                ? "Журнал не найден в архиве инцидента. Сначала сохраните SYS_LOG.TXT.\n\n"
                                : "Incident log is not archived. Save SYS_LOG.TXT first.\n\n";
                        } else {
                            day20SessionClosed = true;
                            if (day20DeadlineInterval) {
                                clearInterval(day20DeadlineInterval);
                                day20DeadlineInterval = null;
                            }
                            termOutput.textContent += currentLang === 'ru'
                                ? "Сеанс 14 завершён.\nУдалённая запись в CargoData заблокирована.\nСобытие зарегистрировано для службы безопасности.\n\n"
                                : "Session 14 terminated.\nRemote write access to CargoData revoked.\nIncident logged for Security.\n\n";
                        }
                        updateDay20IncidentStatus();
                        termOutput.scrollTop = termOutput.scrollHeight;
                        completeDay20DefenseIfReady();
                        return;
                    }
                }

                if (cmd === 'override -id 308 -pass 9621' && gameState.currentDay === 3) {
                    gameState.code308Entered = true;
                    gameState.hackerHelped = true;
                    localStorage.setItem('doors96_save', JSON.stringify(gameState));

                    termOutput.textContent += `[SYSTEM OVERRIDE INITIATED...]\n`;
                    termOutput.textContent += `AUTHENTICATING SECURITY KEY... OK\n`;
                    termOutput.textContent += `WARNING: UNKNOWN PROTOCOL EXECUTED.\n`;
                    termOutput.textContent += `CARGO #308 BYPASSED SYSTEM FILTERS.\n\n`;

                    sendDay3FakeCompletionMail();
                    if (selectedMail && selectedMail.isFakeSupervisorMail) selectMail(selectedMail);
                    if (typeof updateCheatUI === 'function') updateCheatUI();
                    termOutput.scrollTop = termOutput.scrollHeight;
                    return;
                }

                switch (cmd) {
                    case 'help':
                        termOutput.textContent += `Commands:\n  help    - list commands\n  status  - system status\n  cls     - clear screen\n  time    - system time\n  ver     - Doors OS version\n  dir     - list files\n\n`;
                        break;
                    case 'status':
                        const activeOperator = translations[currentLang].lockUser;
                        const overrideStatus = gameState.code308Entered ? 'YES (WARNING)' : 'NO';
                        const totalOrdersText = getCurrentDayData() ? getCurrentDayData().totalOrders : 0;
                        termOutput.textContent += `Doors Logistics System status:\nOperational: YES\nActive operator: ${activeOperator}\nCurrent Day: ${gameState.currentDay}\nShift Errors: ${operatorErrors}/3\nCompleted Orders: ${completedOrdersCount}/${totalOrdersText}\nBypass Override Executed: ${overrideStatus}\n\n`;
                        break;
                    case 'cls':
                        termOutput.textContent = "";
                        break;
                    case 'time':
                        termOutput.textContent += `Current system time: ${new Date().toLocaleTimeString()}\n\n`;
                        break;
                    case 'ver':
                        termOutput.textContent += `Doors OS Version 1.09.1997 (Build 411)\n\n`;
                        break;
                    case 'dir':
                        termOutput.textContent += `Directory of C:\\SYSTEM\n\nMAIL96.EXE    45 KB\nCARGO.DAT     12 KB\nSYS_LOG.TXT    4 KB\nCONFIG.SYS     1 KB\n\n`;
                        break;
                    case '':
                        break;
                    default:
                        termOutput.textContent += `'${cmd}' is not recognized as a command.\n\n`;
                        break;
                }
                termOutput.scrollTop = termOutput.scrollHeight;
            }
        });
    }

    // ==========================================
    // 10. ЛОГИКА БРАУЗЕРА (ОБЫЧНЫЙ GOOGLE)
    // ==========================================
    const browserUrl = document.getElementById('browser-url');
    const browserGoBtn = document.getElementById('browser-go-btn');
    const browserViewport = document.getElementById('browser-viewport');

    function loadWebPage() {
        if (!browserUrl || !browserViewport) return;
        let url = browserUrl.value.trim();

        if (!url) {
            url = 'https://www.google.com/webhp?igu=1';
            browserUrl.value = 'https://www.google.com';
        } else if (url === 'https://www.google.com' || url === 'http://www.google.com' || url === 'google.com' || url === 'www.google.com') {
            url = 'https://www.google.com/webhp?igu=1';
        } else if (!url.startsWith('http://') && !url.startsWith('https://')) {
            if (url.includes('.') && !url.includes(' ')) {
                url = 'https://' + url;
            } else {
                url = 'https://www.google.com/search?igu=1&q=' + encodeURIComponent(url);
            }
        }

        browserViewport.style.padding = '0';
        browserViewport.style.overflow = 'hidden';
        browserViewport.innerHTML = `
            <iframe 
                src="${url}" 
                style="width: 100%; height: 100%; border: none; display: block; background: #fff;"
                allow="fullscreen">
            </iframe>
        `;
    }

    if (browserGoBtn) browserGoBtn.addEventListener('click', loadWebPage);
    if (browserUrl) {
        browserUrl.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') loadWebPage();
        });
    }
    loadWebPage();

    // ==========================================
    // 11. УПРАВЛЕНИЕ ИКОНКАМИ РАБОЧЕГО СТОЛА И ВХОДОМ
    // ==========================================
    const iconPlay = document.getElementById('icon-play');
    const startPlay = document.getElementById('start-play');
    const bootScreen = document.getElementById('boot-screen');
    const lockScreen = document.getElementById('lock-screen');
    const supervisorMsg = document.getElementById('supervisor-msg');
    const closeSupMsg = document.getElementById('close-sup-msg');
    const lockPassInput = document.getElementById('lock-pass');
    const lockBtn = document.getElementById('lock-btn');
    const lockError = document.getElementById('lock-error');

    function enterWorkShift() {
        const iconPlay = document.getElementById('icon-play');
        const startPlay = document.getElementById('start-play');

        resetShiftState();
        if (iconPlay) iconPlay.style.display = 'none';
        if (startPlay) startPlay.style.display = 'none';

        const workApps = document.querySelectorAll('.work-app');
        workApps.forEach(app => {
            app.style.display = 'flex';
        });

        startIncomingMailTimers();
    }

    function resetDesktopToStartMode() {
        const iconPlay = document.getElementById('icon-play');
        const startPlay = document.getElementById('start-play');
        const iconSettings = document.getElementById('icon-settings');

        if (iconPlay) iconPlay.style.display = 'flex';
        if (startPlay) startPlay.style.display = 'flex';
        if (iconSettings) iconSettings.style.display = 'flex';

        const workApps = document.querySelectorAll('.work-app');
        workApps.forEach(app => {
            app.style.display = 'none';
        });
    }

    resetDesktopToStartMode();
    updateLanguage(currentLang);

    function startShiftSequence() {
        initAudioContext();
        startMusicScene('boot');
        playUiSound('click');
        if (bootScreen) bootScreen.classList.add('active');
        if (startMenu) startMenu.classList.remove('open');

        const bootDateElem = document.getElementById('boot-date');
        const bootSubElem = document.getElementById('boot-sub');
        if (bootDateElem) {
            bootDateElem.textContent = currentLang === 'ru' ? `День ${gameState.currentDay} (${gameState.date})` : `Day ${gameState.currentDay} (${gameState.date})`;
        }
        if (bootSubElem) {
            bootSubElem.textContent = currentLang === 'ru' ? `Рабочая смена` : `Work shift`;
        }

        setTimeout(() => {
            if (bootScreen) bootScreen.classList.remove('active');
            if (lockScreen) lockScreen.classList.add('active');
            updateLockTime();

            setTimeout(() => {
                if (supervisorMsg && gameState.completedDays === 0 && !gameState.supervisorHintShown) {
                    supervisorMsg.classList.add('active');
                    gameState.supervisorHintShown = true;
                    localStorage.setItem('doors96_save', JSON.stringify(gameState));
                    playNotificationSound();
                }
            }, 3500);

        }, 3000);
    }

    if (iconPlay) iconPlay.addEventListener('click', startShiftSequence);
    if (startPlay) startPlay.addEventListener('click', startShiftSequence);

    if (closeSupMsg && supervisorMsg) {
        closeSupMsg.addEventListener('click', () => {
            supervisorMsg.classList.remove('active');
        });
    }

    function updateLockTime() {
        const lockTime = document.getElementById('lock-time');
        const now = new Date();
        const hours = String(now.getHours()).padStart(2, '0');
        const mins = String(now.getMinutes()).padStart(2, '0');
        if (lockTime) lockTime.textContent = `${hours}:${mins}`;
    }

    function attemptLogin() {
        const password = lockPassInput.value.trim();

        if (password === "666") {
            lockScreen.classList.remove('active');
            if (supervisorMsg) supervisorMsg.classList.remove('active');
            lockPassInput.value = "";
            lockError.textContent = "";

            playUiSound('login');
            enterWorkShift();

            const cheatWin = document.getElementById('window-cheat');
            if (cheatWin) {
                cheatWin.classList.add('active');
                focusWindow(cheatWin);
                updateTaskbarButton(cheatWin);
                updateCheatUI();
            }
            return;
        }

        if (password === "1997") {
            lockScreen.classList.remove('active');
            if (supervisorMsg) supervisorMsg.classList.remove('active');
            lockPassInput.value = "";
            lockError.textContent = "";

            playUiSound('login');
            enterWorkShift();
        } else {
            playUiSound('error');
            lockError.textContent = translations[currentLang].wrongPass;
        }
    }

    if (lockBtn) lockBtn.addEventListener('click', attemptLogin);
    if (lockPassInput) {
        lockPassInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') attemptLogin();
        });
    }

    function makeWindowDraggable(elmnt) {
        const header = elmnt.querySelector('.window-header');
        let pos1 = 0, pos2 = 0, pos3 = 0, pos4 = 0;
        let touchDrag = null;

        if (header) {
            header.style.cursor = 'move';
            header.onmousedown = dragMouseDown;
            header.addEventListener('pointerdown', startTouchDrag);
            header.addEventListener('pointermove', moveTouchDrag);
            header.addEventListener('pointerup', stopTouchDrag);
            header.addEventListener('pointercancel', stopTouchDrag);
        }

        function dragMouseDown(e) {
            if (e.target.closest('.window-controls') || e.target.closest('.window-close')) return;
            e.preventDefault();
            pos3 = e.clientX;
            pos4 = e.clientY;
            document.onmouseup = closeDragElement;
            document.onmousemove = elementDrag;
        }

        function elementDrag(e) {
            e.preventDefault();
            pos1 = pos3 - e.clientX;
            pos2 = pos4 - e.clientY;
            pos3 = e.clientX;
            pos4 = e.clientY;

            elmnt.style.top = (elmnt.offsetTop - pos2) + "px";
            elmnt.style.left = (elmnt.offsetLeft - pos1) + "px";
        }

        function closeDragElement() {
            document.onmouseup = null;
            document.onmousemove = null;
        }

        function startTouchDrag(event) {
            if (event.pointerType !== 'touch' || !event.isPrimary ||
                event.target.closest('.window-controls') ||
                event.target.closest('.window-close') ||
                elmnt.classList.contains('maximized')) return;

            const desktopBounds = desktop.getBoundingClientRect();
            const point = userSettings.curvedGlass
                ? getCrtDomPoint(event.clientX, event.clientY)
                : { x: event.clientX, y: event.clientY };
            event.preventDefault();
            touchDrag = {
                pointerId: event.pointerId,
                x: point.x - desktopBounds.left,
                y: point.y - desktopBounds.top,
                left: elmnt.offsetLeft,
                top: elmnt.offsetTop
            };
            if (header.setPointerCapture) header.setPointerCapture(event.pointerId);
            focusWindow(elmnt);
        }

        function moveTouchDrag(event) {
            if (!touchDrag || event.pointerId !== touchDrag.pointerId) return;
            event.preventDefault();

            const desktopBounds = desktop.getBoundingClientRect();
            const point = userSettings.curvedGlass
                ? getCrtDomPoint(event.clientX, event.clientY)
                : { x: event.clientX, y: event.clientY };
            const maxLeft = Math.max(0, desktopBounds.width - elmnt.offsetWidth);
            const maxTop = Math.max(0, desktopBounds.height - elmnt.offsetHeight);
            const left = touchDrag.left + point.x - desktopBounds.left - touchDrag.x;
            const top = touchDrag.top + point.y - desktopBounds.top - touchDrag.y;
            elmnt.style.setProperty('--mobile-window-left', `${Math.max(0, Math.min(maxLeft, left))}px`);
            elmnt.style.setProperty('--mobile-window-top', `${Math.max(0, Math.min(maxTop, top))}px`);
        }

        function stopTouchDrag(event) {
            if (!touchDrag || event.pointerId !== touchDrag.pointerId) return;
            if (header.releasePointerCapture && header.hasPointerCapture(event.pointerId)) {
                header.releasePointerCapture(event.pointerId);
            }
            touchDrag = null;
        }
    }

    const btnReset = document.getElementById('btn-reset-progress');
    if (btnReset) {
        btnReset.addEventListener('click', () => {
            if (confirm(translations[currentLang].resetConfirm)) {
                window.resetGameProgress();
            }
        });
    }

    // ==========================================
    // 12. ЧИТ-МЕНЮ (DEBUG / CHEAT PANEL [666])
    // ==========================================
    const cheatWin = document.getElementById('window-cheat');
    if (cheatWin) registerWindow(cheatWin, 'close-cheat');

    window.updateCheatUI = function() {
        const daySpan = document.getElementById('cheat-cur-day');
        const codeSpan = document.getElementById('cheat-code-status');
        if (daySpan) daySpan.textContent = gameState.currentDay;
        if (codeSpan) {
            codeSpan.textContent = gameState.code308Entered
                ? `${translations[currentLang].cheatCodeYes} (TRUE)`
                : `${translations[currentLang].cheatCodeNo} (FALSE)`;
            codeSpan.style.color = gameState.code308Entered ? 'red' : 'green';
            codeSpan.style.fontWeight = 'bold';
        }
    };

    window.setCheatDay = function(day) {
        const dates = { 1: "11.04.1997", 2: "12.04.1997", 3: "13.04.1997", 4: "14.04.1997", 5: "15.04.1997" };
        gameState.currentDay = day;
        gameState.completedDays = day - 1;
        gameState.date = dates[day] || `${10 + day}.04.1997`;
        localStorage.setItem('doors96_save', JSON.stringify(gameState));
        location.reload();
    };

    window.toggleCheatCode308 = function() {
        gameState.code308Entered = !gameState.code308Entered;
        localStorage.setItem('doors96_save', JSON.stringify(gameState));
        updateCheatUI();
    };

    window.cheatInstantFinishShift = function() {
        const dayData = getCurrentDayData();
        if (!dayData) return;
        const requiredOrders = (gameState.currentDay === 3) ? 7 : dayData.totalOrders;
        completedOrdersCount = requiredOrders - 1;
        checkShiftCompletion();
        alert(`Смена Дня ${gameState.currentDay} доведена до финала! Проверьте Почту (Mail96).`);
    };

});