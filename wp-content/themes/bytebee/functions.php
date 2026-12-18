<?php
/**
 * ByteBee theme setup. Self-contained: needs no plugins.
 */

defined( 'ABSPATH' ) || exit;

define( 'BYTEBEE_VERSION', '1.0.0' );

require get_template_directory() . '/inc/template-tags.php';
require get_template_directory() . '/inc/seo.php';
require get_template_directory() . '/inc/customizer.php';

add_action( 'after_setup_theme', function () {
	load_theme_textdomain( 'bytebee', get_template_directory() . '/languages' );
	add_theme_support( 'title-tag' );
	add_theme_support( 'post-thumbnails' );
	add_theme_support( 'automatic-feed-links' );
	add_theme_support( 'responsive-embeds' );
	add_theme_support( 'align-wide' );
	add_theme_support( 'wp-block-styles' );
	add_theme_support( 'html5', array( 'search-form', 'comment-form', 'comment-list', 'gallery', 'caption', 'style', 'script', 'navigation-widgets' ) );
	add_theme_support( 'custom-logo', array( 'height' => 72, 'width' => 72, 'flex-height' => true, 'flex-width' => true ) );

	add_image_size( 'bytebee-card', 640, 400, true );
	add_image_size( 'bytebee-lead', 1280, 720, true );

	register_nav_menus( array(
		'primary' => __( 'Primary menu', 'bytebee' ),
		'footer'  => __( 'Footer menu', 'bytebee' ),
	) );
} );

add_action( 'wp_enqueue_scripts', function () {
	$css = get_stylesheet_directory() . '/style.css';
	wp_enqueue_style( 'bytebee', get_stylesheet_uri(), array(), file_exists( $css ) ? (string) filemtime( $css ) : BYTEBEE_VERSION );
	if ( is_singular() && comments_open() && get_option( 'thread_comments' ) ) {
		wp_enqueue_script( 'comment-reply' );
	}
} );

/* Tiny inline script for the mobile menu; no file, no dependency. */
add_action( 'wp_footer', function () {
	echo "<script>document.querySelectorAll('.nav-toggle').forEach(function(b){b.addEventListener('click',function(){var h=b.closest('.site-header');var o=h.classList.toggle('open');b.setAttribute('aria-expanded',o)})});</script>\n";
}, 99 );

/* Trim front-end weight. */
add_action( 'init', function () {
	remove_action( 'wp_head', 'print_emoji_detection_script', 7 );
	remove_action( 'wp_print_styles', 'print_emoji_styles' );
	remove_action( 'wp_head', 'wp_generator' );
	remove_action( 'wp_head', 'wlwmanifest_link' );
	remove_action( 'wp_head', 'rsd_link' );
} );

add_filter( 'excerpt_length', function () { return 28; } );
add_filter( 'excerpt_more', function () { return '…'; } );

/*
 * Always render the Home and Gadgets pages with this theme's templates,
 * even if a page builder still has its own template assigned to them.
 */
add_filter( 'template_include', function ( $template ) {
	if ( is_front_page() ) {
		$t = locate_template( 'front-page.php' );
		return $t ? $t : $template;
	}
	if ( is_page( 'gadgets' ) ) {
		$t = locate_template( 'page-gadgets.php' );
		return $t ? $t : $template;
	}
	return $template;
}, 9999 );

/* Show 12 posts on archives so grids fill evenly. */
add_action( 'pre_get_posts', function ( $q ) {
	if ( ! is_admin() && $q->is_main_query() && ( $q->is_archive() || $q->is_search() || $q->is_home() ) ) {
		$q->set( 'posts_per_page', 12 );
	}
} );
