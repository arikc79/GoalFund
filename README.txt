GoalFund — Система накопичення цільових коштів
================================================

Опис проєкту
------------
Система збору коштів до досягнення заданої суми (цілі). Складається з двох
пов'язаних між собою смартконтрактів:

1. GoalSaver.sol
   - приймає депозити (payable deposit(), receive())
   - відстежує прогрес накопичення (totalSaved, goalAmount, isGoalReached())
   - зберігає внески кожного учасника (mapping contributions)
   - дозволяє зняття коштів лише через прив'язаний GoalController (call{value: ...})

2. GoalController.sol
   - прив'язується до конкретного GoalSaver через конструктор
   - дозволяє власнику зняти всі кошти з GoalSaver, але лише після
     досягнення цілі (isGoalReached() == true)
   - захищає від повторного зняття (released flag)

Використані операції з Ether: payable, receive(), .call{value: ...}(""),
відстеження балансу через address(this).balance.

Технології
----------
- Solidity ^0.8.20 / ^0.8.24
- Hardhat (локальний блокчейн, компіляція, тести)
- Remix Desktop IDE (деплой та інтерактивна перевірка контрактів)

Структура проєкту
-----------------
contracts/         - вихідний код смартконтрактів
scripts/deploy.js   - скрипт деплою обох контрактів на Hardhat-ноду
scripts/fund.js     - допоміжний скрипт поповнення тестового акаунта
test/GoalFund.test.js - модульні тести (4/4 passing)
screenshots/deploy_remix_hardhat.png - скріншот деплою в Remix Desktop:
                      видно Environment "Custom - External Http Provider"
                      (підключення до Hardhat-ноди) та обидва задеплоєні
                      контракти (GoalSaver, GoalController) в Deployed Contracts

Як відтворити
--------------
1. npm install
2. npx hardhat node                                  (запустити локальний блокчейн)
3. npx hardhat run scripts/deploy.js --network localhost   (деплой контрактів)
4. Відкрити проєкт у Remix Desktop, підключити Environment
   "Custom - External Http Provider" -> http://127.0.0.1:8545
5. Через "Add a deployed contract" підключити задеплоєні адреси
   GoalSaver та GoalController для інтерактивної перевірки.

Задеплоєні адреси (приклад локального запуску)
-----------------------------------------------
GoalSaver:      0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
GoalController: 0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0
