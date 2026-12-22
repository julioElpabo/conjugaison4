<?php
// Lanceur CLI pour Plesk « Run a PHP script ». Aucun identifiant MySQL requis.
if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}
try {
    $arguments = array_slice($argv, 1);
    if ($arguments !== [] && $arguments !== ['--daily']) {
        throw new RuntimeException('Argument accepté : --daily pour une préparation quotidienne.');
    }
    $daily = $arguments === ['--daily'];
    $filename = dirname(__DIR__) . '/.private/analytics-cron.json';
    $config = json_decode(@file_get_contents($filename) ?: '', true, 512, JSON_THROW_ON_ERROR);
    if (!isset($config['url'], $config['token']) || !preg_match('/^[a-f0-9]{64}$/D', $config['token'])) {
        throw new RuntimeException('Configuration Cron absente ou invalide. Redémarrer normalement l’application Node.js.');
    }
    $parts = parse_url($config['url']);
    if (!$parts || !in_array($parts['scheme'] ?? '', ['http', 'https'], true)
        || ($parts['path'] ?? '') !== '/api/tasks/analytics' || isset($parts['user']) || isset($parts['pass'])) {
        throw new RuntimeException('Adresse de la tâche invalide.');
    }
    if (!extension_loaded('curl')) throw new RuntimeException('L’extension PHP cURL est nécessaire.');
    $deadline = microtime(true) + 300;
    $passes = 0;
    $totals = ['ok' => true, 'busy' => false, 'passes' => 0, 'batches' => 0, 'events' => 0, 'completedDays' => 0, 'moreWork' => false];
    do {
        $request = curl_init($config['url']);
        curl_setopt_array($request, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT => 25,
            CURLOPT_FOLLOWLOCATION => false,
            CURLOPT_HTTPHEADER => ['Authorization: Bearer ' . $config['token'], 'Accept: application/json'],
        ]);
        $body = curl_exec($request);
        $status = curl_getinfo($request, CURLINFO_HTTP_CODE);
        curl_close($request);
        // Ne jamais imprimer l'URL authentifiée, l'en-tête ou une page d'erreur serveur.
        if ($body === false || $status !== 200) throw new RuntimeException('Appel de la tâche en échec (HTTP ' . $status . '). Vérifier les journaux Node.js. Le prochain passage reprendra le calcul.');
        $result = json_decode($body, true, 512, JSON_THROW_ON_ERROR);
        if (($result['ok'] ?? false) !== true) throw new RuntimeException('Réponse inattendue de la tâche.');
        $passes++;
        foreach (['batches', 'events', 'completedDays'] as $key) $totals[$key] += (int) ($result[$key] ?? 0);
        $totals['busy'] = ($result['busy'] ?? false) === true;
        $more = !$totals['busy'] && (int) ($result['batches'] ?? 0) > 0;
        // Garder chaque appel HTTP court ; le lanceur quotidien enchaîne les lots.
        // Réserver 25 secondes pour le dernier appel et borner aussi le nombre d'appels.
    } while ($daily && $more && $passes < 1000 && microtime(true) + 25 < $deadline);
    if ($daily) {
        $totals['passes'] = $passes;
        $totals['moreWork'] = $more;
        echo json_encode($totals, JSON_UNESCAPED_UNICODE) . PHP_EOL;
    } else {
        echo json_encode(array_intersect_key($result, array_flip(['ok', 'busy', 'batches', 'events', 'completedDays'])), JSON_UNESCAPED_UNICODE) . PHP_EOL;
    }
} catch (Throwable $error) {
    fwrite(STDERR, $error instanceof JsonException ? "Configuration ou réponse JSON invalide.\n" : $error->getMessage() . PHP_EOL);
    exit(1);
}
