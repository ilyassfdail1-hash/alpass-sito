<?php
/* al pass! — la pagina con i numeri del sito. Si apre con una parola d'ordine.
   Il file numeri-chiave.php contiene solo la sua impronta: <?php return 'impronta di password_hash'; */
declare(strict_types=1);
header('X-Robots-Tag: noindex, nofollow'); header('Cache-Control: no-store'); header('Referrer-Policy: no-referrer');
header("Content-Security-Policy: default-src 'self'; style-src 'self' 'unsafe-inline'; script-src 'none'; object-src 'none'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"); header('X-Content-Type-Options: nosniff'); header_remove('X-Powered-By');
$impronta = is_file(__DIR__ . '/numeri-chiave.php') ? include __DIR__ . '/numeri-chiave.php' : '';
$parola = $_POST['parola'] ?? '';
session_set_cookie_params(['path' => '/numeri.php', 'httponly' => true, 'samesite' => 'Strict', 'secure' => PHP_SAPI !== 'cli-server']);
session_name('numeri'); session_start();

// dopo dieci parole sbagliate la porta resta chiusa per un quarto d'ora
$registro = __DIR__ . '/numeri-dati/errori.php';
// la cartella serve già alla prima parola sbagliata: senza, gli errori non si contano e i tentativi non finiscono mai
if (!is_dir(dirname($registro))) @mkdir(dirname($registro), 0755);
if (is_dir(dirname($registro)) && !is_file(dirname($registro) . '/.htaccess')) @file_put_contents(dirname($registro) . '/.htaccess', "Require all denied\n");
// il registro resta chiuso a chiave dalla lettura alla scrittura: così anche tanti tentativi insieme contano uno per uno
$bloccato = false;
if (is_string($parola) && $parola !== '' && is_string($impronta) && $impronta !== '') {
  $f = @fopen($registro, 'c+');
  if (!$f || !flock($f, LOCK_EX)) $bloccato = true;
  else {
    $righe = explode("\n", (string) stream_get_contents($f));
    $errori = array_filter(array_map('intval', array_slice($righe, 1)), fn($t) => $t > time() - 900);
    $bloccato = count($errori) >= 10;
    if (!$bloccato && password_verify($parola, $impronta)) { session_regenerate_id(true); $_SESSION['aperto'] = $impronta; }
    elseif (!$bloccato) {
      $errori[] = time();
      rewind($f); ftruncate($f, 0); fwrite($f, "<?php exit; ?>\n" . implode("\n", $errori) . "\n"); fflush($f);
    }
    flock($f, LOCK_UN);
  }
  if ($f) fclose($f);
}
$aperto = $impronta !== '' && ($_SESSION['aperto'] ?? null) === $impronta;
$giorni = (int) ($_POST['giorni'] ?? 30); if (!in_array($giorni, [7, 30, 90], true)) $giorni = 30;

$somma = []; $fonti = []; $primo = null;
if ($aperto) {
  $oggi = new DateTime('today', new DateTimeZone('Europe/Rome'));
  for ($i = 0; $i < $giorni; $i++) {
    $g = (clone $oggi)->modify("-$i day")->format('Y-m-d'); $file = __DIR__ . "/numeri-dati/$g.php";
    if (!is_file($file)) continue; $primo = $g;
    $t = (string) file_get_contents($file); $d = json_decode(substr($t, (int) strpos($t, "\n") + 1), true) ?: [];
    foreach ($d as $e => $per) foreach ($per as $da => $n) {
      $somma[$e] = ($somma[$e] ?? 0) + $n;
      $gruppo = strpos($e, 'guida-') === 0 ? 'guide' : $e;
      if (in_array($gruppo, ['visita', 'guide', 'voto-finito', 'modulo-inviato'], true)) $fonti[$da][$gruppo] = ($fonti[$da][$gruppo] ?? 0) + $n;
    }
  }
}
$v = fn(string $e): int => $somma[$e] ?? 0;
$visite = $v('visita');
$num = fn(int $n): string => number_format($n, 0, ',', '.');
$su100 = fn(int $n): string => $visite ? str_replace('.', ',', (string) round($n / $visite * 100, 1)) . ' ogni 100' : '';
function riga(string $nome, int $n, int $max, string $nota): void {
  $l = $max ? min(100, round($n / $max * 100, 1)) : 0;
  echo "<li><span>$nome</span><b>" . number_format($n, 0, ',', '.') . "</b><i><u style=\"width:$l%\"></u></i><small>$nota</small></li>";
}
$nomi = ['diretto' => 'Link diretto', 'instagram' => 'Instagram', 'facebook' => 'Facebook', 'google' => 'Google', 'whatsapp' => 'WhatsApp', 'volantino' => 'Volantino',
  'biglietto' => 'Biglietto da visita', 'partner' => 'Partner', 'email' => 'E-mail', 'altro' => 'Altri siti', 'interno' => 'Altre nostre pagine'];
?><!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>I numeri del sito · al pass!</title>
<style>
@font-face{font-family:"Bricolage Grotesque";src:url(fonts/bricolage.woff2) format("woff2");font-weight:200 800;font-stretch:75% 100%}
*{box-sizing:border-box}body{margin:0;background:#F4F5F7;color:#0E0F12;font:400 18px/1.45 "Bricolage Grotesque",Arial,sans-serif}main{max-width:760px;margin:0 auto;padding:40px 20px 80px}
h1,h2{font-stretch:75%;font-weight:800;line-height:.95;letter-spacing:-.02em;margin:0}h1{font-size:52px}h2{font-size:32px;margin:56px 0 14px}p{max-width:56ch}
form{display:flex;flex-wrap:wrap;gap:10px;margin:28px 0}input,button{font:inherit;min-height:52px;border-radius:10px;padding:0 16px}input{border:2px solid #0E0F12;flex:1;min-width:0;background:#fff}button{border:2px solid #0E0F12;background:none;font-weight:700;cursor:pointer}button.su{background:#0E0F12;color:#fff}
ul{list-style:none;margin:0;padding:0}li{display:grid;grid-template-columns:1fr auto;gap:2px 16px;padding:14px 0;border-top:1px solid #C9CED6}li b{font-size:26px;line-height:1;font-stretch:80%}li i{grid-column:1/-1;height:10px;background:#E1E4EA;border-radius:5px;overflow:hidden}li u{display:block;height:100%;background:#2B3F95}li small{grid-column:1/-1;color:#565B66;font-size:15px}
table{width:100%;border-collapse:collapse}td,th{text-align:right;padding:12px 0 12px 8px;border-top:1px solid #C9CED6}td:first-child,th:first-child{text-align:left;padding-left:0}th{font-weight:400;color:#565B66;border:0;font-size:15px}
</style></head><body><main>
<h1>I numeri del sito</h1>
<?php if (!$aperto): ?>
<form method="post"><input type="password" name="parola" aria-label="Parola d'ordine" placeholder="Parola d'ordine" autocomplete="current-password" autofocus><button class="su">Apri</button></form>
<?php if ($impronta === '') echo '<p>Manca il file numeri-chiave.php.</p>'; elseif ($bloccato) echo '<p>Troppi tentativi. Riprova tra un quarto d’ora.</p>'; elseif ($parola !== '') echo '<p>La parola d’ordine non è giusta.</p>'; ?>
<?php else: ?>
<form method="post"><?php foreach ([7, 30, 90] as $g) echo '<button name="giorni" value="' . $g . '"' . ($g === $giorni ? ' class="su"' : '') . ">$g giorni</button>"; ?></form>
<?php if (!$somma): ?><p>Ancora nessuna visita in questi giorni.</p><?php else: ?>
<h2>La strada fino alla richiesta</h2>
<ul><?php
riga('Visite alla pagina principale', $visite, $visite, 'Ogni apertura della pagina. Chi torna due volte conta due.');
riga('Ha cominciato il voto', $v('voto-iniziato'), $visite, $su100($v('voto-iniziato')));
riga('Ha finito il voto', $v('voto-finito'), $visite, $su100($v('voto-finito')));
riga('Ha cominciato a scrivere nel modulo', $v('modulo-iniziato'), $visite, $su100($v('modulo-iniziato')));
riga('Ha mandato la richiesta', $v('modulo-inviato'), $visite, $su100($v('modulo-inviato')));
?></ul>
<p>Il passaggio dove il numero crolla è il primo da sistemare. Sotto le 100 visite i numeri ballano: aspetta prima di cambiare qualcosa.</p>
<h2>Da dove arrivano</h2>
<table><tr><th>Da</th><th>Visite</th><th>Guide</th><th>Voti</th><th>Richieste</th></tr><?php
uasort($fonti, fn($a, $b) => ($b['visita'] ?? 0) + ($b['guide'] ?? 0) <=> ($a['visita'] ?? 0) + ($a['guide'] ?? 0));
foreach ($fonti as $da => $x) echo '<tr><td>' . ($nomi[$da] ?? 'Altro') . '</td><td>' . $num($x['visita'] ?? 0) . '</td><td>' . $num($x['guide'] ?? 0) . '</td><td>' . $num($x['voto-finito'] ?? 0) . '</td><td>' . $num($x['modulo-inviato'] ?? 0) . '</td></tr>';
?></table>
<h2>Fin dove leggono</h2>
<ul><?php foreach (['storia-meta' => 'Metà della storia', 'storia-fine' => 'Fine della storia', 'visto-metodo' => 'Che cosa facciamo', 'visto-cucina' => 'L’app, sulla pagina principale', 'visto-conto' => 'Il conto con un tuo piatto', 'piatto' => 'Ha provato il conto', 'visto-prezzi' => 'I prezzi', 'visto-chef' => 'Lo chef', 'visto-guide' => 'Le guide', 'visto-domande' => 'Le domande', 'visto-contatto' => 'Il modulo'] as $e => $n) riga($n, $v($e), $visite, $su100($v($e))); ?></ul>
<h2>Le altre pagine</h2>
<ul><?php $g = ['pagina-app' => 'Pagina dell’app', 'pagina-voto' => 'Voto del locale', 'guida-food-cost' => 'Calcolo del food cost', 'guida-scheda' => 'Scheda Google', 'guida-recensioni' => 'Rispondere alle recensioni']; $alto = max(1, ...array_map($v, array_keys($g)));
foreach ($g as $e => $n) riga($n, $v($e), $alto, $e === 'guida-food-cost' ? $num($v('calcolo')) . ($v('calcolo') === 1 ? ' ha' : ' hanno') . ' provato il calcolo' : ($v($e) === 1 ? 'apertura' : 'aperture')); ?></ul>
<h2>Altri contatti</h2>
<ul><?php riga('Ha toccato il numero di telefono', $v('telefono'), $visite, $su100($v('telefono'))); riga('Ha toccato WhatsApp', $v('whatsapp'), $visite, $su100($v('whatsapp'))); riga('Ha toccato l’e-mail', $v('email'), $visite, $su100($v('email'))); ?></ul>
<p>Si conta dal <?= implode('/', array_reverse(explode('-', (string) $primo))) ?>. Nessun nome, nessun indirizzo: solo somme.</p>
<?php endif; endif; ?>
</main></body></html>
