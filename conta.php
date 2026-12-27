<?php
/* al pass! — il contatore del sito.
   Somma +1 a un numero del giorno. Non salva indirizzo IP, browser, orario né niente che riconosca chi visita.
   Si legge da numeri.php. Spiegazione in strumenti/MISURA.md. */
declare(strict_types=1);
http_response_code(204);
header('Cache-Control: no-store'); header_remove('X-Powered-By');

const EVENTI = ['visita', 'storia-meta', 'storia-fine', 'visto-metodo', 'visto-cucina', 'visto-conto', 'visto-prezzi', 'visto-chef', 'visto-guide', 'visto-domande', 'visto-contatto',
  'piatto', 'voto-iniziato', 'voto-finito', 'modulo-iniziato', 'modulo-inviato', 'telefono', 'whatsapp', 'email',
  'pagina-app', 'pagina-voto', 'guida-food-cost', 'guida-scheda', 'guida-recensioni', 'calcolo'];
const FONTI = ['diretto', 'instagram', 'facebook', 'google', 'whatsapp', 'volantino', 'biglietto', 'partner', 'email', 'altro', 'interno'];
const TETTO = 20000; // per evento e per giorno: oltre, qualcuno sta giocando con il contatore

$evento = $_POST['e'] ?? '';
$fonte = $_POST['da'] ?? '';
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST' || !is_string($evento) || !is_string($fonte)
  || !in_array($evento, EVENTI, true) || !in_array($fonte, FONTI, true)) exit;

// si conta solo quello che arriva dalle nostre pagine, e non i programmi che leggono i siti
$origine = parse_url($_SERVER['HTTP_ORIGIN'] ?? $_SERVER['HTTP_REFERER'] ?? '', PHP_URL_HOST) ?: '';
if (PHP_SAPI !== 'cli-server' && !preg_match('/(^|\.)alpass\.it$/', $origine)) exit;
if (preg_match('/bot|crawl|spider|slurp|preview|headless|lighthouse|curl|wget|python/i', $_SERVER['HTTP_USER_AGENT'] ?? 'bot')) exit;

$cartella = __DIR__ . '/numeri-dati';
if (!is_dir($cartella) && !@mkdir($cartella, 0755) && !is_dir($cartella)) exit;
if (!is_file("$cartella/.htaccess")) @file_put_contents("$cartella/.htaccess", "Require all denied\n");

// un file al giorno; finisce in .php e comincia con «exit», così non si legge da fuori nemmeno senza .htaccess
$oggi = (new DateTime('now', new DateTimeZone('Europe/Rome')))->format('Y-m-d');
$f = @fopen("$cartella/$oggi.php", 'c+');
if (!$f || !flock($f, LOCK_EX)) exit;
$testo = (string) stream_get_contents($f);
$dati = json_decode(substr($testo, (int) strpos($testo, "\n") + 1), true) ?: [];
$n = $dati[$evento][$fonte] ?? 0;
if ($n < TETTO) {
  $dati[$evento][$fonte] = $n + 1;
  rewind($f); ftruncate($f, 0);
  fwrite($f, "<?php exit; ?>\n" . json_encode($dati));
  fflush($f);
}
flock($f, LOCK_UN); fclose($f);
