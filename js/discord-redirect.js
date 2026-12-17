// Une adresse /Discord (majuscules) n'existe pas chez GitHub : on renvoie vers l'invitation.
if (/^\/discord\/?$/i.test(location.pathname)) {
  location.replace('https://discord.gg/TDNPVcqmyE');
}
