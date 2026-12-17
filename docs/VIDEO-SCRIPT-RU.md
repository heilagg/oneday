# Видео для Ryze Hacks 2026: сценарий на 3 минуты

Правило хакатона: видео до 3 минут, на YouTube или Vimeo, проект должен быть виден в работе.
Цель — 2:50, чтобы был запас. Текст за кадром на английском (судьи международные), около 380 слов.
Если удобнее говорить по-русски, можно, но тогда добавь английские субтитры.

Одна история на всё видео: ученица 10 класса не знает, кем быть, и за 3 минуты проходит путь
от «не знаю» до плана поступления. Не показывай всё подряд: судьи запоминают одну историю.

## Подготовка перед записью

- [ ] Сайт запущен (`npm run dev`), база работает (`npm run db:start`).
- [ ] Окно браузера 1280×800 или запись с телефона. Масштаб страницы 110–125%, чтобы текст читался на видео.
- [ ] **Тест профессий пройден заранее** — на записи показываем только последний вопрос и результат.
- [ ] В симуляторе программиста открыт короткий день, первые реплики не прочитаны.
- [ ] Вход выполнен тестовым аккаунтом (логин в `.oneday/test-account.txt`). В видео показываем сайт таким, каким он будет для учеников: план с кнопкой «Save plan». Если база не запускается, записывай без входа: план всё равно откроется, над ним будет пометка для судей. Тогда в сцене 2:30 не нажимай «Save plan» и не читай последнюю фразу про сохранение.
- [ ] У тестового аккаунта нет сохранённого плана «Программист · 10 класс · Германия», иначе вместо «Save plan» будет «✓ Saved». Если есть, удали его в личном кабинете.
- [ ] В разделе «За границу» для Германии курс евро уже вписан (с сайта Нацбанка).
- [ ] Уведомления на компьютере выключены, лишние вкладки закрыты.
- [ ] Запиши 2–3 дубля по частям, потом склей. Музыка тихая или без неё.

## Сценарий

| Время | Что на экране (что делать) | Текст за кадром |
|---|---|---|
| 0:00–0:15 | Главная страница на русском. Медленный скролл до карточек профессий. | In Kazakhstan, you choose your major at fifteen or sixteen. You pick two UNT subjects, and that choice decides which careers stay open. Most students make it without ever seeing what the job is really like. |
| 0:15–0:28 | Переключи язык: RU → ҚАЗ → EN. Остановись на английском. | OneDay is a free career and admission guide for grades nine to eleven, in Kazakh, Russian and English. Everything works on a phone, and most of it works without an account. |
| 0:28–0:50 | «Career test»: ответь на последний вопрос, открой результат. Наведи на первую профессию и её причины. | Meet Aruzhan, grade ten. She doesn't know what she wants. The career compass takes fifteen minutes and combines five signals: interests, real school results, short ability tasks, values and conditions like shifts or study length. It suggests programming — and explains why, and what might not suit her. |
| 0:50–1:25 | В результатах теста нажми «Live the day» у программиста. Пройди 2 ситуации: реплики в облачках, выбор, последствие. Покажи предмет, который можно рассмотреть. | Instead of reading a description, she lives one working day. It's a small pixel-art game: people talk to her, she makes decisions, and every choice shows what happened next — and an honest detail about the job. Every career also has a long day of thirty-five situations, where decisions come back later. |
| 1:25–1:45 | «UNT trainer»: математическая грамотность, ответь на задачу, покажи объяснение. Потом на секунду — пробный тест с таймером. | Now she knows what to prepare for. The UNT trainer covers the three compulsory subjects, with an explanation after every answer, mock tests in the official format and spaced review of mistakes. |
| 1:45–2:00 | «Calculator»: выбери Математика + Информатика, введи балл 105. Покажи список программ. | The calculator compares her score with real programme thresholds and shows where she has a chance — every number links to its official source and year. |
| 2:00–2:30 | «Universities» → карточка TUM → кнопка «Certificate, budget and documents». На странице «Applying abroad»: вердикт по аттестату, бюджет в тенге, блокированный счёт, чек-лист. | She also dreams of Germany. This is where most students get lost. OneDay checks whether a Kazakh eleven-year certificate is enough, counts the full budget — tuition, living, visa, apostille, exams — converts it to tenge, and lists the documents to prepare in Kazakhstan and abroad. Where no official figure exists, it says so instead of guessing. |
| 2:30–2:50 | «Careers» → «Programmer» → «Your admission roadmap»: Grade 10, Study abroad, Germany. Медленно прокрути план: «You are here», даты, пометки «checked», «No date yet». В конце вернись наверх и нажми «Save plan». | Finally, her personal roadmap: month by month from today to enrolment — what to study, which exams, when to apply and open the blocked account. Every date shows how certain it is and its source. She saves it to her account and ticks off steps as she goes. |
| 2:50–3:00 | Вернись на главную, логотип OneDay. | OneDay: try a career for a day, and leave with a real plan. |

## Если не укладываешься

Первым сократи калькулятор (1:45–2:00): его плюс уже понятен из раздела «за границу».
Вторым — пробный тест в тренажёре.
