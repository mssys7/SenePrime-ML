package ml.seneprime.app.data

import ml.seneprime.app.model.AudioTrack
import ml.seneprime.app.model.EmergencyContact
import ml.seneprime.app.model.GpsCoords
import ml.seneprime.app.model.ManagerInfo
import ml.seneprime.app.model.Milestone
import ml.seneprime.app.model.ParcelBoundary
import ml.seneprime.app.model.ParcelWeather
import ml.seneprime.app.model.PersistedAppState
import ml.seneprime.app.model.PlatformUser
import ml.seneprime.app.model.Project
import ml.seneprime.app.model.SecondaryListing
import ml.seneprime.app.model.ShopItem
import ml.seneprime.app.model.SubmittedApplication
import ml.seneprime.app.model.TimelapsePhase
import ml.seneprime.app.model.TontineCircle
import ml.seneprime.app.model.TontineParticipant
import ml.seneprime.app.model.UserInvestment

object SeedData {
    val MILESTONE_PHOTO_KEYS = listOf(
        "sikasso_mango",
        "office_niger_rice",
        "kati_poultry",
        "mopti_fish",
        "koutiala_shea"
    )

    val INITIAL_PROJECTS = listOf(
        Project(
            id = "proj-1",
            name = "Hub de Transformation & Exportation de Mangues de Sikasso",
            category = "Transformation",
            location = "Zone Industrielle de Sikasso",
            region = "Région de Sikasso, Mali",
            totalCost = 15_000_000L,
            sharePrice = 25_000L,
            totalShares = 600,
            fundedShares = 540,
            expectedRoi = 22.5,
            durationMonths = 6,
            riskLevel = "Modéré",
            status = "Financement Ouvert",
            description = "Mise à l’échelle d’unités frigorifiques de pointe et d’emballage de jus de mangue biologique pour l’exportation vers les marchés ouest-africains.",
            imageKey = "sikasso_mango",
            gpsCoords = GpsCoords(11.3175, -5.6665),
            manager = ManagerInfo(
                name = "Ousmane Diallo",
                role = "Directeur Agro-Transformation",
                phone = "+223 76 54 32 10",
                email = "o.diallo@seneprime.ml"
            ),
            milestones = listOf(
                Milestone("Extension des installations et équipements", "Mois 1", true, "sikasso_mango"),
                Milestone("Approvisionnement en mangues fraîches", "Mois 2-3", false),
                Milestone("Transformation, mise en bouteille et contrôle qualité", "Mois 4-5", false),
                Milestone("Distribution commerciale et versement des dividendes", "Mois 6", false)
            ),
            investorCount = 142,
            guaranteeType = "Nantissement de Matériel Industriel & Contrat d’Achat Garanti",
            eligibleEntity = "Sikasso Agro-Export SARL (RCCM: MA-SK-2024-B-112)"
        ),
        Project(
            id = "proj-2",
            name = "Aménagement & Culture Rizicole de l’Office du Niger",
            category = "Agriculture",
            location = "Niono, Office du Niger",
            region = "Région de Ségou, Mali",
            totalCost = 24_000_000L,
            sharePrice = 30_000L,
            totalShares = 800,
            fundedShares = 760,
            expectedRoi = 18.0,
            durationMonths = 5,
            riskLevel = "Faible",
            status = "Financement Ouvert",
            description = "Culture intensive de riz paddy irrigué par canaux gravitaires sur 120 hectares de sols alluviaux hautement fertiles.",
            imageKey = "office_niger_rice",
            gpsCoords = GpsCoords(14.2500, -5.9931),
            manager = ManagerInfo(
                name = "Fatoumata Traoré",
                role = "Directrice Agronome",
                phone = "+223 65 43 21 09",
                email = "f.traore@seneprime.ml"
            ),
            milestones = listOf(
                Milestone("Préparation des sols et semis en canaux", "Mois 1", true, "office_niger_rice"),
                Milestone("Fertilisation et suivi de croissance", "Mois 2-3", false),
                Milestone("Récolte mécanique et battage", "Mois 4", false),
                Milestone("Usinage, conditionnement et vente sur le marché", "Mois 5", false)
            ),
            investorCount = 218,
            guaranteeType = "Hypothèque Rurale & Bail Visé par l’Office du Niger",
            eligibleEntity = "Coopérative Rizicole Jigiya Niono"
        ),
        Project(
            id = "proj-3",
            name = "Ferme Avicole Moderne & Poulets de Chair de Kati",
            category = "Aviculture",
            location = "Commune Rurale de Kati",
            region = "Région de Koulikoro, Mali",
            totalCost = 10_000_000L,
            sharePrice = 20_000L,
            totalShares = 500,
            fundedShares = 500,
            expectedRoi = 20.0,
            durationMonths = 4,
            riskLevel = "Croissance",
            status = "En Cours",
            description = "Production avicole climatisée à haute densité fournissant des œufs frais et des poulets de chair de qualité supérieure aux marchés de Bamako.",
            imageKey = "kati_poultry",
            gpsCoords = GpsCoords(12.7447, -8.0728),
            manager = ManagerInfo(
                name = "Ibrahim Cissé",
                role = "Responsable Aviculture",
                phone = "+223 70 12 34 56",
                email = "i.cisse@seneprime.ml"
            ),
            milestones = listOf(
                Milestone("Arrivée des poussins et mise en place biosécurité", "Mois 1", true, "kati_poultry"),
                Milestone("Alimentation automatisée et suivi vétérinaire", "Mois 2-3", true, "kati_poultry"),
                Milestone("Commercialisation et encaissement des recettes", "Mois 4", false)
            ),
            investorCount = 95,
            guaranteeType = "Caution Solidaire & Cheptel Assuré",
            eligibleEntity = "Ferme Avicole Sany Kati SA"
        ),
        Project(
            id = "proj-4",
            name = "Aquaculture Durable & Bassins de Poissons à Mopti",
            category = "Pisciculture",
            location = "Périphérie du Delta Intérieur du Niger",
            region = "Région de Mopti, Mali",
            totalCost = 12_000_000L,
            sharePrice = 20_000L,
            totalShares = 600,
            fundedShares = 420,
            expectedRoi = 19.5,
            durationMonths = 6,
            riskLevel = "Modéré",
            status = "Financement Ouvert",
            description = "Élevage commercial de tilapias et de poissons-chats dans des bassins en terre et béton alimentés par des systèmes de filtration fluviale.",
            imageKey = "mopti_fish",
            gpsCoords = GpsCoords(14.4916, -4.1979),
            manager = ManagerInfo(
                name = "Mariam Sangaré",
                role = "Spécialiste Aquaculture",
                phone = "+223 73 89 01 23",
                email = "m.sangare@seneprime.ml"
            ),
            milestones = listOf(
                Milestone("Empoissonnement et contrôle de la qualité de l’eau", "Mois 1", true, "mopti_fish"),
                Milestone("Alimentation protéique et suivi de croissance", "Mois 2-4", false),
                Milestone("Pêche et livraison aux restaurants partenaires", "Mois 5-6", false)
            ),
            investorCount = 112,
            guaranteeType = "Nantissement des Bassins & Stocks de Poissons",
            eligibleEntity = "Aquaculture Delta Mopti GIE"
        ),
        Project(
            id = "proj-5",
            name = "Atelier de Karité & Presse Industrielle de Koutiala",
            category = "Transformation",
            location = "Agro-Hub de Koutiala",
            region = "Région de Sikasso, Mali",
            totalCost = 18_000_000L,
            sharePrice = 30_000L,
            totalShares = 600,
            fundedShares = 600,
            expectedRoi = 24.0,
            durationMonths = 6,
            riskLevel = "Croissance",
            status = "En Cours",
            description = "Autonomisation des coopératives féminines via l’extraction mécanique par pression à froid pour produire du beurre de karité brut de qualité cosmétique.",
            imageKey = "koutiala_shea",
            gpsCoords = GpsCoords(12.3917, -5.4642),
            manager = ManagerInfo(
                name = "Aminata Koné",
                role = "Directrice de Coopérative",
                phone = "+223 66 77 88 99",
                email = "a.kone@seneprime.ml"
            ),
            milestones = listOf(
                Milestone("Collecte des amandes par les groupements féminins", "Mois 1-2", true, "koutiala_shea"),
                Milestone("Pressage mécanique et filtration", "Mois 3-4", true, "koutiala_shea"),
                Milestone("Conditionnement et expédition pour l’export", "Mois 5-6", false)
            ),
            investorCount = 178,
            guaranteeType = "Garantie Solidaire Coopérative & Stocks de Karité Consignés",
            eligibleEntity = "Coopérative Féminine Kadiouma Koutiala"
        ),
        Project(
            id = "proj-6",
            name = "Verger de Papayers \"Red Lady\" & Export à Koulikoro",
            category = "Agriculture",
            location = "Ceinture Irriguée de Koulikoro",
            region = "Région de Koulikoro, Mali",
            totalCost = 12_500_000L,
            sharePrice = 25_000L,
            totalShares = 500,
            fundedShares = 310,
            expectedRoi = 27.5,
            durationMonths = 8,
            riskLevel = "Croissance",
            status = "Financement Ouvert",
            description = "Plantation de papayers haute densité avec irrigation goutte-à-goutte produisant des fruits sucrés de calibre export pour les supermarchés de Bamako.",
            imageKey = "sikasso_mango",
            gpsCoords = GpsCoords(12.8628, -7.5598),
            manager = ManagerInfo(
                name = "Seydou Keita",
                role = "Directeur Horticulture",
                phone = "+223 74 11 22 33",
                email = "s.keita@seneprime.ml"
            ),
            milestones = listOf(
                Milestone("Installation goutte-à-goutte et repiquage", "Mois 1-2", true, "sikasso_mango"),
                Milestone("Croissance végétative et gestion florale", "Mois 3-5", false),
                Milestone("Premières récoltes et commercialisation", "Mois 6-8", false)
            ),
            investorCount = 88,
            guaranteeType = "Hypothèque Partielle de Terrain & Contrat Supermarché Bamako",
            eligibleEntity = "Horticulture Koulikoro SARL"
        )
    )

    val INITIAL_SECONDARY_LISTINGS = listOf(
        SecondaryListing(
            id = "sec-1",
            projectId = "proj-3",
            projectName = "Ferme Avicole Moderne & Poulets de Chair de Kati",
            shares = 2,
            pricePerShare = 20_000L,
            sellerName = "Ibrahim Touré (Paris, France)",
            region = "France (Diaspora)"
        ),
        SecondaryListing(
            id = "sec-2",
            projectId = "proj-1",
            projectName = "Hub de Transformation & Exportation de Mangues de Sikasso",
            shares = 4,
            pricePerShare = 26_000L,
            sellerName = "Aminata Diallo (Washington, USA)",
            region = "USA (Diaspora)"
        )
    )

    val INITIAL_SHOP_ITEMS = listOf(
        ShopItem(
            id = "shop-1",
            name = "Jus de Mangue Bio (Pack de 6)",
            projectName = "Hub de Transformation de Mangues de Sikasso",
            price = 9_000L,
            unit = "Pack 6L",
            imageKey = "sikasso_mango"
        ),
        ShopItem(
            id = "shop-2",
            name = "Riz Local Parfumé de l’Office du Niger",
            projectName = "Aménagement & Culture Rizicole de l’Office du Niger",
            price = 22_500L,
            unit = "Sac de 25kg",
            imageKey = "office_niger_rice"
        ),
        ShopItem(
            id = "shop-3",
            name = "Beurre de Karité Pur Artisanal",
            projectName = "Atelier de Karité de Koutiala",
            price = 6_500L,
            unit = "Pot de 1kg",
            imageKey = "koutiala_shea"
        )
    )

    val INITIAL_INVESTMENTS = listOf(
        UserInvestment(
            id = "inv-101",
            projectId = "proj-3",
            projectName = "Ferme Avicole Moderne & Poulets de Chair de Kati",
            shares = 5,
            investedAmount = 100_000L,
            expectedReturn = 120_000L,
            date = "2026-02-15",
            status = "Actif (En Cours)"
        ),
        UserInvestment(
            id = "inv-102",
            projectId = "proj-5",
            projectName = "Atelier de Karité & Presse Industrielle de Koutiala",
            shares = 3,
            investedAmount = 90_000L,
            expectedReturn = 111_600L,
            date = "2026-01-10",
            status = "Actif (Récolte)"
        )
    )

    val INITIAL_PLATFORM_USERS = listOf(
        PlatformUser("usr-1", "Mamadou Coulibaly", "Investisseur", "mamadou.c@invest.ml", "Diaspora Paris (France)", "CNI-ML-8941028", "+33 6 12 34 56 78", true, "France (+33)", "WhatsApp OTP", "Vérifié & Approuvé", "2026-02-10"),
        PlatformUser("usr-2", "Aminata Diallo", "Investisseur", "a.diallo@invest.us", "Diaspora New York (USA)", "PASS-US-99120", "+1 202 555 0192", true, "USA (+1)", "WhatsApp OTP", "Vérifié & Approuvé", "2026-02-18"),
        PlatformUser("usr-3", "Ibrahim Touré", "Investisseur", "i.toure@invest.es", "Diaspora Barcelone (Espagne)", "NIE-ES-78411", "+34 612 345 678", true, "Espagne (+34)", "WhatsApp OTP", "Vérifié & Approuvé", "2026-02-25"),
        PlatformUser("usr-4", "Ousmane Diallo", "Promoteur", "o.diallo@seneprime.ml", "Sikasso Agro-Export SARL", "RCCM-SK-2024-B", "+223 76 54 32 10", true, "Mali (+223)", "SMS National", "Vérifié & Approuvé", "2026-01-15"),
        PlatformUser("usr-5", "Drissa Traoré", "Promoteur", "d.traore@agri.ml", "Coopérative Maraîchère Kati", "RCCM-KK-2026-C", "+223 66 89 54 21", false, "Mali (+223)", "En attente", "En attente de vérification", "2026-03-02")
    )

    val INITIAL_SUBMITTED_APPLICATIONS = listOf(
        SubmittedApplication("app-1", "Unité de Slicing de Mangues Bio de Bougouni", "Bougouni Agro GIE", "Région de Sikasso", 14_000_000L, "Nantissement de Machinerie Industrielle", "En attente d’audit", "2026-03-01"),
        SubmittedApplication("app-2", "Ferme Piscicole Intensive de Sélingué", "Sélingué Fish SA", "Région de Koulikoro", 11_000_000L, "Hypothèque Bassins & Cheptel Assuré", "En attente d’audit", "2026-03-03")
    )

    val INITIAL_TONTINE_CIRCLES = listOf(
        TontineCircle(
            id = "ton-1",
            name = "Cercle Maraîchage Sikasso",
            region = "Sikasso",
            monthlyContribution = 25_000L,
            totalMembers = 10,
            currentTurn = 3,
            targetIntrants = "Engrais Bio & Semences Tomates",
            status = "Actif (En Cours)",
            nextBeneficiary = "Aminata Koné",
            creatorName = "Aminata Koné",
            participants = listOf(
                TontineParticipant("p-1", "Aminata Koné", "+223 76 44 22 11", "CNI-ML-784192", EmergencyContact("Souleymane Koné", "Épouse / Conjoint(e)", "+223 65 11 22 33"), true, true, 1),
                TontineParticipant("p-2", "Drissa Traoré", "+223 66 89 54 21", "CNI-ML-651902", EmergencyContact("Mariam Traoré", "Mère", "+223 70 22 44 66"), true, true, 2),
                TontineParticipant("p-3", "Mamadou Coulibaly", "+223 76 12 34 56", "CNI-ML-8941028", EmergencyContact("Fatoumata Coulibaly", "Épouse / Conjoint(e)", "+223 66 55 44 33"), true, true, 3),
                TontineParticipant("p-4", "Fatoumata Diarra", "+223 78 90 12 34", "CNI-ML-338192", EmergencyContact("Bakary Diarra", "Frère / Sœur", "+223 65 43 21 09"), true, true, 4),
                TontineParticipant("p-5", "Ousmane Diallo", "+223 71 33 55 77", "CNI-ML-992144", EmergencyContact("Boubacar Diallo", "Père", "+223 66 11 44 88"), true, true, 5),
                TontineParticipant("p-6", "Seydou Keita", "+223 79 55 44 33", "CNI-ML-441829", EmergencyContact("Awa Keita", "Épouse / Conjoint(e)", "+223 66 77 88 99"), true, true, 6)
            )
        ),
        TontineCircle(
            id = "ton-2",
            name = "Cercle Riziculteurs Niono",
            region = "Office du Niger (Ségou)",
            monthlyContribution = 50_000L,
            totalMembers = 12,
            currentTurn = 1,
            targetIntrants = "Intrants Riz Irrigué & Carburant Motopompe",
            status = "Recrutement Ouvert",
            nextBeneficiary = "Ibrahim Traoré",
            creatorName = "Ibrahim Traoré",
            participants = listOf(
                TontineParticipant("p-11", "Ibrahim Traoré", "+223 66 89 54 21", "CNI-ML-651902", EmergencyContact("Mariam Traoré", "Mère", "+223 70 22 44 66"), true, true, 1),
                TontineParticipant("p-12", "Bakary Sanogo", "+223 75 12 33 44", "CNI-ML-112349", EmergencyContact("Kadiatou Sanogo", "Épouse / Conjoint(e)", "+223 66 22 11 00"), true, true, 2),
                TontineParticipant("p-13", "Lassana Coulibaly", "+223 74 99 88 77", "CNI-ML-552140", EmergencyContact("Modibo Coulibaly", "Père", "+223 65 33 22 11"), true, true, 3)
            )
        ),
        TontineCircle(
            id = "ton-3",
            name = "Cercle Diaspora Paris - Koulikoro",
            region = "Koulikoro",
            monthlyContribution = 75_000L,
            totalMembers = 8,
            currentTurn = 2,
            targetIntrants = "Kits Solaires d’Irrigation Goutte-à-Goutte",
            status = "Actif (En Cours)",
            nextBeneficiary = "Seydou Keita",
            creatorName = "Seydou Keita",
            participants = listOf(
                TontineParticipant("p-21", "Seydou Keita", "+223 79 55 44 33", "CNI-ML-441829", EmergencyContact("Awa Keita", "Épouse / Conjoint(e)", "+223 66 77 88 99"), true, true, 1),
                TontineParticipant("p-22", "Mamadou Coulibaly", "+223 76 12 34 56", "CNI-ML-8941028", EmergencyContact("Fatoumata Coulibaly", "Épouse / Conjoint(e)", "+223 66 55 44 33"), true, true, 2),
                TontineParticipant("p-23", "Alou Tangara", "+223 72 34 56 78", "CNI-ML-982143", EmergencyContact("Fatoumata Tangara", "Mère", "+223 66 44 55 66"), true, true, 3)
            )
        )
    )

    val CADASTRE_DATA: Map<String, ParcelBoundary> = mapOf(
        "proj-1" to ParcelBoundary(
            projectId = "proj-1",
            projectName = "Hub de Transformation de Mangues de Sikasso",
            areaHectares = 85,
            cadastralRef = "SK-2024-CAD-88412",
            soilType = "Sols ferrugineux tropicaux profonds (riches en matière organique)",
            irrigationSource = "Bassin de retenue collinéaire & Forages solaires",
            coordinates = listOf(
                GpsCoords(11.3195, -5.6685),
                GpsCoords(11.3202, -5.6635),
                GpsCoords(11.3155, -5.6628),
                GpsCoords(11.3142, -5.6678)
            ),
            weather = ParcelWeather(31, "Ensoleillé & Climat Humide", "☀️", 62, 34, 12, "6.1 kWh/m²/j", 58, 0.84, "Optimal", "Période de maturation optimale des mangues Kent & Amélie. Aucune alerte fongique détectée."),
            timelapsePhases = listOf(
                TimelapsePhase("phase-1", "Phase 1 : Taille & Fumure Organique", "15 Janvier 2026", "sikasso_mango", "45m AGL", "Taille d’éclaircie terminée sur 4 200 manguiers. Apport de compost bio certifié.", true),
                TimelapsePhase("phase-2", "Phase 2 : Floraison & Nouaison", "28 Février 2026", "sikasso_mango", "60m AGL", "Taux de nouaison exceptionnel supérieur à 78%. Pièges à mouches de fruits posés.", true),
                TimelapsePhase("phase-3", "Phase 3 : Calibrage & Pré-Récolte", "20 Mars 2026", "sikasso_mango", "30m AGL", "Fruits de calibre export A (350g-450g). Démarrage de l’unité de pressage.", true)
            )
        ),
        "proj-2" to ParcelBoundary(
            projectId = "proj-2",
            projectName = "Culture Rizicole de l’Office du Niger (Niono)",
            areaHectares = 120,
            cadastralRef = "ON-NIO-2024-CAS-009",
            soilType = "Sols alluviaux hydromorphes argileux (Delta Central)",
            irrigationSource = "Canal de dérivation du barrage de Markala (irrigation gravitaire continue)",
            coordinates = listOf(
                GpsCoords(14.2530, -5.9960),
                GpsCoords(14.2545, -5.9890),
                GpsCoords(14.2470, -5.9880),
                GpsCoords(14.2460, -5.9950)
            ),
            weather = ParcelWeather(33, "Ciel Dégagé & Forte Luminosité", "🌤️", 48, 12, 15, "6.4 kWh/m²/j", 82, 0.89, "Optimal", "Lame d’eau maintenue à 10 cm dans les casiers. Tallage actif du riz Gambiaka."),
            timelapsePhases = listOf(
                TimelapsePhase("phase-1", "Phase 1 : Travail du Sol & Mise en Eau", "10 Janvier 2026", "office_niger_rice", "80m AGL", "Planage au laser des 120 ha de casiers rizicoles. Remplissage par les canaux.", true),
                TimelapsePhase("phase-2", "Phase 2 : Repiquage en Lignes Serrées", "05 Février 2026", "office_niger_rice", "50m AGL", "Repiquage motorisé terminé. Densité conforme de 25 plants par m².", true),
                TimelapsePhase("phase-3", "Phase 3 : Épiaison & Gonflement", "25 Mars 2026", "office_niger_rice", "40m AGL", "Apport de fumure azotée. Rendement cible projeté à 6,8 tonnes de paddy / ha.", true)
            )
        ),
        "proj-3" to ParcelBoundary(
            projectId = "proj-3",
            projectName = "Ferme Avicole Moderne & Poulets de Chair de Kati",
            areaHectares = 25,
            cadastralRef = "KT-2024-AVIC-3312",
            soilType = "Sol sablo-argileux drainé avec rideau brise-vent d’eucalyptus",
            irrigationSource = "Château d’eau de 30m³ alimenté par 3 forages photovoltaïques",
            coordinates = listOf(
                GpsCoords(12.7470, -8.0750),
                GpsCoords(12.7465, -8.0705),
                GpsCoords(12.7420, -8.0710),
                GpsCoords(12.7425, -8.0755)
            ),
            weather = ParcelWeather(29, "Climat Tempéré de Plateau", "⛅", 50, 18, 14, "5.9 kWh/m²/j", 42, 0.72, "Bon", "Régulation thermique des bâtiments d’élevage à 24°C par cooling pads évaporatifs."),
            timelapsePhases = listOf(
                TimelapsePhase("phase-1", "Phase 1 : Désinfection & Litière Neuf", "02 Janvier 2026", "kati_poultry", "30m AGL", "Vide sanitaire de 21 jours validé par le vétérinaire d’État de Koulikoro.", true),
                TimelapsePhase("phase-2", "Phase 2 : Arrivée des Poussins d’un Jour (Cobb 500)", "25 Janvier 2026", "kati_poultry", "25m AGL", "Lot de 25 000 poussins vaccinés. Taux de viabilité à J+14 de 98.7%.", true),
                TimelapsePhase("phase-3", "Phase 3 : Finition & Poids Cible (2.2 kg)", "01 Mars 2026", "kati_poultry", "35m AGL", "Indice de consommation optimal (1.68). Enlèvement en cours par les grossistes de Bamako.", true)
            )
        ),
        "proj-4" to ParcelBoundary(
            projectId = "proj-4",
            projectName = "Aquaculture Durable & Bassins de Poissons à Mopti",
            areaHectares = 35,
            cadastralRef = "MOP-2024-PISC-551",
            soilType = "Argile gonflante imperméable naturelle du delta",
            irrigationSource = "Prélèvement sécurisé du fleuve Bani avec bassins de décantation",
            coordinates = listOf(
                GpsCoords(14.4980, -4.1880),
                GpsCoords(14.4985, -4.1820),
                GpsCoords(14.4930, -4.1825),
                GpsCoords(14.4925, -4.1885)
            ),
            weather = ParcelWeather(34, "Chaleur Sahélienne Sèche", "☀️", 38, 5, 18, "6.7 kWh/m²/j", 95, 0.68, "Bon", "Aération oxygène dissous active par roues à aubes solaires. Taux d’ammoniac nul."),
            timelapsePhases = listOf(
                TimelapsePhase("phase-1", "Phase 1 : Enrochement des Berges", "12 Décembre 2025", "mopti_fish", "70m AGL", "Consolidation de 12 étangs en terre battue avec moines de vidange.", true),
                TimelapsePhase("phase-2", "Phase 2 : Ensemencement d’Alevins de Tilapia & Silure", "20 Janvier 2026", "mopti_fish", "50m AGL", "120 000 alevins Oreochromis niloticus introduits sous suivi biologique.", true)
            )
        ),
        "proj-5" to ParcelBoundary(
            projectId = "proj-5",
            projectName = "Atelier de Karité & Presse Industrielle de Koutiala",
            areaHectares = 60,
            cadastralRef = "KT-2024-SHEA-901",
            soilType = "Savane arborée à karité (Butyrospermum parkii) préservée",
            irrigationSource = "Régénération naturelle assistée & collecte pluviale",
            coordinates = listOf(
                GpsCoords(12.3940, -5.4670),
                GpsCoords(12.3950, -5.4615),
                GpsCoords(12.3890, -5.4610),
                GpsCoords(12.3885, -5.4665)
            ),
            weather = ParcelWeather(32, "Saison Sèche Favorable", "🌤️", 45, 8, 16, "6.2 kWh/m²/j", 40, 0.77, "Bon", "Séchage solaire des amandes sous abris aérés. Taux d’acidité des noix inférieur à 1%."),
            timelapsePhases = listOf(
                TimelapsePhase("phase-1", "Phase 1 : Collecte & Dépulpage par les Coopératives", "10 Novembre 2025", "koutiala_shea", "40m AGL", "Collecte effectuée par 180 productrices certifiées commerce équitable.", true),
                TimelapsePhase("phase-2", "Phase 2 : Pression Mécanique à Froid", "18 Février 2026", "koutiala_shea", "30m AGL", "Production quotidienne de 2,4 tonnes de beurre vierge non raffiné.", true)
            )
        ),
        "proj-6" to ParcelBoundary(
            projectId = "proj-6",
            projectName = "Verger de Papayers \"Red Lady\" à Koulikoro",
            areaHectares = 40,
            cadastralRef = "KLK-2024-PAP-1102",
            soilType = "Alluvions sableuses légères et profondes",
            irrigationSource = "Réseau goutte-à-goutte automatisé couplé à pompage solaire",
            coordinates = listOf(
                GpsCoords(12.8655, -7.5620),
                GpsCoords(12.8660, -7.5570),
                GpsCoords(12.8600, -7.5575),
                GpsCoords(12.8595, -7.5625)
            ),
            weather = ParcelWeather(30, "Soleil Radieux & Brise Fluviale", "☀️", 55, 22, 11, "6.0 kWh/m²/j", 65, 0.92, "Optimal", "Floraison hermaphrodite stable. Suivi hydrique automatisé par tensiomètres électroniques."),
            timelapsePhases = listOf(
                TimelapsePhase("phase-1", "Phase 1 : Pose du Goutte-à-Goutte & Paillage", "05 Janvier 2026", "sikasso_mango", "50m AGL", "Densité de 1 600 pieds/ha. Économie d’eau estimée à 55% par rapport à l’aspersion.", true),
                TimelapsePhase("phase-2", "Phase 2 : Développement & Premiers Fruits Noués", "10 Mars 2026", "sikasso_mango", "35m AGL", "Hauteur moyenne des troncs : 1,90 m avec 18 à 24 fruits noués par pied.", true)
            )
        )
    )

    val AUDIO_TRACKS = listOf(
        AudioTrack(
            id = "track-1",
            title = "Présentation de SenePrime (Aw bismila)",
            bambaraText = "Aw bismila SenePrime la. Nyin ye Mali sɛnɛkɛla ni jamanadenw ka jɛkulu ye. An b’a to i bɛ se ka wari don sɛnɛ la, ka sɔrɔ sɔrɔ, ka kɔlɔsili kɛ GPS kɔnɔ.",
            frenchTranslation = "Bienvenue sur SenePrime. Ceci est la plateforme d'investissement agricole du Mali. Vous pouvez investir dans nos fermes en toute sécurité et suivre leur croissance par satellite.",
            durationSec = 18
        ),
        AudioTrack(
            id = "track-2",
            title = "Explication de la Tontine Halal (Tɔntini Sɛnɛ)",
            bambaraText = "Tɔntini kɔnɔ, mɔgɔw bɛ jɛ ka wari bila kelen kelen kalo o kalo. Riba t’a la, an bɛ fɛɛrɛ di sɛnɛkɛlaw ma walasa u ka fura ni kisɛ sɔrɔ.",
            frenchTranslation = "Dans notre tontine solidaire sans intérêt (Halal), les membres cotisent mensuellement pour acheter des semences et motopompes avec garantie notariée.",
            durationSec = 22
        ),
        AudioTrack(
            id = "track-3",
            title = "Garanties Foncières & GPS (Dugukolo kalata)",
            bambaraText = "Dugukolo bɛɛ sɛbɛnnen don dɔgɔtɔrɔ ni notɛri fɛ. I bɛ se k’i ka foroko lajɛ telefoni kɔnɔ satellite fɛ ni mɔgɔ bɛɛ bɛ a yɔrɔ dɔn.",
            frenchTranslation = "Toutes les terres sont cadastrées et auditées sous hypothèque notariée. Vous pouvez géolocaliser votre parcelle en temps réel sur Google Maps.",
            durationSec = 20
        )
    )

    fun defaultPersistedState() = PersistedAppState(
        projects = INITIAL_PROJECTS,
        investments = INITIAL_INVESTMENTS,
        secondaryListings = INITIAL_SECONDARY_LISTINGS,
        shopOrders = emptyList(),
        tontineCircles = INITIAL_TONTINE_CIRCLES,
        takafulFundTotal = 1_850_000L,
        platformUsers = INITIAL_PLATFORM_USERS,
        submittedApplications = INITIAL_SUBMITTED_APPLICATIONS
    )
}
