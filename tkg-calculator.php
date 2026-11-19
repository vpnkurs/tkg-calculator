<?php
/**
 * Plugin Name: TKG Calculator
 * Description: Калькулятор грузоперевозок ТК «Грузовоз». Шорткод [tkg_calculator]. Тарифы — «Настройки → Калькулятор». Обновления — из релизов GitHub vpnkurs/tkg-calculator.
 * Version: 1.0.1
 * Author: КУРС
 * Requires PHP: 7.4
 * Update URI: https://github.com/vpnkurs/tkg-calculator
 */

if (!defined('ABSPATH')) exit;

define('TKG_CALC_VERSION', '1.0.1');
define('TKG_CALC_FILE', __FILE__);
define('TKG_CALC_DIR', plugin_dir_path(__FILE__));
define('TKG_CALC_URL', plugin_dir_url(__FILE__));
define('TKG_CALC_REPO', 'vpnkurs/tkg-calculator');

/* ---------- Тарифы ---------- */

function tkg_calc_default_tariffs() {
    $json = file_get_contents(TKG_CALC_DIR . 'tariffs.json');
    return $json === false ? '{}' : $json;
}

/** Тарифы из настроек (если заданы и валидны), иначе — tariffs.json из плагина. */
function tkg_calc_tariffs_json() {
    $custom = trim((string) get_option('tkg_calc_tariffs', ''));
    if ($custom !== '' && is_array(json_decode($custom, true))) return $custom;
    return tkg_calc_default_tariffs();
}

/* ---------- Шорткод ---------- */

/* Регистрация на init: в блочной теме шорткод выполняется раньше wp_enqueue_scripts. */
add_action('init', function () {
    wp_register_style('tkg-calc', TKG_CALC_URL . 'assets/calc.css', array(), TKG_CALC_VERSION);
    wp_register_script('tkg-calc', TKG_CALC_URL . 'assets/calc.js', array(), TKG_CALC_VERSION, true);
});

add_shortcode('tkg_calculator', function () {
    wp_enqueue_style('tkg-calc');
    wp_enqueue_script('tkg-calc');
    $key = trim((string) get_option('tkg_calc_dadata_key', ''));

    $tariffs = json_decode(tkg_calc_tariffs_json(), true);
    ob_start();
    if ($key !== '') echo '<script>window.TKG_DD_KEY=' . wp_json_encode($key) . ';</script>';
    echo '<div id="fc-calc" data-version="' . esc_attr(TKG_CALC_VERSION) . '">';
    include TKG_CALC_DIR . 'templates/form.php';
    echo '<script type="application/json" id="fc-tariff">' . wp_json_encode($tariffs, JSON_UNESCAPED_UNICODE) . '</script>';
    echo '</div>';
    return ob_get_clean();
});

/* ---------- Настройки ---------- */

add_action('admin_menu', function () {
    add_options_page('Калькулятор', 'Калькулятор', 'manage_options', 'tkg-calculator', 'tkg_calc_settings_page');
});

add_action('admin_init', function () {
    register_setting('tkg_calc', 'tkg_calc_dadata_key', array('type' => 'string', 'sanitize_callback' => 'sanitize_text_field', 'default' => ''));
    register_setting('tkg_calc', 'tkg_calc_tariffs', array('type' => 'string', 'sanitize_callback' => 'tkg_calc_sanitize_tariffs', 'default' => ''));
});

function tkg_calc_sanitize_tariffs($value) {
    $value = trim((string) $value);
    if ($value === '') return '';
    $data = json_decode(wp_unslash($value), true);
    if (!is_array($data) || empty($data['vehicles'])) {
        add_settings_error('tkg_calc_tariffs', 'bad_json', 'Тарифы не сохранены: JSON некорректен или нет раздела vehicles. Действуют прежние тарифы.');
        return get_option('tkg_calc_tariffs', '');
    }
    return wp_json_encode($data, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
}

function tkg_calc_settings_page() {
    if (!current_user_can('manage_options')) return;
    $custom = (string) get_option('tkg_calc_tariffs', '');
    ?>
    <div class="wrap">
      <h1>Калькулятор грузоперевозок <small>v<?php echo esc_html(TKG_CALC_VERSION); ?></small></h1>
      <p>Шорткод для страницы: <code>[tkg_calculator]</code>. Межгород считается, когда адрес погрузки или выгрузки находится вне Москвы и Московской области; если регион не определён — по расстоянию от <code>inter.fromKm</code> км.</p>
      <?php settings_errors('tkg_calc_tariffs'); ?>
      <form method="post" action="options.php">
        <?php settings_fields('tkg_calc'); ?>
        <table class="form-table" role="presentation">
          <tr><th scope="row"><label for="tkg_calc_dadata_key">Ключ DaData (подсказки адресов)</label></th>
            <td><input type="text" class="regular-text" id="tkg_calc_dadata_key" name="tkg_calc_dadata_key" value="<?php echo esc_attr(get_option('tkg_calc_dadata_key', '')); ?>">
            <p class="description">Публичный API-ключ. Пусто — подсказки через Photon (OpenStreetMap).</p></td></tr>
          <tr><th scope="row"><label for="tkg_calc_tariffs">Тарифы (JSON)</label></th>
            <td><textarea id="tkg_calc_tariffs" name="tkg_calc_tariffs" rows="22" class="large-text code" placeholder="Пусто — тарифы из файла плагина"><?php echo esc_textarea($custom); ?></textarea>
            <p class="description">Пусто — действуют тарифы из <code>tariffs.json</code> плагина (обновляются вместе с версией). Заполненное поле имеет приоритет. Цены — без НДС.</p>
            <details><summary>Тарифы из файла плагина</summary><pre style="max-height:300px;overflow:auto;background:#f6f7f7;padding:8px"><?php echo esc_html(tkg_calc_default_tariffs()); ?></pre></details></td></tr>
        </table>
        <?php submit_button(); ?>
      </form>
    </div>
    <?php
}

add_filter('plugin_action_links_' . plugin_basename(__FILE__), function ($links) {
    array_unshift($links, '<a href="' . esc_url(admin_url('options-general.php?page=tkg-calculator')) . '">Настройки</a>');
    return $links;
});

/* ---------- Обновления из GitHub ---------- */
/* Источник 1: последний релиз (тег vX.Y.Z + приложенный tkg-calculator.zip).
 * Источник 2 (если релиза нет): заголовок Version в tkg-calculator.php ветки main + архив ветки.
 * WordPress покажет обновление в «Плагинах»; проверка — раз в 6 часов. */

function tkg_calc_http_get($url) {
    $res = wp_remote_get($url, array('timeout' => 10, 'headers' => array('Accept' => 'application/vnd.github+json', 'User-Agent' => 'tkg-calculator')));
    if (is_wp_error($res) || wp_remote_retrieve_response_code($res) !== 200) return null;
    return wp_remote_retrieve_body($res);
}

function tkg_calc_latest_release($force = false) {
    $cached = get_transient('tkg_calc_release');
    if (!$force && $cached !== false) return $cached;
    $out = array();
    $body = tkg_calc_http_get('https://api.github.com/repos/' . TKG_CALC_REPO . '/releases/latest');
    $j = $body ? json_decode($body, true) : null;
    if (is_array($j) && !empty($j['tag_name'])) {
        $pkg = '';
        foreach ((array) ($j['assets'] ?? array()) as $a) {
            if (($a['name'] ?? '') === 'tkg-calculator.zip') { $pkg = $a['browser_download_url']; break; }
        }
        if ($pkg === '') $pkg = $j['zipball_url'] ?? '';
        $out = array('version' => ltrim($j['tag_name'], 'vV'), 'package' => $pkg, 'url' => $j['html_url'] ?? '', 'notes' => $j['body'] ?? '');
    }
    if (empty($out)) {
        $php = tkg_calc_http_get('https://raw.githubusercontent.com/' . TKG_CALC_REPO . '/main/tkg-calculator.php');
        if ($php && preg_match('/^\s*\*\s*Version:\s*([0-9][0-9.]*)/m', $php, $m)) {
            $notes = (string) tkg_calc_http_get('https://raw.githubusercontent.com/' . TKG_CALC_REPO . '/main/CHANGELOG.md');
            $out = array('version' => $m[1], 'package' => 'https://github.com/' . TKG_CALC_REPO . '/archive/refs/heads/main.zip',
                'url' => 'https://github.com/' . TKG_CALC_REPO, 'notes' => $notes);
        }
    }
    set_transient('tkg_calc_release', $out, 6 * HOUR_IN_SECONDS);
    return $out;
}

add_filter('pre_set_site_transient_update_plugins', function ($transient) {
    if (empty($transient->checked)) return $transient;
    $rel = tkg_calc_latest_release();
    $base = plugin_basename(TKG_CALC_FILE);
    if (!empty($rel['version']) && !empty($rel['package']) && version_compare($rel['version'], TKG_CALC_VERSION, '>')) {
        $transient->response[$base] = (object) array(
            'slug' => 'tkg-calculator', 'plugin' => $base, 'new_version' => $rel['version'],
            'package' => $rel['package'], 'url' => $rel['url'],
        );
    } else {
        $transient->no_update[$base] = (object) array(
            'slug' => 'tkg-calculator', 'plugin' => $base, 'new_version' => TKG_CALC_VERSION, 'package' => '', 'url' => 'https://github.com/' . TKG_CALC_REPO,
        );
    }
    return $transient;
});

add_filter('plugins_api', function ($res, $action, $args) {
    if ($action !== 'plugin_information' || ($args->slug ?? '') !== 'tkg-calculator') return $res;
    $rel = tkg_calc_latest_release();
    return (object) array(
        'name' => 'TKG Calculator', 'slug' => 'tkg-calculator', 'version' => $rel['version'] ?? TKG_CALC_VERSION,
        'author' => 'КУРС', 'homepage' => 'https://github.com/' . TKG_CALC_REPO, 'download_link' => $rel['package'] ?? '',
        'sections' => array('changelog' => nl2br(esc_html($rel['notes'] ?? ''))),
    );
}, 10, 3);

/* Архивы GitHub распаковываются в папку вида tkg-calculator-main/ — переименовываем в tkg-calculator/. */
add_filter('upgrader_source_selection', function ($source, $remote_source, $upgrader, $hook_extra = array()) {
    global $wp_filesystem;
    if (($hook_extra['plugin'] ?? '') !== plugin_basename(TKG_CALC_FILE)) return $source;
    $want = trailingslashit($remote_source) . 'tkg-calculator/';
    if (untrailingslashit($source) === untrailingslashit($want)) return $source;
    if ($wp_filesystem && $wp_filesystem->move($source, $want, true)) return $want;
    return new WP_Error('tkg_calc_rename', 'Не удалось переименовать папку обновления.');
}, 10, 4);

/* Сброс кеша проверки после обновления плагина. */
add_action('upgrader_process_complete', function () { delete_transient('tkg_calc_release'); });
