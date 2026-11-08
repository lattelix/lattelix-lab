# Источники и ограничения исследования

Срез исследования: 2026-11-08. Ссылки нужны для проверки контрактов при реализации; они не заменяют тест на iPhone. Личные скриншоты и подробные пользовательские измерения в публичный пакет не включены.

## Apple: основной контракт

| Источник | Для чего нужен |
| --- | --- |
| [HKCategoryValueSleepAnalysis](https://developer.apple.com/documentation/healthkit/hkcategoryvaluesleepanalysis) | Различие inBed, asleepUnspecified и фаз |
| [asleepUnspecified](https://developer.apple.com/documentation/healthkit/hkcategoryvaluesleepanalysis/asleepunspecified) | Сон без детализации стадий |
| [Setting up HealthKit](https://developer.apple.com/documentation/healthkit/setting-up-healthkit) | Подключение HealthKit |
| [Configuring HealthKit access](https://developer.apple.com/documentation/xcode/configuring-healthkit-access) | Capability и конфигурация Xcode |
| [Authorizing access to health data](https://developer.apple.com/documentation/healthkit/authorizing-access-to-health-data) | Разрешения и ограничения определения доступа к чтению |
| [Saving data to HealthKit](https://developer.apple.com/documentation/healthkit/saving-data-to-healthkit) | Сохранение собственных samples |
| [HKHealthStore](https://developer.apple.com/documentation/healthkit/hkhealthstore) | Операции чтения, записи и удаления |
| [WWDC: Synchronize health data](https://developer.apple.com/videos/play/wwdc2020/10184/) | Стратегии синхронизации и обновления записей |
| [About your developer account](https://developer.apple.com/help/account/basics/about-your-developer-account) | Ограничения Personal Team и provisioning |
| [Supported capabilities: iOS](https://developer.apple.com/help/account/reference/supported-capabilities-ios) | Перепроверить доступность capability для конкретного варианта команды |

## Интеграции и исследовательские кандидаты

| Источник | Что известно / чего не подтверждает |
| --- | --- |
| [Xiaomi Smart Band 8 FAQ](https://www.mi.com/uk/support/faq/details/KA-231471/) | Настройка Mi Fitness и передачи в Health; не гарантия экспорта всех фаз в нужном типе |
| [Suunto: Xiaomi MiFitness integration](https://us.suunto.com/blogs/news/xiaomi-mifitness-now-compatible-with-suunto) | Существование интеграции; точное отображение типов сна по всей цепочке не установлено |
| [Health Sync](https://healthsync.app/about/) | Кандидат транспорта между источниками; смена транспорта не доказывает смену In Bed на Asleep |
| [Don’t Die в App Store](https://apps.apple.com/app/id6479563760) и [feedback](https://dontdie.canny.io/feature-requests) | Точка уточнения поддержки источников; точный алгоритм импорта не найден |
| [better-mi-fitness-sync](https://github.com/ilyasaftr/better-mi-fitness-sync) | README описывает прямой импорт Xiaomi и iOS; исходный код, лицензия, сборка и безопасность не проверены |
| [health-bridge: Shortcut guide](https://github.com/rowesk/health-bridge/blob/main/shortcut/SHORTCUT_GUIDE.md) | Пример записи Sleep через Shortcuts; другая входная система, не готовое решение этого сценария |
| [Expo: free vs paid Apple Developer Program](https://expo.dev/blog/apple-developer-program-explained-free-vs-paid) | Дополнительное описание возможностей подписи; при расхождении ориентироваться на Apple и реальный smoke test |

README better-mi-fitness-sync заявляет необходимость платной Apple Developer-подписки для своего iOS-пути; другие материалы о Personal Team описывают возможности иначе. Не превращать это расхождение в вывод, что любому минимальному HealthKit-приложению обязательно нужна платная подписка. Проверить выбранный проект, команду и capability в Xcode.

## Не установлено

- Принимает ли Don’t Die asleepUnspecified от собственного приложения и ручные записи.
- Точный bundle identifier источника Mi Fitness на устройстве.
- На каком шаге альтернативного маршрута формируется In Bed.
- Доступность всех нужных Shortcuts actions на конкретной версии iOS.
- Контракт прямого Xiaomi API и полнота доступных фаз.
- Реальная надёжность фонового выполнения и пригодность подписи для постоянного личного использования.

Ни один из этих пунктов не считать проверенным только потому, что ссылка или подход упомянуты в пакете.
