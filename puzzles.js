// Past Puzzle — Rätsel
// Editiere diese Datei um Rätsel hinzuzufügen oder zu ändern.
// hints[0] = schwierigster Hinweis, hints[3] = leichtester Hinweis.
// Funktioniert als Browser-Script (<script src="puzzles.js">)
// und als Node.js-Modul (require('./puzzles.js')).

const PUZZLES = [

  {
    year: 1911,
    hints: [
      `Im Streit um Marokko schickt das Deutsche Reich das Kanonenboot „Panther" nach Agadir. Der „Panthersprung" löst eine internationale Krise aus.`,
      `Marie Curie erhält ihren zweiten Nobelpreis, diesmal für Chemie.`,
      `Aus dem Louvre in Paris wird die Mona Lisa gestohlen. Sie taucht erst gut zwei Jahre später in Florenz wieder auf.`,
      `Der Norweger Roald Amundsen erreicht als erster Mensch den Südpol, gut einen Monat vor Robert Falcon Scott.`
    ]
  },

  {
    year: 1914,
    hints: [
      `Henry Ford kündigt für seine Arbeiter den „Fünf-Dollar-Tag" an und verdoppelt damit ungefähr deren Lohn.`,
      `Der Panamakanal wird für den Schiffsverkehr eröffnet.`,
      `An der Westfront legen deutsche und britische Soldaten an den Feiertagen spontan die Waffen nieder: der „Weihnachtsfrieden".`,
      `In Sarajevo werden der österreichische Thronfolger Franz Ferdinand und seine Frau erschossen. Wenige Wochen später beginnt der Erste Weltkrieg.`
    ]
  },

  {
    year: 1925,
    hints: [
      `Auf der Leipziger Frühjahrsmesse wird die Leica I vorgestellt. Die handliche Kleinbildkamera verändert die Fotografie für immer.`,
      `In Tennessee steht der Lehrer John T. Scopes vor Gericht, weil er die Evolutionstheorie unterrichtet hat („Affenprozess").`,
      `F. Scott Fitzgerald veröffentlicht seinen Roman „Der große Gatsby".`,
      `Nach dem Tod von Friedrich Ebert wird Paul von Hindenburg zum Reichspräsidenten gewählt.`
    ]
  },

  {
    year: 1926,
    hints: [
      `Robert Goddard startet in Massachusetts die erste Rakete mit Flüssigtreibstoff.`,
      `Aus der Fusion von Deutscher Aero Lloyd und Junkers Luftverkehr entsteht in Berlin die Deutsche Luft Hansa mit dem Kranich als Logo.`,
      `Deutschland wird in den Völkerbund aufgenommen.`,
      `In London wird Prinzessin Elizabeth geboren, die spätere Königin Elizabeth II.`
    ]
  },

  {
    year: 1936,
    hints: [
      `Die BBC startet im Londoner Alexandra Palace den weltweit ersten regelmäßigen hochauflösenden Fernsehdienst.`,
      `Ein Militärputsch gegen die Republik löst in Spanien einen Bürgerkrieg aus.`,
      `Der britische König Edward VIII. dankt ab, um die geschiedene Amerikanerin Wallis Simpson heiraten zu können.`,
      `Jesse Owens gewinnt bei den Olympischen Sommerspielen in Berlin vier Goldmedaillen.`
    ]
  },

  {
    year: 1946,
    hints: [
      `In den USA wird ENIAC öffentlich vorgestellt, einer der ersten elektronischen Universalrechner.`,
      `Winston Churchill spricht in Fulton (Missouri) vom „Eisernen Vorhang", der sich quer durch Europa gesenkt habe.`,
      `In Paris präsentiert Louis Réard einen gewagten Zweiteiler und benennt ihn nach einem Atoll im Pazifik: den Bikini.`,
      `Im Nürnberger Prozess gegen die Hauptkriegsverbrecher werden die Urteile verkündet.`
    ]
  },

  {
    year: 1951,
    hints: [
      `J. D. Salinger veröffentlicht den Roman „Der Fänger im Roggen".`,
      `Sechs Staaten, darunter die Bundesrepublik und Frankreich, unterzeichnen in Paris den Vertrag über die Montanunion (EGKS).`,
      `In Karlsruhe nimmt das Bundesverfassungsgericht seine Arbeit auf.`,
      `In West-Berlin finden die ersten Internationalen Filmfestspiele statt, eröffnet mit Hitchcocks „Rebecca": die erste Berlinale.`
    ]
  },

  {
    year: 1976,
    hints: [
      `Die Raumsonde Viking 1 landet als erste US-Sonde erfolgreich auf dem Mars.`,
      `Steve Jobs, Steve Wozniak und Ronald Wayne gründen in Kalifornien die Firma Apple.`,
      `Nach einem Konzert in Köln bürgert die DDR den Liedermacher Wolf Biermann aus.`,
      `Die 14-jährige Nadia Comăneci turnt bei den Olympischen Spielen in Montreal als Erste die perfekte 10,0.`
    ]
  },

  {
    year: 1978,
    hints: [
      `In Italien entführen die Roten Brigaden den früheren Ministerpräsidenten Aldo Moro und ermorden ihn nach 55 Tagen Geiselhaft.`,
      `In England kommt Louise Brown zur Welt, das erste „Retortenbaby" der Welt.`,
      `Sigmund Jähn fliegt als erster Deutscher ins All.`,
      `Im „Drei-Päpste-Jahr" wird mit Karol Wojtyła erstmals ein Pole zum Papst gewählt: Johannes Paul II.`
    ]
  }

];

// Node.js export (ignored by browsers)
if (typeof module !== 'undefined' && module.exports) module.exports = { PUZZLES };
