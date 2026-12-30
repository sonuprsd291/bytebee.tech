<?php
/**
 * News SEO: per-post search fields, breadcrumbs, news sitemap, IndexNow pings
 * and topic introductions. inc/seo.php prints the tags.
 */
defined( 'ABSPATH' ) || exit;

/* IndexNow keys are public by design: search engines read this one at /{key}.txt. */
define( 'BYTEBEE_INDEXNOW_KEY', 'b731662158df521997e68b1ef4edf91e' );

/* ---- Search fields a post can carry, editable through the REST API. ---- */
add_action( 'init', function () {
	foreach ( array( 'bytebee_seo_title', 'bytebee_meta_description', 'bytebee_focus_keyword', 'bytebee_clean_image' ) as $key ) {
		register_post_meta( 'post', $key, array(
			'type'              => 'string',
			'single'            => true,
			'show_in_rest'      => true,
			'sanitize_callback' => 'sanitize_text_field',
			'auth_callback'     => function () { return current_user_can( 'edit_posts' ); },
		) );
	}
} );

add_filter( 'document_title_parts', function ( $parts ) {
	if ( is_single() ) {
		$title = get_post_meta( get_queried_object_id(), 'bytebee_seo_title', true );
		if ( $title ) {
			$parts['title'] = $title;
		}
	}
	return $parts;
} );

/* ---- Breadcrumbs: array of [name, url]. ---- */
function bytebee_breadcrumbs() {
	$trail = array( array( __( 'Home', 'bytebee' ), home_url( '/' ) ) );
	if ( is_single() ) {
		$cat = bytebee_primary_category( get_queried_object_id() );
	} elseif ( is_category() ) {
		$cat = get_queried_object();
	} else {
		return array();
	}
	if ( $cat ) {
		foreach ( array_reverse( get_ancestors( $cat->term_id, 'category' ) ) as $ancestor ) {
			$trail[] = array( get_cat_name( $ancestor ), get_category_link( $ancestor ) );
		}
		$trail[] = array( $cat->name, get_category_link( $cat ) );
	}
	if ( is_single() ) {
		$trail[] = array( wp_strip_all_tags( get_the_title( get_queried_object_id() ) ), get_permalink( get_queried_object_id() ) );
	}
	return $trail;
}

/** Visible trail. The current page is left out because its heading follows straight after. */
function bytebee_breadcrumb_nav() {
	$trail = bytebee_breadcrumbs();
	array_pop( $trail );
	if ( ! $trail ) {
		return '';
	}
	$out = array();
	foreach ( $trail as $crumb ) {
		$out[] = sprintf( '<a href="%s">%s</a>', esc_url( $crumb[1] ), esc_html( $crumb[0] ) );
	}
	return '<nav class="crumbs" aria-label="' . esc_attr__( 'Breadcrumb', 'bytebee' ) . '">' . implode( '<span aria-hidden="true">/</span>', $out ) . '</nav>';
}

/* ---- Topic introductions, used when a category has no description of its own. ---- */
function bytebee_topic_intro( $slug ) {
	$intros = array(
		'news'     => 'Phone launches, price changes and tech news that matter to buyers in India. We separate what brands have confirmed from what is still a leak.',
		'reviews'  => 'Reviews and buying guides for gadgets sold in India, with clear verdicts on who should buy and who should skip.',
		'opinions' => 'Our take on the gadgets, brands and tech decisions people in India are talking about.',
		'tech'     => 'Phones, laptops, chips and AI explained in plain language, with India prices and availability wherever they are known.',
		'android'  => 'Android phones in India: launch dates, expected prices, software updates and buying advice from budget models to flagships.',
		'apple'    => 'iPhone, Mac, iPad and Apple Watch news for India, including prices, offers and software updates.',
		'windows'  => 'Windows updates, laptops and PC tips, with fixes you can follow step by step.',
		'hardware' => 'Chips, batteries, displays and accessories: how they work and what the specifications mean when you buy.',
		'ai'       => 'AI tools and features you can use in India, what they cost and what they do with your data.',
		'internet' => 'Apps, streaming, broadband, UPI and online safety for everyday users in India.',
		'gaming'   => 'Mobile, PC and console gaming news, plus the accessories worth your money.',
	);
	return isset( $intros[ $slug ] ) ? $intros[ $slug ] : '';
}

/* ---- News sitemap at /news-sitemap.xml: posts from the last 48 hours. ---- */
add_action( 'parse_request', function () {
	$path = trim( (string) wp_parse_url( isset( $_SERVER['REQUEST_URI'] ) ? $_SERVER['REQUEST_URI'] : '', PHP_URL_PATH ), '/' );
	if ( BYTEBEE_INDEXNOW_KEY . '.txt' === $path ) {
		header( 'Content-Type: text/plain; charset=UTF-8' );
		echo BYTEBEE_INDEXNOW_KEY; // phpcs:ignore
		exit;
	}
	if ( 'news-sitemap.xml' !== $path ) {
		return;
	}
	$recent = get_posts( array(
		'numberposts' => 1000,
		'post_status' => 'publish',
		'date_query'  => array( array( 'column' => 'post_date_gmt', 'after' => gmdate( 'Y-m-d H:i:s', time() - 2 * DAY_IN_SECONDS ) ) ),
	) );
	status_header( 200 );
	header( 'Content-Type: application/xml; charset=UTF-8' );
	header( 'Cache-Control: public, max-age=300' );
	header( 'X-LiteSpeed-Cache-Control: no-cache' );
	echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
	echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">' . "\n";
	foreach ( $recent as $item ) {
		printf(
			"<url><loc>%s</loc><news:news><news:publication><news:name>%s</news:name><news:language>%s</news:language></news:publication><news:publication_date>%s</news:publication_date><news:title>%s</news:title></news:news></url>\n",
			esc_url( get_permalink( $item ) ),
			esc_xml( get_bloginfo( 'name' ) ),
			esc_xml( strtolower( substr( get_locale(), 0, 2 ) ) ),
			esc_xml( get_post_time( 'c', true, $item ) ),
			esc_xml( html_entity_decode( wp_strip_all_tags( get_the_title( $item ) ), ENT_QUOTES | ENT_HTML5, 'UTF-8' ) )
		);
	}
	echo '</urlset>';
	exit;
}, 0 );

add_filter( 'robots_txt', function ( $txt, $public ) {
	return $public ? rtrim( $txt ) . "\nSitemap: " . home_url( '/news-sitemap.xml' ) . "\n" : $txt;
}, 20, 2 );

/* ---- Tell IndexNow engines (Bing, Yandex and others) when a post goes live or changes. ---- */
add_action( 'wp_after_insert_post', function ( $post_id, $item ) {
	if ( 'publish' !== $item->post_status || ! in_array( $item->post_type, array( 'post', 'page' ), true ) || wp_is_post_revision( $post_id ) || get_transient( 'bytebee_inow_' . $post_id ) ) {
		return;
	}
	set_transient( 'bytebee_inow_' . $post_id, 1, 5 * MINUTE_IN_SECONDS );
	wp_remote_post( 'https://api.indexnow.org/indexnow', array(
		'timeout'  => 4,
		'blocking' => false,
		'headers'  => array( 'Content-Type' => 'application/json; charset=utf-8' ),
		'body'     => wp_json_encode( array(
			'host'        => wp_parse_url( home_url(), PHP_URL_HOST ),
			'key'         => BYTEBEE_INDEXNOW_KEY,
			'keyLocation' => home_url( '/' . BYTEBEE_INDEXNOW_KEY . '.txt' ),
			'urlList'     => array( get_permalink( $item ) ),
		) ),
	) );
}, 10, 2 );

/*
 * Site Kit picks its user at `init`, before WordPress accepts application passwords, so a valid
 * REST login reads as "not connected to Google". Accept the same login earlier, for two read-only
 * Site Kit addresses only. WordPress still checks the password itself.
 */
add_filter( 'application_password_is_api_request', function ( $is_api ) {
	$path   = isset( $_SERVER['REQUEST_URI'] ) ? strtok( (string) $_SERVER['REQUEST_URI'], '?' ) : '';
	$method = isset( $_SERVER['REQUEST_METHOD'] ) ? $_SERVER['REQUEST_METHOD'] : '';
	return $is_api || ( 'GET' === $method && preg_match( '#^/wp-json/google-site-kit/v1/(modules/search-console/data/searchanalytics|core/user/data/authentication)/?$#', $path ) );
} );
