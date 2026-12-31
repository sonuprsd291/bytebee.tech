<?php
/**
 * Keep page-builder plugins from changing this theme while they are still
 * installed (for example during Live Preview, before they are deactivated).
 */
defined( 'ABSPATH' ) || exit;

/** Our own template for the current request, ignoring any builder template. */
function bytebee_own_template() {
	$map = array();
	if ( is_front_page() ) {
		$map[] = 'front-page.php';
	}
	if ( is_page( 'gadgets' ) ) {
		$map[] = 'page-gadgets.php';
	}
	if ( is_404() ) {
		$map[] = '404.php';
	} elseif ( is_singular( 'post' ) || is_attachment() ) {
		$map[] = 'single.php';
	} elseif ( is_page() ) {
		$map[] = 'page.php';
	}
	$map[] = 'index.php';
	return locate_template( $map );
}

add_filter( 'template_include', function ( $template ) {
	$dir = wp_normalize_path( get_template_directory() );
	if ( is_front_page() || is_page( 'gadgets' ) || 0 !== strpos( wp_normalize_path( (string) $template ), $dir ) ) {
		$own = bytebee_own_template();
		if ( $own ) {
			$template = $own;
		}
	}
	// Stop Elementor Pro from swapping in its own header and footer.
	remove_all_actions( 'get_header' );
	remove_all_actions( 'get_footer' );
	return $template;
}, PHP_INT_MAX );

/** Drop builder CSS/JS on the front end; the theme styles everything itself. */
function bytebee_drop_builder_assets() {
	if ( is_admin() ) {
		return;
	}
	$needles = array( '/plugins/elementor', '/uploads/elementor/', '/plugins/unlimited-elements', '/plugins/metform', '/plugins/elementskit', '/plugins/hostinger-reach/', '/plugins/wp-automatic/' ); // The last two add a form script and styles that no page here uses.
	foreach ( array( wp_styles(), wp_scripts() ) as $deps ) {
		foreach ( (array) $deps->queue as $handle ) {
			$src = isset( $deps->registered[ $handle ] ) ? (string) $deps->registered[ $handle ]->src : '';
			$hit = 0 === strpos( $handle, 'elementor' ) || 0 === strpos( $handle, 'e-' ) || 0 === strpos( $handle, 'uc_' );
			foreach ( $needles as $n ) {
				$hit = $hit || false !== strpos( $src, $n );
			}
			if ( $hit ) {
				$deps instanceof WP_Styles ? wp_dequeue_style( $handle ) : wp_dequeue_script( $handle );
			}
		}
	}
}
add_action( 'wp_enqueue_scripts', 'bytebee_drop_builder_assets', PHP_INT_MAX );
add_action( 'wp_print_styles', 'bytebee_drop_builder_assets', 0 );
add_action( 'wp_print_footer_scripts', 'bytebee_drop_builder_assets', 0 );
