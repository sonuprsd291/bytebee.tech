<?php
/* Temporary, administrators only, read-only: does anything still use WordPress Automatic or Template Kit Import? */
defined( 'ABSPATH' ) || exit;
add_action( 'rest_api_init', function () {
	register_rest_route( 'bytebee/v1', '/plugin-check', array(
		'methods'             => 'GET',
		'permission_callback' => function () { return current_user_can( 'activate_plugins' ); },
		'callback'            => function () {
			global $wpdb;
			$cron = array();
			foreach ( (array) _get_cron_array() as $at => $hooks ) {
				foreach ( array_keys( (array) $hooks ) as $hook ) {
					if ( preg_match( '/automatic|template.?kit|envato/i', $hook ) ) { $cron[] = array( $hook, gmdate( 'c', $at ) ); }
				}
			}
			return array(
				'types'     => $wpdb->get_results( "SELECT post_type, post_status, COUNT(*) n, MAX(post_modified) last FROM {$wpdb->posts} GROUP BY post_type, post_status" ),
				'campaigns' => $wpdb->get_results( "SELECT ID, post_title, post_status, post_date, post_modified FROM {$wpdb->posts} WHERE post_type LIKE '%automatic%' LIMIT 50" ),
				'meta'      => $wpdb->get_results( "SELECT pm.meta_key, p.post_type, p.post_status, COUNT(*) n, MAX(p.post_date) last FROM {$wpdb->postmeta} pm JOIN {$wpdb->posts} p ON p.ID = pm.post_id WHERE pm.meta_key LIKE '%automatic%' OR pm.meta_key LIKE '%envato%' OR pm.meta_key LIKE '%template_kit%' GROUP BY pm.meta_key, p.post_type, p.post_status LIMIT 80" ),
				'tables'    => $wpdb->get_col( "SHOW TABLES LIKE '%automatic%'" ),
				'camps'     => $wpdb->get_var( "SHOW TABLES LIKE '{$wpdb->prefix}automatic_camps'" ) ? $wpdb->get_results( "SELECT camp_id, camp_name, camp_type, camp_post_status FROM {$wpdb->prefix}automatic_camps LIMIT 50" ) : null,
				'cron'      => $cron,
			);
		},
	) );
} );
