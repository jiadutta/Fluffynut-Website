<?php
/**
 * Loads the FluffyNut CRM plugin automatically in the local Compose stack.
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }

$plugin = WP_PLUGIN_DIR . '/fluffynut-crm/fluffynut-crm.php';
if ( file_exists( $plugin ) ) {
	require_once $plugin;
}
