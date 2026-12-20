import type { TrendingItem } from "./Trending";

// Hardcoded from one Gemini run over Swedish news RSS (2026-12-20).
// Replaced by D1 in a later slice.
const trendingItems: TrendingItem[] = [
  {
    word: "vintermygga",
    reason:
      "En sällsynt stickmygga har hittats på Gotland för allra första gången i Sverige.",
    url: "https://www.svt.se/nyheter/lokalt/ost/sallsynt-mygga-hittad-pa-gotland-forsta-exemplaret-i-sverige",
    source: "SVT",
  },
  {
    word: "mikroadvent",
    reason:
      "Sveriges kanske minsta lysande adventsljusstake på fyra millimeter finns i en minibostad i Ljungby.",
    url: "https://www.svt.se/nyheter/lokalt/smaland/har-ar-sveriges-minsta-lysande-adventsljusstake",
    source: "SVT",
  },
  {
    word: "möbelmaraton",
    reason:
      "En svensk löpare vann en udda maratonutmaning som avgjordes på 34 varv inne i ett möbelvaruhus.",
    url: "https://www.svt.se/nyheter/lokalt/vast/marcus-vann-udda-maratonutmaningen-inne-pa-ikea",
    source: "SVT",
  },
  {
    word: "låtsasjackpott",
    reason:
      "Konsumentverket ska granska nätcasinoinfluerare som uppges spela för låtsaspengar inför sin publik.",
    url: "https://www.svt.se/nyheter/lokalt/skane/konsumentverket-ska-granska-casinoinfluencers",
    source: "SVT",
  },
  {
    word: "yxfaktura",
    reason:
      "Höga elpriser sätter hård press på yxtillverkningen i Norrköping efter en elräkning på 197 000 kronor.",
    url: "https://www.svt.se/nyheter/lokalt/ost/hoga-elpriser-drabbar-yxtillverkningen-i-norrkoping",
    source: "SVT",
  },
  {
    word: "slaskjul",
    reason:
      "Prognoserna pekar på grått, ovanligt varmt och regnigt väder i södra Sverige under julveckan.",
    url: "https://www.svd.se/a/8PBjww/har-blir-det-en-vit-jul-ovanligt-varmt?utm_medium=rss",
    source: "SvD",
  },
  {
    word: "skattesynvilla",
    reason:
      "Trots en procentuell sänkning av elskatten landar summan ändå på samma nivå som tidigare.",
    url: "https://www.svt.se/nyheter/inrikes/elskatten-sanktes-med-20-procent-darfor-ligger-den-pa-samma-summa",
    source: "SVT",
  },
  {
    word: "bussgrotta",
    reason:
      "Den nya bussterminalen vid Slussen, insprängd i Katarinaberget för 6,3 miljarder kronor, står redo att öppna.",
    url: "https://www.dn.se/sverige/nu-kan-du-titta-in-i-den-nya-bussterminalen-vid-slussen/",
    source: "DN",
  },
  {
    word: "puddingranson",
    reason:
      "Kommunen i Eksjö beslutar att äldre på boenden ska få efterrätt fem dagar i veckan i stället för sju.",
    url: "https://www.svt.se/nyheter/lokalt/jonkoping/efterratten-for-aldre-dras-in-i-eksjo-det-ar-bedrovligt",
    source: "SVT",
  },
  {
    word: "paketpropp",
    reason:
      "Julhandeln överbelastar postombuden som varje dag får in långt fler paket än det finns boxar.",
    url: "https://www.svt.se/nyheter/lokalt/varmland/julhandeln-overbelastar-postombuden-i-lanet",
    source: "SVT",
  },
  {
    word: "hjulklapp",
    reason:
      "Flera moderna bilmodeller bjuder på inbyggda överraskningar och praktiska finesser inför vintern.",
    url: "https://www.dn.se/motor/har-ar-bilarna-med-dolda-julklappar/",
    source: "DN",
  },
  {
    word: "tvålpaus",
    reason:
      "Efter ett sekel av strikt renlighetskultur verkar svenskarna ha fått ett mer avslappnat förhållande till smuts.",
    url: "https://www.dn.se/kultur/maja-larsson-efter-hundra-ar-av-renlighet-nu-omfamnar-svenskarna-smutsen/",
    source: "DN",
  },
  {
    word: "jordtrött",
    reason:
      "Efter åtta månader i rymden tycker en återvändande astronaut att gravitationen på jorden är överskattad.",
    url: "https://www.dn.se/varlden/astronauten-jessica-meir-jag-ar-lyckligare-i-rymden/",
    source: "DN",
  },
  {
    word: "paraplyslalom",
    reason:
      "En svensk utförsåkare körde ur i regnkaoset och gled ned för storslalombacken med ett paraply i handen.",
    url: "https://www.svt.se/sport/alpint/william-hansson-korde-ur-i-regnkaoset-rejalt-med-regn",
    source: "SVT",
  },
  {
    word: "termoshockey",
    reason:
      "Närmare 18 000 åskådare samlades i Tierp för att se årets stora utomhusmatch i ishockey.",
    url: "https://www.dn.se/sport/trots-trafikkaoset-17-890-sag-utomhusmatchen/",
    source: "DN",
  },
  {
    word: "skidfluencer",
    reason:
      "Svenska längdskidstjärnor förväntas inte bara tävla utan även sälja sig själva och sporten i sociala medier.",
    url: "https://www.dn.se/sport/naket-och-personligt-sa-saljer-svenska-stjarnorna-skidakning/",
    source: "DN",
  },
  {
    word: "tomtebluff",
    reason:
      "Ett europeiskt nätverk varnar allmänheten för falsk information kopplad till julen som sprids på nätet.",
    url: "https://www.sverigesradio.se/artikel/9361302",
    source: "SR",
  },
  {
    word: "mytsnuva",
    reason:
      "En virolog reder ut en lyssnarfråga om huruvida män verkligen blir svårare förkylda än kvinnor.",
    url: "https://www.sverigesradio.se/artikel/9368819",
    source: "SR",
  },
  {
    word: "glöggkarantän",
    reason:
      "Experter svarar på om man bör undvika glöggmingel för att slippa bli sjuk lagom till jul.",
    url: "https://www.sverigesradio.se/artikel/9368811",
    source: "SR",
  },
  {
    word: "börstomte",
    reason:
      "Marknadsbedömare tvivlar på att svenska börsen får något klassiskt tomterally i år.",
    url: "https://www.dn.se/ekonomi/jag-tror-inte-att-det-blir-nagot-tomterally-i-sverige/",
    source: "DN",
  },
  {
    word: "lokbumerang",
    reason:
      "Trafikverket sålde sin gamla snöslunga för 150 000 kronor och hyrde sedan tillbaka den för nästan fem miljoner.",
    url: "https://www.dn.se/ekonomi/trafikverket-salde-lok-for-150-000-hyrdes-tillbaka-for-fem-miljoner/",
    source: "DN",
  },
  {
    word: "bjällertrött",
    reason:
      "En kulturkrönika beskriver jakten på uthärdliga jullåtar för den som tröttnat på varuhusens julmusik.",
    url: "https://www.dn.se/kultur/jessica-jag-drommer-om-en-julmusikfri-jul/",
    source: "DN",
  },
  {
    word: "gammeljuliska",
    reason:
      "En språkkrönika uppmärksammar alla ålderdomliga verbformer som vädras i våra julsånger varje december.",
    url: "https://www.dn.se/kultur/anders-svensson-under-julen-vadras-sprakets-alderdomligheter/",
    source: "DN",
  },
  {
    word: "nissebiologi",
    reason:
      "En vetenskapsredaktör svarar på frågan om varför det inte finns några pyttesmå tomtenissar på riktigt.",
    url: "https://www.dn.se/varlden/dumma-fragan-varfor-finns-det-inga-tomtenissar/",
    source: "DN",
  },
  {
    word: "julbordsveto",
    reason:
      "Det väcker starka känslor när någon försöker ta bort eller lägga till nya rätter på det traditionella julbordet.",
    url: "https://www.dn.se/kultur/ekg-nej-dar-la-jag-in-mitt-veto-for-julbordet/",
    source: "DN",
  },
  {
    word: "krukprimadonna",
    reason:
      "Experter tipsar om vilka strikta ritualer som krävs för att få den känsliga julstjärnan att blomma om nästa år.",
    url: "https://www.dn.se/sverige/experten-sa-far-du-julstjarnan-att-blomma-om-nasta-jul/",
    source: "DN",
  },
  {
    word: "kalkylbladskrog",
    reason:
      "En ny grillkrog får kritik för att middagsbeställningen känns administrativ och gästerna själva får göra jobbet.",
    url: "https://www.dn.se/kultur/emberlin-pa-stjarnkockens-lyxkrog-far-gasterna-gora-jobbet-sjalva/",
    source: "DN",
  },
  {
    word: "ai-lurad",
    reason:
      "En reporter lyckades få en AI-modell att rekommendera en helt påhittad e-handelsbutik.",
    url: "https://www.svd.se/a/qORL9o/min-fejkade-e-handel-rekommenderades-av-ai?utm_medium=rss",
    source: "SvD",
  },
  {
    word: "fågelbordskupp",
    reason:
      "En akrobatisk tjuv i Mölndal fångades på film när den hängde upp och ner och länsade fågelmaten.",
    url: "https://www.expressen.se/tv/nyheter/sverige/akrobatiska-stolden-hanger-upp-och-ner-och-lansar-fagelmaten",
    source: "Expressen",
  },
  {
    word: "klickbaksmälla",
    reason:
      "En ny studie visar att över 40 procent av unga julhandlar över sin ekonomiska förmåga.",
    url: "https://www.expressen.se/nyheter/sverige/unga-spranger-budgeten--koppress-underjulhandeln/",
    source: "Expressen",
  },
];

export default trendingItems;
