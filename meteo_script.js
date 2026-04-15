
// ------------------------------------------------
// 1. CLÉ API ET URL DE BASE
// Remplace "TA_CLE_API" par ta vraie clé OpenWeatherMap
// Inscription gratuite sur : https://openweathermap.org/api
// ------------------------------------------------
const CLE_API = "d57f0fca04fc788f2193875ae1a876e9";
const URL_API = "https://api.openweathermap.org/data/2.5/weather";
// ------------------------------------------------
// 2. RÉCUPÉRATION DES ÉLÉMENTS HTML
// On récupère tous les éléments dont on a besoin
// ------------------------------------------------
const formulaire       = document.getElementById("formulaire-recherche");
const champVille       = document.getElementById("ville");
const erreurVille      = document.getElementById("ville-erreur");

// Sections
const sectionResultats  = document.getElementById("resultats");
const sectionErreur     = document.getElementById("section-erreur");
const sectionChargement = document.getElementById("section-chargement");

// Éléments de la carte météo
const iconeMeteo   = document.getElementById("icone-meteo");
const nomVille     = document.getElementById("nom-ville");
const paysVille    = document.getElementById("pays-ville");
const temperature  = document.getElementById("temperature");
const description  = document.getElementById("description");
const humidite     = document.getElementById("humidite");
const vent         = document.getElementById("vent");
const ressenti     = document.getElementById("ressenti");
const visibilite   = document.getElementById("visibilite");

// Boutons
const btnReessayer = document.getElementById("btn-reessayer");

// ------------------------------------------------
// 3. FONCTIONS UTILITAIRES
// ------------------------------------------------

// Afficher une section et cacher les autres
function afficherSection(sectionAMontrer) {
  // On cache toutes les sections de résultat
  sectionResultats.classList.remove("section-visible");
  sectionResultats.classList.add("section-cachee");

  sectionErreur.classList.remove("section-visible");
  sectionErreur.classList.add("section-cachee");

  sectionChargement.classList.remove("section-visible");
  sectionChargement.classList.add("section-cachee");

  // On affiche seulement celle qu'on veut
  if (sectionAMontrer) {
    sectionAMontrer.classList.remove("section-cachee");
    sectionAMontrer.classList.add("section-visible");
  }
}

// Choisir une icône selon la description météo
function choisirIcone(description) {
  const desc = description.toLowerCase();

  if (desc.includes("soleil") || desc.includes("clair") || desc.includes("clear")) {
    return "☀️";
  } else if (desc.includes("nuage") || desc.includes("cloud")) {
    return "☁️";
  } else if (desc.includes("pluie") || desc.includes("rain")) {
    return "🌧️";
  } else if (desc.includes("orage") || desc.includes("thunder")) {
    return "⛈️";
  } else if (desc.includes("neige") || desc.includes("snow")) {
    return "❄️";
  } else if (desc.includes("brouillard") || desc.includes("fog") || desc.includes("mist")) {
    return "🌫️";
  } else {
    return "🌤️";
  }
}

// ------------------------------------------------
// 4. VALIDATION DU FORMULAIRE
// ------------------------------------------------

// Valider le champ ville
function validerVille(valeur) {
  // Vérifier si le champ est vide
  if (valeur === "") {
    return "Le nom de la ville est obligatoire.";
  }

  // Vérifier la longueur minimale
  if (valeur.length < 2) {
    return "Le nom de la ville doit contenir au moins 2 caractères.";
  }

  // Pas d'erreur
  return "";
}

// Afficher ou effacer une erreur sur un champ
function gererErreur(champ, messageErreur, elementErreur) {
  if (messageErreur) {
    // Il y a une erreur
    champ.classList.add("erreur");
    champ.classList.remove("valide");
    elementErreur.textContent = messageErreur;
    // RGAA : aria-invalid indique que le champ est invalide
    champ.setAttribute("aria-invalid", "true");
    return false;
  } else {
    // Pas d'erreur
    champ.classList.remove("erreur");
    champ.classList.add("valide");
    elementErreur.textContent = "";
    champ.setAttribute("aria-invalid", "false");
    return true;
  }
}

// Validation en temps réel quand l'utilisateur quitte le champ (blur)
champVille.addEventListener("blur", function () {
  const valeur = champVille.value.trim();
  const erreur = validerVille(valeur);
  gererErreur(champVille, erreur, erreurVille);
});

// ------------------------------------------------
// 5. APPEL À L'API OPENWEATHERMAP
// On utilise fetch() avec async/await
// ------------------------------------------------

// Fonction principale : récupérer la météo
async function recupererMeteo(ville) {
  // Construire l'URL de la requête
  // lang=fr : descriptions en français
  // units=metric : températures en Celsius
  const url = `${URL_API}?q=${ville}&appid=${CLE_API}&lang=fr&units=metric`;

  // Afficher le chargement
  afficherSection(sectionChargement);

  // try/catch : on essaie, si ça échoue on gère l'erreur
  try {
    // fetch() envoie la requête à l'API
    const reponse = await fetch(url);

    // Convertir la réponse en JSON (format de données)
    const donnees = await reponse.json();

    // Vérifier si la requête a réussi (code 200 = succès)
    if (!reponse.ok) {
      // La ville n'a pas été trouvée ou autre erreur API
      if (reponse.status === 404) {
        throw new Error("Ville introuvable. Vérifiez l'orthographe et réessayez.");
      } else if (reponse.status === 401) {
        throw new Error("Clé API invalide. Vérifiez votre configuration.");
      } else {
        throw new Error("Une erreur est survenue. Réessayez plus tard.");
      }
    }

    // Tout va bien : afficher les résultats
    afficherResultats(donnees);

  } catch (erreur) {
    // Une erreur s'est produite (réseau, ville introuvable, etc.)
    afficherErreur(erreur.message);
  }
}

// ------------------------------------------------
// 6. AFFICHAGE DES RÉSULTATS
// ------------------------------------------------

function afficherResultats(donnees) {
  // Extraire les données de la réponse API
  const ville      = donnees.name;
  const pays       = donnees.sys.country;
  const temp       = Math.round(donnees.main.temp);
  const tempRess   = Math.round(donnees.main.feels_like);
  const hum        = donnees.main.humidity;
  const vitVent    = Math.round(donnees.wind.speed * 3.6); // m/s → km/h
  const desc       = donnees.weather[0].description;
  const visi       = donnees.visibility ? Math.round(donnees.visibility / 1000) : "--";

  // Mettre à jour les éléments HTML
  nomVille.textContent    = ville;
  paysVille.textContent   = pays;
  temperature.textContent = `${temp}°C`;
  description.textContent = desc;
  humidite.textContent    = `${hum}%`;
  vent.textContent        = `${vitVent} km/h`;
  ressenti.textContent    = `${tempRess}°C`;
  visibilite.textContent  = `${visi} km`;

  // Choisir l'icône selon la météo
  iconeMeteo.textContent  = choisirIcone(desc);

  // Afficher la section résultats
  afficherSection(sectionResultats);
}

// ------------------------------------------------
// 7. AFFICHAGE DES ERREURS
// ------------------------------------------------

function afficherErreur(message) {
  // Afficher le message d'erreur
  document.getElementById("message-erreur").textContent = message;

  // Afficher la section erreur
  afficherSection(sectionErreur);
}

// ------------------------------------------------
// 8. ÉVÉNEMENTS
// ------------------------------------------------

// Quand l'utilisateur soumet le formulaire
formulaire.addEventListener("submit", function (evenement) {
  // Empêcher le rechargement de la page (comportement par défaut)
  evenement.preventDefault();

  // Récupérer la valeur saisie et supprimer les espaces inutiles
  const ville = champVille.value.trim();

  // Valider le champ
  const erreur = validerVille(ville);
  const estValide = gererErreur(champVille, erreur, erreurVille);

  // Si le champ est valide, lancer la recherche
  if (estValide) {
    recupererMeteo(ville);
  }
});

// Bouton "Réessayer" : réinitialiser l'affichage
btnReessayer.addEventListener("click", function () {
  // Cacher toutes les sections
  afficherSection(null);

  // Vider le champ et remettre le focus dessus
  champVille.value = "";
  champVille.classList.remove("erreur", "valide");
  champVille.setAttribute("aria-invalid", "false");
  erreurVille.textContent = "";
  champVille.focus();
});
